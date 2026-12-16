import { cleanup, render, screen, within } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import pl from '../../messages/pl.json';
import type { GameDetail, GameSummary } from '@/api/generated';
import { GameView } from './game-view';

const build = (version: string, publishedAt: string, id = crypto.randomUUID()) => ({
    id,
    version,
    engine: 'godot' as const,
    engineVersion: '4.5',
    publishedAt,
});

const starCourier: GameDetail = {
    slug: 'star-courier',
    title: { en: 'Star Courier', pl: 'Gwiezdny Kurier' },
    description: {
        en: 'Deliver parcels across a **tiny galaxy**.',
        pl: 'Dowieź paczki przez **małą galaktykę**. <script>alert(1)</script>',
    },
    inDevelopment: true,
    thumbnail: '/thumbnails/star-courier/thumb.webp',
    featuredPosition: 1,
    tags: [
        { id: 1, name: { en: 'Arcade', pl: 'Zręcznościowa' } },
        { id: 2, name: { en: 'MMO', pl: null } },
    ],
    aspectRatio: { width: 16, height: 9 },
    controls: ['wasd', 'mouse'],
    languages: ['pl', 'en'],
    currentBuild: build(
        '0.2.0',
        '2026-11-20T18:00:00.000Z',
        '3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32',
    ),
    builds: [
        build('0.2.0', '2026-11-20T18:00:00.000Z', '3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32'),
        build('0.1.0', '2026-09-02T18:00:00.000Z'),
    ],
};

function other(slug: string): GameSummary {
    return {
        slug,
        title: { en: slug, pl: null },
        inDevelopment: false,
        thumbnail: null,
        featuredPosition: null,
        tags: [],
        currentBuild: build('1.0.0', '2026-01-01T00:00:00.000Z'),
    };
}

function renderView(locale: 'en' | 'pl', game: GameDetail = starCourier, more: GameSummary[] = []) {
    return render(
        <NextIntlClientProvider
            locale={locale}
            messages={locale === 'pl' ? pl : en}
            timeZone="Europe/Warsaw"
        >
            <GameView
                game={game}
                moreGames={more}
                src="http://play.localhost/star-courier/3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32/"
                startedBefore={false}
            />
        </NextIntlClientProvider>,
    );
}

afterEach(cleanup);

describe('GameView', () => {
    it('shows the Game in the Hub Language, falling back to English', () => {
        const { container } = renderView('pl');

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Gwiezdny Kurier');
        expect(container.querySelector('strong')?.textContent).toBe('małą galaktykę');
        expect(container.querySelector('script')).toBeNull();
        expect(screen.getByText('W rozwoju')).toBeTruthy();
        expect(screen.getByText('Zręcznościowa')).toBeTruthy();
        // a Tag without a Polish name keeps the English one
        expect(screen.getByText('MMO')).toBeTruthy();
    });

    it('draws Controls as icons named for screen readers', () => {
        renderView('en');

        const controls = screen.getByRole('list', { name: 'Controls' });
        expect(
            within(controls)
                .getAllByRole('img')
                .map((icon) => icon.getAttribute('aria-label')),
        ).toEqual(['WASD keys', 'Mouse']);
    });

    it('marks the Game Languages, or says the Game has no text', () => {
        renderView('en');
        expect(screen.getByText('PL / EN')).toBeTruthy();
        cleanup();

        renderView('en', { ...starCourier, languages: [] });
        expect(screen.getByText('No text')).toBeTruthy();
    });

    it('names the engine and the current version with its date in the Hub Language', () => {
        renderView('pl');

        const facts = Object.fromEntries(
            screen
                .getAllByRole('term')
                .map((term) => [term.textContent, term.nextElementSibling?.textContent]),
        );
        expect(facts).toMatchObject({
            Silnik: 'Godot 4.5',
            Wersja: '0.2.0',
            Opublikowano: '20 listopada 2026',
        });
        const history = screen.getByRole('list', { name: 'Historia wersji' });
        expect(
            within(history)
                .getAllByRole('listitem')
                .map((item) => item.textContent),
        ).toEqual(['0.2.020 listopada 2026', '0.1.02 września 2026']);
    });

    it('offers up to four other Games', () => {
        renderView('en', starCourier, ['a', 'b', 'c', 'd', 'e'].map(other));

        const more = screen.getByRole('region', { name: 'More Games' });
        expect(
            within(more)
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual(['/en/games/a', '/en/games/b', '/en/games/c', '/en/games/d']);
    });

    it('leaves More Games out when there is no other Game', () => {
        renderView('en');

        expect(screen.queryByRole('region', { name: 'More Games' })).toBeNull();
    });
});
