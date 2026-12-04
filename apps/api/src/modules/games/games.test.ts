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
});
