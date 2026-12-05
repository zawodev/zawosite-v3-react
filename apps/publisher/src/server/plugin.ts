import { access, stat } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { basename, isAbsolute, join } from 'node:path';
import type { Plugin } from 'vite';
import { z } from 'zod';
import { onHub } from '../api/fetch.ts';
import {
    ControlInput,
    createTag,
    EngineInput,
    getGame,
    listGames,
    listTags,
    renameTag,
    setFeaturedGames,
    updateGame,
} from '../api/generated.ts';
import { detectEngine } from './engine.ts';
import { listFiles } from './files.ts';
import { publish, publishThumbnail } from './publish.ts';
import { targetsFrom, type Target, type TargetSettings } from './targets.ts';
import { suggestVersion } from './version.ts';

const PublishBody = z.object({
    target: z.string(),
    dir: z.string(),
    slug: z.string(),
    // the API validates the Game itself and answers with a code the form shows
    newGame: z.custom<Parameters<typeof publish>[1]['newGame']>(
        (value) => typeof value === 'object',
    ),
    build: z.custom<Parameters<typeof publish>[1]['build']>(
        (value) => typeof value === 'object' && value !== null,
    ),
    thumbnail: z.base64().nullable(),
});

const TagName = z.object({ en: z.string(), pl: z.string().nullable() });

const EditBody = z.object({
    target: z.string(),
    slug: z.string(),
    // the API validates the details and answers with a code the form shows
    details: z.custom<Parameters<typeof updateGame>[1]>(
        (value) => typeof value === 'object' && value !== null,
    ),
    thumbnail: z.base64().nullable(),
});

// the publisher's own backend: the form calls these, and they reach the disk, rsync, ssh and the Hub's API
export function publisherServer(settings: TargetSettings): Plugin {
    const targets = targetsFrom(settings);
    const targetNamed = (name: string | null): Target => {
        const target = targets.find((candidate) => candidate.name === name);
        if (!target) throw new Error(`no target named ${name}`);
        return target;
    };

    const routes: Record<string, (url: URL, request: IncomingMessage) => Promise<unknown>> = {
        // what the form offers: the lists come from the API's contract, so they match what it accepts
        'GET /publisher/options': async () => ({
            targets: targets.map(({ name, label, hubOrigin }) => ({ name, label, hubOrigin })),
            controls: Object.values(ControlInput),
            engines: Object.values(EngineInput),
        }),

        'POST /publisher/inspect': async (_url, request) => {
            const { dir } = z.object({ dir: z.string() }).parse(await readJson(request));
            if (!isAbsolute(dir) || !(await stat(dir).catch(() => null))?.isDirectory()) {
                return { error: 'NOT_A_FOLDER' };
            }
            if (
                !(await access(join(dir, 'index.html')).then(
                    () => true,
                    () => false,
                ))
            ) {
                return { error: 'NO_INDEX_HTML' };
            }
            const files = await listFiles(dir);
            return {
                engine: await detectEngine(dir),
                fileCount: files.length,
                suggestedSlug: basename(dir)
                    .toLowerCase()
                    .replaceAll(/[^a-z0-9]+/g, '-')
                    .replaceAll(/^-|-$/g, ''),
            };
        },

        'GET /publisher/game': async (url) => {
            const target = targetNamed(url.searchParams.get('target'));
            const slug = url.searchParams.get('slug') ?? '';
            const response = await onHub(await target.apiUrl(), () => getGame(slug));
            const versions =
                response.status === 200 ? response.data.builds.map((b) => b.version) : [];
            return {
                exists: response.status === 200,
                title: response.status === 200 ? response.data.title.en : null,
                versions,
                suggestedVersion: suggestVersion(versions),
            };
        },

        'GET /publisher/tags': async (url) => {
            const target = targetNamed(url.searchParams.get('target'));
            return (await onHub(await target.apiUrl(), () => listTags())).data;
        },

        'POST /publisher/tags': async (_url, request) => {
            const { target, name } = z
                .object({
                    target: z.string(),
                    name: z.object({ en: z.string(), pl: z.string().nullable() }),
                })
                .parse(await readJson(request));
            const response = await onHub(await targetNamed(target).apiUrl(), () =>
                createTag({ name }),
            );
            return response.status === 201 ? { tag: response.data } : { code: response.data.code };
        },

        'GET /publisher/games': async (url) => {
            const target = targetNamed(url.searchParams.get('target'));
            return (await onHub(await target.apiUrl(), () => listGames())).data;
        },

        'GET /publisher/game-detail': async (url) => {
            const target = targetNamed(url.searchParams.get('target'));
            const slug = url.searchParams.get('slug') ?? '';
            const response = await onHub(await target.apiUrl(), () => getGame(slug));
            return { game: response.status === 200 ? response.data : null };
        },

        // saves a Game's details, then its new thumbnail if one was cropped
        'POST /publisher/edit': async (_url, request) => {
            const {
                target: name,
                slug,
                details,
                thumbnail,
            } = EditBody.parse(await readJson(request));
            const target = targetNamed(name);
            const response = await onHub(await target.apiUrl(), () => updateGame(slug, details));
            if (response.status !== 200) return { ok: false, code: response.data.code };
            if (!thumbnail) return { ok: true, game: response.data };
            const pictured = await publishThumbnail(target, slug, thumbnail);
            return pictured.ok
                ? pictured
                : { ok: true, game: response.data, thumbnailCode: pictured.code };
        },

        'POST /publisher/tags/rename': async (_url, request) => {
            const { target, id, name } = z
                .object({ target: z.string(), id: z.int(), name: TagName })
                .parse(await readJson(request));
            const response = await onHub(await targetNamed(target).apiUrl(), () =>
                renameTag(id, { name }),
            );
            return response.status === 200 ? { tag: response.data } : { code: response.data.code };
        },

        'POST /publisher/featured': async (_url, request) => {
            const { target, slugs } = z
                .object({ target: z.string(), slugs: z.array(z.string()) })
                .parse(await readJson(request));
            const response = await onHub(await targetNamed(target).apiUrl(), () =>
                setFeaturedGames({ slugs }),
            );
            return response.status === 200
                ? { slugs: response.data.slugs }
                : { code: response.data.code };
        },

        'POST /publisher/publish': async (_url, request) => {
            const { target, ...body } = PublishBody.parse(await readJson(request));
            return publish(targetNamed(target), body);
        },
    };

    return {
        name: 'publisher-server',
        configureServer(server) {
            server.middlewares.use((request, response, next) => {
                const url = new URL(request.url ?? '/', 'http://publisher');
                const route = routes[`${request.method} ${url.pathname}`];
                if (!route) return next();
                if (request.method === 'POST' && !fromThisPage(request)) {
                    return sendJson(response, 403, { message: 'not from the publisher page' });
                }
                route(url, request).then(
                    (body) => sendJson(response, 200, body),
                    (error: unknown) => {
                        server.config.logger.error(String((error as Error).stack ?? error));
                        sendJson(response, 500, { message: (error as Error).message });
                    },
                );
            });
        },
    };
}

// any website open in the browser can send a form POST to localhost; one that sets JSON needs a CORS preflight,
// which this server never grants, and a browser names the page's origin
function fromThisPage(request: IncomingMessage): boolean {
    const origin = request.headers.origin;
    const sameOrigin = origin === undefined || origin === `http://${request.headers.host}`;
    return sameOrigin && request.headers['content-type'] === 'application/json';
}

async function readJson(request: IncomingMessage): Promise<unknown> {
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk as Buffer);
    return JSON.parse(Buffer.concat(chunks).toString() || '{}');
}

function sendJson(response: ServerResponse, status: number, body: unknown) {
    response.statusCode = status;
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify(body));
}
