// @vitest-environment node
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import type { GameSummary } from '@/api/generated';
import { loadGame, loadMoreGames } from './game-page-data';

const api = 'http://api.test';
const server = setupServer();

beforeAll(() => {
    vi.stubEnv('API_URL', api);
    server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => server.resetHandlers());

afterAll(() => {
    server.close();
    vi.unstubAllEnvs();
});

const summary = (slug: string) => ({ slug }) as GameSummary;

describe('loadGame', () => {
    it('gives the Game the API knows', async () => {
        server.use(
            http.get(`${api}/api/games/star-courier`, () =>
                HttpResponse.json({ slug: 'star-courier' }),
            ),
        );

        expect(await loadGame('star-courier')).toEqual({ slug: 'star-courier' });
    });

    it('gives nothing for a Game the API does not know', async () => {
        server.use(
            http.get(`${api}/api/games/nope`, () =>
                HttpResponse.json({ code: 'GAME_NOT_FOUND' }, { status: 404 }),
            ),
        );

        expect(await loadGame('nope')).toBeNull();
    });

    it('never asks the API about a path that cannot be a slug', async () => {
        // any request reaching the API fails the test through onUnhandledFrame
        expect(await loadGame('..')).toBeNull();
        expect(await loadGame('Star Courier')).toBeNull();
    });
});

describe('loadMoreGames', () => {
    it('gives every other Game, in the catalog’s order', async () => {
        server.use(
            http.get(`${api}/api/games`, () =>
                HttpResponse.json(['b', 'star-courier', 'a'].map(summary)),
            ),
        );

        expect((await loadMoreGames('star-courier')).map((game) => game.slug)).toEqual(['b', 'a']);
    });
});
