import { createHash, randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { onHub } from '../api/fetch.ts';
import {
    publishGameBuild,
    publishNewGame,
    setThumbnail,
    type GameDetail,
    type NewGameBuildInput,
    type NewGameInput,
    type publishGameBuildResponse,
    type publishNewGameResponse,
} from '../api/generated.ts';
import { prepareBuild } from './compression.ts';
import type { Target } from './targets.ts';

// the API checks it too, but the slug names a directory before the API is asked
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export interface PublishRequest {
    dir: string;
    slug: string;
    // the details of a Game the Hub does not know yet; null publishes a new Game Build of an existing one
    newGame: Omit<NewGameInput, 'slug' | 'build'> | null;
    build: Omit<NewGameBuildInput, 'id'>;
    // the cropped WebP, base64; null keeps the Game's thumbnail as it is
    thumbnail: string | null;
}

export type PublishResult =
    | {
          ok: true;
          game: GameDetail;
          playUrl: string;
          hubUrl: string;
          // the Game Build went live but its thumbnail did not
          thumbnailCode?: string;
      }
    | { ok: false; code: string };

// Publishing as ADR-0006 describes it: compress locally, copy under a new build id, then let the API switch
export async function publish(target: Target, request: PublishRequest): Promise<PublishResult> {
    const { slug } = request;
    if (!slugPattern.test(slug)) return { ok: false, code: 'VALIDATION_FAILED' };

    const id = randomUUID();
    const work = await mkdtemp(join(tmpdir(), 'publisher-'));
    let copied = false;
    try {
        const prepared = join(work, 'build');
        await prepareBuild(request.dir, prepared);
        await target.copy(prepared, `${slug}/${id}`);
        copied = true;

        const build = { ...request.build, id };
        const { newGame } = request;
        const apiUrl = await target.apiUrl();
        const response = await onHub<publishNewGameResponse | publishGameBuildResponse>(
            apiUrl,
            () =>
                newGame
                    ? publishNewGame({ ...newGame, slug, build })
                    : publishGameBuild(slug, build),
        );
        if (response.status !== 201) {
            await target.remove(slug, id);
            return { ok: false, code: response.data.code };
        }

        const pictured = request.thumbnail
            ? await publishThumbnail(target, slug, request.thumbnail)
            : { ok: true as const, game: response.data };
        return {
            ok: true,
            game: pictured.ok ? pictured.game : response.data,
            playUrl: `${target.playOrigin}/${slug}/${id}/`,
            hubUrl: `${target.hubOrigin}/en/games/${slug}`,
            thumbnailCode: pictured.ok ? undefined : pictured.code,
        };
    } catch (error) {
        // files the API never took would sit in the build directory unserved
        if (copied) await target.remove(slug, id).catch(() => {});
        throw error;
    } finally {
        await rm(work, { recursive: true, force: true });
    }
}

// gives a Game the cropped WebP as its thumbnail: the file first, named by its content as the API expects, so a
// new thumbnail always gets a new URL; a file nothing points at yet is harmless, so it is never undone
export async function publishThumbnail(
    target: Target,
    slug: string,
    base64: string,
): Promise<{ ok: true; game: GameDetail } | { ok: false; code: string }> {
    if (!slugPattern.test(slug)) return { ok: false, code: 'VALIDATION_FAILED' };
    const content = Buffer.from(base64, 'base64');
    const file = `${createHash('sha256').update(content).digest('hex')}.webp`;
    const dir = await mkdtemp(join(tmpdir(), 'publisher-thumbnail-'));
    try {
        await writeFile(join(dir, file), content);
        await target.copy(dir, `${slug}/thumbnails`);
        const response = await onHub(await target.apiUrl(), () => setThumbnail(slug, { file }));
        return response.status === 200
            ? { ok: true, game: response.data }
            : { ok: false, code: response.data.code };
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
}
