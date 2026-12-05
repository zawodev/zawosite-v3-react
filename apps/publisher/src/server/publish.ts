import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { onHub } from '../api/fetch.ts';
import {
    publishGameBuild,
    publishNewGame,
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
}

export type PublishResult =
    { ok: true; game: GameDetail; playUrl: string; hubUrl: string } | { ok: false; code: string };

// Publishing as ADR-0006 describes it: compress locally, copy under a new build id, then let the API switch
export async function publish(target: Target, request: PublishRequest): Promise<PublishResult> {
    const { slug } = request;
    if (!slugPattern.test(slug)) return { ok: false, code: 'VALIDATION_FAILED' };

    const id = randomUUID();
    const prepared = await mkdtemp(join(tmpdir(), 'publisher-'));
    let copied = false;
    try {
        await prepareBuild(request.dir, prepared);
        await target.copy(prepared, slug, id);
        copied = true;

        const build = { ...request.build, id };
        const { newGame } = request;
        const response = await onHub<publishNewGameResponse | publishGameBuildResponse>(
            await target.apiUrl(),
            () =>
                newGame
                    ? publishNewGame({ ...newGame, slug, build })
                    : publishGameBuild(slug, build),
        );
        if (response.status !== 201) {
            await target.remove(slug, id);
            return { ok: false, code: response.data.code };
        }
        return {
            ok: true,
            game: response.data,
            playUrl: `${target.playOrigin}/${slug}/${id}/`,
            hubUrl: `${target.hubOrigin}/en/games/${slug}`,
        };
    } catch (error) {
        // files the API never took would sit in the build directory unserved
        if (copied) await target.remove(slug, id).catch(() => {});
        throw error;
    } finally {
        await rm(prepared, { recursive: true, force: true });
    }
}
