import { cleanup, render, screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { NextIntlClientProvider } from 'next-intl';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import en from '../../messages/en.json';
import pl from '../../messages/pl.json';
import type { GameSummary } from '@/api/generated';
import { FeaturedGames } from './featured-games';

const api = 'http://api.test';
const server = setupServer();

function game(slug: string, featuredPosition: number | null = null): GameSummary {
    return {
        slug,
        title: { en: slug, pl: null },
        inDevelopment: false,
        thumbnail: null,
        featuredPosition,
        tags: [],
        currentBuild: {
            id: '00000000-0000-4000-8000-000000000000',
            version: '1.0.0',
            engine: 'godot',
            engineVersion: null,
            publishedAt: '2026-01-01T00:00:00.000Z',
        },
    };
}

function serve(games: GameSummary[]) {
    server.use(http.get(`${api}/api/featured-games`, () => HttpResponse.json(games)));
}

async function renderFeatured(locale: 'en' | 'pl') {
    const element = await FeaturedGames();
    render(
        <NextIntlClientProvider locale={locale} messages={locale === 'pl' ? pl : en}>
            {element}
        </NextIntlClientProvider>,
    );
}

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

describe('FeaturedGames', () => {
    it('puts the Featured Game in the large tile and the next four in small ones, in the API’s order', async () => {
        serve([game('first', 1), game('second', 2), game('third'), game('fourth'), game('fifth')]);

        await renderFeatured('pl');

        const section = screen.getByRole('region', { name: 'Polecane Gry' });
        const tiles = within(section)
            .getAllByRole('listitem')
            .map((item) => within(item).getByRole('link'));
        expect(tiles.map((tile) => tile.getAttribute('href'))).toEqual([
            '/pl/games/first',
            '/pl/games/second',
            '/pl/games/third',
            '/pl/games/fourth',
            '/pl/games/fifth',
        ]);
        expect(within(tiles[0]!).getByText('Polecana')).toBeTruthy();
        expect(within(tiles[1]!).queryByText('Polecana')).toBeNull();
    });

    it('links to the catalog of all Games', async () => {
        serve([game('only')]);

        await renderFeatured('en');

        expect(screen.getByRole('link', { name: /All Games/ }).getAttribute('href')).toBe(
            '/en/games',
        );
    });

    it('marks no Featured Game when the owner featured none and the newest Game fills the large tile', async () => {
        serve([game('newest'), game('older')]);

        await renderFeatured('en');

        expect(screen.queryByText('Featured')).toBeNull();
        expect(screen.getAllByRole('listitem')).toHaveLength(2);
    });

    it('says so when there are no Games yet', async () => {
        serve([]);

        await renderFeatured('en');

        expect(screen.getByText('No Games yet. The first ones are on their way.')).toBeTruthy();
        expect(screen.queryAllByRole('listitem')).toEqual([]);
    });
});
