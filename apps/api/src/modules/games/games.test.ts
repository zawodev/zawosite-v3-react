import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startTestApp, type TestApp } from '../../test/app.ts';
import { publishGame } from './games.fixtures.ts';

describe('games', () => {
    let test: TestApp;

    beforeAll(async () => {
        test = await startTestApp();
        await publishGame(test.prisma, {
            slug: 'older',
            titleEn: 'Older Game',
            builds: [{ version: '1.0.0', publishedAt: '2026-01-10T12:00:00.000Z' }],
        });
        await publishGame(test.prisma, {
            slug: 'newer',
            titleEn: 'Newer Game',
            titlePl: 'Nowsza Gra',
            builds: [
                // published before older's only build, then updated after it
                { version: '0.1.0', publishedAt: '2026-01-01T12:00:00.000Z' },
                { version: '0.2.0', publishedAt: '2026-02-01T12:00:00.000Z' },
            ],
        });
    });

    afterAll(async () => {
        await test?.close();
    });

    describe('GET /api/games', () => {
        it('lists every Game by its current Game Build, newest publish first', async () => {
            const response = await test.app.inject({ method: 'GET', url: '/api/games' });

            expect(response.statusCode).toBe(200);
            const games = response.json();
            expect(games.map((game: { slug: string }) => game.slug)).toEqual(['newer', 'older']);
            expect(games[0]).toMatchObject({
                slug: 'newer',
                title: { en: 'Newer Game', pl: 'Nowsza Gra' },
                currentBuild: { version: '0.2.0', publishedAt: '2026-02-01T12:00:00.000Z' },
            });
            expect(games[1].title).toEqual({ en: 'Older Game', pl: null });
        });
    });

    describe('GET /api/games/:slug', () => {
        it('returns every detail of the Game with its Game Build history, newest first', async () => {
            await publishGame(test.prisma, {
                slug: 'detailed',
                titleEn: 'Detailed',
                descriptionEn: 'A **bold** game.',
                descriptionPl: 'Gra **odważna**.',
                inDevelopment: true,
                aspectRatio: { width: 4, height: 3 },
                thumbnail: '/thumbnails/detailed.webp',
                featuredPosition: 1,
                controls: ['wasd', 'mouse'],
                languages: ['pl', 'en'],
                tags: [{ en: 'Card game', pl: 'Karcianka' }, { en: 'MMO' }],
                builds: [
                    { version: '1.0.0', publishedAt: '2026-03-01T10:00:00.000Z', engine: 'unity' },
                    {
                        version: '1.1.0',
                        publishedAt: '2026-03-05T10:00:00.000Z',
                        engine: 'godot',
                        engineVersion: '4.5',
                    },
                ],
            });

            const response = await test.app.inject({ method: 'GET', url: '/api/games/detailed' });

            expect(response.statusCode).toBe(200);
            const game = response.json();
            expect(game).toMatchObject({
                slug: 'detailed',
                title: { en: 'Detailed', pl: null },
                description: { en: 'A **bold** game.', pl: 'Gra **odważna**.' },
                inDevelopment: true,
                aspectRatio: { width: 4, height: 3 },
                thumbnail: '/thumbnails/detailed.webp',
                featuredPosition: 1,
                controls: ['wasd', 'mouse'],
                languages: ['pl', 'en'],
                tags: [
                    { name: { en: 'Card game', pl: 'Karcianka' } },
                    { name: { en: 'MMO', pl: null } },
                ],
                currentBuild: { version: '1.1.0', engine: 'godot', engineVersion: '4.5' },
            });
            expect(game.builds).toEqual([
                {
                    id: game.currentBuild.id,
                    version: '1.1.0',
                    engine: 'godot',
                    engineVersion: '4.5',
                    publishedAt: '2026-03-05T10:00:00.000Z',
                },
                {
                    id: expect.any(String),
                    version: '1.0.0',
                    engine: 'unity',
                    engineVersion: null,
                    publishedAt: '2026-03-01T10:00:00.000Z',
                },
            ]);
        });

        it('answers GAME_NOT_FOUND for a slug no Game has', async () => {
            const response = await test.app.inject({ method: 'GET', url: '/api/games/nope' });

            expect(response.statusCode).toBe(404);
            expect(response.json()).toEqual({ code: 'GAME_NOT_FOUND' });
        });
    });
});
