// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { GameDetail } from '@/api/generated';
import { gameMetadata } from './game-metadata';

const game: GameDetail = {
    slug: 'star-courier',
    title: { en: 'Star Courier', pl: 'Gwiezdny Kurier' },
    description: {
        en: 'Deliver parcels across a **tiny galaxy** before the post office closes.',
        pl: null,
    },
    inDevelopment: false,
    thumbnail: '/thumbnails/star-courier/aaaa.webp',
    featuredPosition: null,
    tags: [],
    aspectRatio: { width: 16, height: 9 },
    controls: [],
    languages: [],
    currentBuild: {
        id: '3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32',
        version: '1.0.0',
        engine: 'godot',
        engineVersion: null,
        publishedAt: '2026-01-01T00:00:00.000Z',
    },
    builds: [],
};

describe('gameMetadata', () => {
    it('describes the Game in the Hub Language for link previews', () => {
        const metadata = gameMetadata(game, 'pl', 'https://zawodev.net.pl');

        expect(metadata.title).toBe('Gwiezdny Kurier');
        // no Polish description, so the English one, as text
        expect(metadata.description).toBe(
            'Deliver parcels across a tiny galaxy before the post office closes.',
        );
        expect(String(metadata.metadataBase)).toBe('https://zawodev.net.pl/');
        expect(metadata.openGraph).toMatchObject({
            title: 'Gwiezdny Kurier',
            locale: 'pl_PL',
            alternateLocale: ['en_US'],
            url: '/pl/games/star-courier',
            images: ['/thumbnails/star-courier/aaaa.webp'],
        });
    });

    it('links both languages and lets the Hub pick one for anyone else', () => {
        expect(gameMetadata(game, 'en', 'http://localhost').alternates).toEqual({
            canonical: '/en/games/star-courier',
            languages: {
                en: '/en/games/star-courier',
                pl: '/pl/games/star-courier',
                'x-default': '/games/star-courier',
            },
        });
    });

    it('shows no image without a thumbnail', () => {
        const metadata = gameMetadata({ ...game, thumbnail: null }, 'en', 'http://localhost');

        expect(metadata.openGraph).not.toHaveProperty('images');
    });

    it('keeps a long description short', () => {
        const long = { ...game, description: { en: 'word '.repeat(100), pl: null } };

        expect(
            gameMetadata(long, 'en', 'http://localhost').description!.length,
        ).toBeLessThanOrEqual(200);
    });
});
