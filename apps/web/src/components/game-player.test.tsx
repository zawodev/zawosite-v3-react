import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../messages/en.json';
import { parseStartedGames, startedGamesCookie } from '@/lib/started-games';
import { GamePlayer } from './game-player';

const src = 'http://play.localhost/star-courier/3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32/';

function renderPlayer(startedBefore: boolean) {
    return render(
        <NextIntlClientProvider locale="en" messages={en}>
            <GamePlayer
                slug="star-courier"
                title="Star Courier"
                thumbnail="/thumbnails/star-courier/thumb.webp"
                src={src}
                aspectRatio={{ width: 4, height: 3 }}
                startedBefore={startedBefore}
            />
        </NextIntlClientProvider>,
    );
}

function startedGames() {
    const cookie = document.cookie
        .split('; ')
        .find((entry) => entry.startsWith(`${startedGamesCookie}=`));
    return parseStartedGames(cookie?.slice(startedGamesCookie.length + 1));
}

beforeEach(() => {
    document.cookie = `${startedGamesCookie}=; max-age=0; path=/`;
});

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

describe('GamePlayer', () => {
    it('waits for the Visitor to press play the first time', () => {
        const { container } = renderPlayer(false);

        expect(container.querySelector('iframe')).toBeNull();
        expect(container.querySelector('img')?.getAttribute('src')).toBe(
            '/thumbnails/star-courier/thumb.webp',
        );
        expect(screen.getByRole('button', { name: 'Play Star Courier' })).toBeTruthy();
    });

    it('loads the Game Build from play. once play is pressed, and remembers it', () => {
        renderPlayer(false);

        fireEvent.click(screen.getByRole('button', { name: 'Play Star Courier' }));

        const frame = screen.getByTitle('Star Courier');
        expect(frame.tagName).toBe('IFRAME');
        expect(frame.getAttribute('src')).toBe(src);
        expect(frame.getAttribute('allow')).toMatch(/fullscreen/);
        expect(frame.getAttribute('allow')).toMatch(/autoplay/);
        expect(screen.queryByRole('button', { name: 'Play Star Courier' })).toBeNull();
        expect(startedGames()).toContain('star-courier');
    });

    it('starts by itself when the Game was started before', () => {
        renderPlayer(true);

        expect(screen.getByTitle('Star Courier').getAttribute('src')).toBe(src);
        expect(screen.queryByRole('button', { name: 'Play Star Courier' })).toBeNull();
    });

    it('keeps the Game’s proportions', () => {
        renderPlayer(true);

        expect(screen.getByTitle('Star Courier').parentElement!.style.aspectRatio).toBe('4 / 3');
    });

    it('puts the frame into fullscreen', () => {
        const requestFullscreen = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
        HTMLElement.prototype.requestFullscreen = requestFullscreen;
        renderPlayer(true);

        fireEvent.click(screen.getByRole('button', { name: 'Fullscreen' }));

        expect(requestFullscreen).toHaveBeenCalledOnce();
        expect(requestFullscreen.mock.contexts[0]).toBe(screen.getByTitle('Star Courier'));
    });

    it('offers fullscreen only once the Game runs', () => {
        renderPlayer(false);

        expect(screen.queryByRole('button', { name: 'Fullscreen' })).toBeNull();
    });
});

describe('the started Games cookie', () => {
    it('reads a missing or empty cookie as no Games', () => {
        expect(parseStartedGames(undefined)).toEqual([]);
        expect(parseStartedGames('')).toEqual([]);
    });
});
