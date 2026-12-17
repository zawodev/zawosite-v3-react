import { cleanup, render, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { NextIntlClientProvider } from 'next-intl';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import en from '../../messages/en.json';
import pl from '../../messages/pl.json';
import type { GameSummary } from '@/api/generated';
import { GamesCatalog } from './games-catalog';

const api = 'http://api.test';

function game(overrides: Partial<GameSummary> & Pick<GameSummary, 'slug'>): GameSummary {
    return {
        title: { en: overrides.slug, pl: null },
        inDevelopment: false,
        thumbnail: null,
        featuredPosition: null,
        tags: [],
        currentBuild: {
            id: '00000000-0000-4000-8000-000000000000',
            version: '1.0.0',
            engine: 'godot',
            engineVersion: null,
            publishedAt: '2026-01-01T00:00:00.000Z',
        },
        ...overrides,
    };
}

const server = setupServer();

beforeAll(() => {
    vi.stubEnv('API_URL', api);
    server.listen({ onUnhandledFrame: 'error' });
});

afterEach(() => {
    cleanup();
    server.resetHandlers();
});

afterAll(() => {
    server.close();
    vi.unstubAllEnvs();
});

async function renderCatalog(locale: 'en' | 'pl') {
    const element = await GamesCatalog();
    render(
        <NextIntlClientProvider locale={locale} messages={locale === 'pl' ? pl : en}>
            {element}
        </NextIntlClientProvider>,
    );
}

describe('GamesCatalog', () => {
    it('shows every Game in the order the API gives, each linking to its Game page', async () => {
        server.use(
            http.get(`${api}/api/games`, () =>
                HttpResponse.json([
                    game({
                        slug: 'star-courier',
                        title: { en: 'Star Courier', pl: 'Gwiezdny Kurier' },
                        currentBuild: {
                            id: '00000000-0000-4000-8000-000000000001',
                            version: '0.2.0',
                            engine: 'godot',
                            engineVersion: '4.5',
                            publishedAt: '2026-11-20T18:00:00.000Z',
                        },
                    }),
                    game({ slug: 'moss-and-mortar', title: { en: 'Moss & Mortar', pl: null } }),
                ]),
            ),
        );

        await renderCatalog('pl');

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Gry');
        expect(screen.getByText('2 Gry')).toBeTruthy();
        const tiles = screen.getAllByRole('link');
        expect(tiles.map((tile) => tile.getAttribute('href'))).toEqual([
            '/pl/games/star-courier',
            '/pl/games/moss-and-mortar',
        ]);
        // a Polish title where there is one, the English one otherwise
        expect(within(tiles[0]!).getByRole('heading').textContent).toBe('Gwiezdny Kurier');
        expect(within(tiles[1]!).getByRole('heading').textContent).toBe('Moss & Mortar');
        // the engine and the version each on a line of their own
        expect(within(tiles[0]!).getByText('Godot 4.5')).toBeTruthy();
        expect(within(tiles[0]!).getByText('0.2.0')).toBeTruthy();
    });

    it('marks the Featured Game and Games In Development, and names Tags in the Hub Language', async () => {
        server.use(
            http.get(`${api}/api/games`, () =>
                HttpResponse.json([
                    game({ slug: 'second', featuredPosition: 2 }),
                    game({
                        slug: 'first',
                        featuredPosition: 1,
                        inDevelopment: true,
                        tags: [
                            { id: 1, name: { en: 'Card game', pl: 'Karcianka' } },
                            { id: 2, name: { en: 'MMO', pl: null } },
                        ],
                    }),
                ]),
            ),
        );

        await renderCatalog('pl');

        const [second, first] = screen.getAllByRole('link');
        expect(within(first!).getByText('Polecana')).toBeTruthy();
        expect(within(first!).getByText('W rozwoju')).toBeTruthy();
        expect(within(first!).getByText('Karcianka')).toBeTruthy();
        expect(within(first!).getByText('MMO')).toBeTruthy();
        // only the first of the Featured Games is the Featured Game
        expect(within(second!).queryByText('Polecana')).toBeNull();
    });

    it('says so when there are no Games yet', async () => {
        server.use(http.get(`${api}/api/games`, () => HttpResponse.json([])));

        await renderCatalog('en');

        expect(screen.getByText('No Games yet. The first ones are on their way.')).toBeTruthy();
        expect(screen.queryAllByRole('link')).toEqual([]);
    });

    it('fails to the error page when the API is down', async () => {
        server.use(
            http.get(`${api}/api/games`, () =>
                HttpResponse.json({ code: 'INTERNAL_ERROR' }, { status: 500 }),
            ),
        );

        await expect(GamesCatalog()).rejects.toThrow('API answered 500');
    });

    it('fails to the error page when the API cannot be reached', async () => {
        server.use(http.get(`${api}/api/games`, () => HttpResponse.error()));

        await expect(GamesCatalog()).rejects.toThrow(
            `API could not be reached at ${api}/api/games`,
        );
    });

    it('keeps the heading order under the page title', async () => {
        server.use(http.get(`${api}/api/games`, () => HttpResponse.json([game({ slug: 'only' })])));

        await renderCatalog('en');

        expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('only');
    });
});
