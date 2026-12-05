import { createHash, randomUUID } from 'node:crypto';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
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
        const thumbnail = request.thumbnail && (await prepareThumbnail(request.thumbnail, work));

        await target.copy(prepared, `${slug}/${id}`);
        copied = true;
        // a thumbnail file nothing points at yet is harmless, so it is never undone
        if (thumbnail) await target.copy(thumbnail.dir, `${slug}/thumbnails`);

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

        let game = response.data;
        let thumbnailCode: string | undefined;
        if (thumbnail) {
            const set = await onHub(apiUrl, () => setThumbnail(slug, { file: thumbnail.file }));
            if (set.status === 200) game = set.data;
            else thumbnailCode = set.data.code;
        }
        return {
            ok: true,
            game,
            playUrl: `${target.playOrigin}/${slug}/${id}/`,
            hubUrl: `${target.hubOrigin}/en/games/${slug}`,
            thumbnailCode,
        };
    } catch (error) {
        // files the API never took would sit in the build directory unserved
        if (copied) await target.remove(slug, id).catch(() => {});
        throw error;
    } finally {
        await rm(work, { recursive: true, force: true });
    }
}

// named by its content, as the API expects, so a new thumbnail always gets a new URL
async function prepareThumbnail(base64: string, work: string) {
    const content = Buffer.from(base64, 'base64');
    const file = `${createHash('sha256').update(content).digest('hex')}.webp`;
    const dir = join(work, 'thumbnail');
    await mkdir(dir);
    await writeFile(join(dir, file), content);
    return { dir, file };
}
