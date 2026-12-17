import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startTestApp, type TestApp } from '../../test/app.ts';
import { placeGameBuildFiles, placeThumbnailFile, publishGame } from './games.fixtures.ts';

describe('games', () => {
    let hub: TestApp;

    beforeAll(async () => {
        hub = await startTestApp();
        await publishGame(hub.prisma, {
            slug: 'older',
            titleEn: 'Older Game',
            builds: [{ version: '1.0.0', publishedAt: '2026-01-10T12:00:00.000Z' }],
        });
        await publishGame(hub.prisma, {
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
        await hub?.close();
    });

    // a Game published through the endpoint, so its current Game Build has files on disk
    async function publishedGame(slug: string) {
        const id = await placeGameBuildFiles(hub.gameBuildsDir, slug);
        const response = await hub.internal.inject({
            method: 'POST',
            url: '/internal/games',
            payload: {
                slug,
                title: { en: slug, pl: null },
                description: { en: 'About it.', pl: null },
                inDevelopment: true,
                aspectRatio: { width: 16, height: 9 },
                tagIds: [],
                controls: [],
                languages: [],
                build: { id, version: '1.0.0', engine: 'unity', engineVersion: '6000.0' },
            },
        });
        expect(response.statusCode).toBe(201);
        return id;
    }

    function setThumbnail(slug: string, file: string) {
        return hub.internal.inject({
            method: 'PUT',
            url: `/internal/games/${slug}/thumbnail`,
            payload: { file },
        });
    }

    async function tagNamed(en: string) {
        const tags = (await hub.app.inject({ method: 'GET', url: '/api/tags' })).json();
        return tags.find((tag: { name: { en: string } }) => tag.name.en === en);
    }

    function publishBuild(slug: string, build: Record<string, unknown>) {
        return hub.internal.inject({
            method: 'POST',
            url: `/internal/games/${slug}/builds`,
            payload: { engine: 'unity', engineVersion: '6000.1', ...build },
        });
    }

    describe('GET /api/games', () => {
        it('lists every Game by its current Game Build, newest publish first', async () => {
            const response = await hub.app.inject({ method: 'GET', url: '/api/games' });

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
            await publishGame(hub.prisma, {
                slug: 'detailed',
                titleEn: 'Detailed',
                descriptionEn: 'A **bold** game.',
                descriptionPl: 'Gra **odważna**.',
                inDevelopment: true,
                aspectRatio: { width: 4, height: 3 },
                thumbnail: '3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f.webp',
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

            const response = await hub.app.inject({ method: 'GET', url: '/api/games/detailed' });

            expect(response.statusCode).toBe(200);
            const game = response.json();
            expect(game).toMatchObject({
                slug: 'detailed',
                title: { en: 'Detailed', pl: null },
                description: { en: 'A **bold** game.', pl: 'Gra **odważna**.' },
                inDevelopment: true,
                aspectRatio: { width: 4, height: 3 },
                thumbnail:
                    '/thumbnails/detailed/3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f3f.webp',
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
            const response = await hub.app.inject({ method: 'GET', url: '/api/games/nope' });

            expect(response.statusCode).toBe(404);
            expect(response.json()).toEqual({ code: 'GAME_NOT_FOUND' });
        });
    });

    describe('GET /api/featured-games', () => {
        // its own database, so the five tiles depend only on the Games written here
        let home: TestApp;

        beforeAll(async () => {
            home = await startTestApp();
        });

        afterAll(async () => {
            await home?.close();
        });

        async function featuredSlugs() {
            const response = await home.app.inject({ method: 'GET', url: '/api/featured-games' });
            expect(response.statusCode).toBe(200);
            return response.json().map((game: { slug: string }) => game.slug);
        }

        const published = (slug: string, publishedAt: string, featuredPosition?: number) =>
            publishGame(home.prisma, {
                slug,
                featuredPosition,
                builds: [{ version: '1.0.0', publishedAt }],
            });

        it('is empty while there are no Games', async () => {
            expect(await featuredSlugs()).toEqual([]);
        });

        it('fills the five tiles with the Featured Games in the owner’s order, then the newest other Games', async () => {
            await published('old-favourite', '2025-01-01T00:00:00.000Z', 2);
            await published('top-pick', '2025-02-01T00:00:00.000Z', 1);
            await published('newest', '2026-05-01T00:00:00.000Z');
            await published('oldest', '2024-01-01T00:00:00.000Z');
            await published('recent', '2026-04-01T00:00:00.000Z');
            await published('older', '2025-06-01T00:00:00.000Z');

            expect(await featuredSlugs()).toEqual([
                'top-pick',
                'old-favourite',
                'newest',
                'recent',
                'older',
            ]);
        });

        it('shows the first five Featured Games when the owner features more', async () => {
            for (const [index, slug] of ['f3', 'f4', 'f5', 'f6'].entries()) {
                await published(slug, '2023-01-01T00:00:00.000Z', index + 3);
            }

            expect(await featuredSlugs()).toEqual(['top-pick', 'old-favourite', 'f3', 'f4', 'f5']);
        });
    });

    describe('GET /api/tags', () => {
        it('lists every Tag by its English name', async () => {
            await publishGame(hub.prisma, {
                slug: 'tag-source',
                tags: [
                    { en: 'Zombie', pl: 'Zombie' },
                    { en: 'Adventure', pl: 'Przygodowa' },
                ],
            });

            const response = await hub.app.inject({ method: 'GET', url: '/api/tags' });

            expect(response.statusCode).toBe(200);
            const names = response.json().map((tag: { name: { en: string } }) => tag.name.en);
            // other tests in this file add Tags too
            expect(names.filter((name: string) => ['Zombie', 'Adventure'].includes(name))).toEqual([
                'Adventure',
                'Zombie',
            ]);
            expect(response.json()[0]).toEqual({
                id: expect.any(Number),
                name: { en: 'Adventure', pl: 'Przygodowa' },
            });
        });
    });

    describe('POST /internal/tags', () => {
        it('adds a Tag that new Games can then name', async () => {
            const response = await hub.internal.inject({
                method: 'POST',
                url: '/internal/tags',
                payload: { name: { en: 'Roguelike', pl: 'Rogalik' } },
            });

            expect(response.statusCode).toBe(201);
            expect(response.json()).toEqual({
                id: expect.any(Number),
                name: { en: 'Roguelike', pl: 'Rogalik' },
            });
            const tags = (await hub.app.inject({ method: 'GET', url: '/api/tags' })).json();
            expect(tags).toContainEqual(response.json());
        });

        it('answers TAG_ALREADY_EXISTS for an English name the list has, in any letter case', async () => {
            await publishGame(hub.prisma, { slug: 'tag-owner', tags: [{ en: 'Sandbox' }] });

            const response = await hub.internal.inject({
                method: 'POST',
                url: '/internal/tags',
                payload: { name: { en: 'sandbox', pl: null } },
            });

            expect(response.statusCode).toBe(409);
            expect(response.json()).toEqual({ code: 'TAG_ALREADY_EXISTS' });
        });
    });

    describe('POST /internal/games', () => {
        const build = { version: '1.0.0', engine: 'phaser', engineVersion: null };

        // a valid new Game; each test changes only what it is about
        function publishNew(change: Record<string, unknown>) {
            return hub.internal.inject({
                method: 'POST',
                url: '/internal/games',
                payload: {
                    title: { en: 'Some Game', pl: null },
                    description: { en: 'About it.', pl: null },
                    inDevelopment: false,
                    aspectRatio: { width: 16, height: 9 },
                    tagIds: [],
                    controls: [],
                    languages: [],
                    build,
                    ...change,
                },
            });
        }

        it('adds a new Game with its first Game Build as the current one', async () => {
            const buildId = await placeGameBuildFiles(hub.gameBuildsDir, 'fresh');

            const response = await hub.internal.inject({
                method: 'POST',
                url: '/internal/games',
                payload: {
                    slug: 'fresh',
                    title: { en: 'Fresh', pl: 'Świeża' },
                    description: { en: 'Brand **new**.', pl: null },
                    inDevelopment: true,
                    aspectRatio: { width: 4, height: 3 },
                    tagIds: [],
                    controls: ['mouse', 'touch'],
                    languages: ['en'],
                    build: { id: buildId, version: '0.1.0', engine: 'godot', engineVersion: '4.5' },
                },
            });

            expect(response.statusCode).toBe(201);
            const game = (await hub.app.inject({ method: 'GET', url: '/api/games/fresh' })).json();
            expect(game).toMatchObject({
                slug: 'fresh',
                title: { en: 'Fresh', pl: 'Świeża' },
                description: { en: 'Brand **new**.', pl: null },
                inDevelopment: true,
                aspectRatio: { width: 4, height: 3 },
                thumbnail: null,
                featuredPosition: null,
                tags: [],
                controls: ['mouse', 'touch'],
                languages: ['en'],
                currentBuild: {
                    id: buildId,
                    version: '0.1.0',
                    engine: 'godot',
                    engineVersion: '4.5',
                },
            });
            expect(game.builds).toHaveLength(1);
            expect(response.json()).toEqual(game);
        });

        it('gives the new Game the Tags it names', async () => {
            await publishGame(hub.prisma, { slug: 'tag-holder', tags: [{ en: 'Racing' }] });
            const tags = (await hub.app.inject({ method: 'GET', url: '/api/tags' })).json();
            const racing = tags.find((tag: { name: { en: string } }) => tag.name.en === 'Racing');
            const buildId = await placeGameBuildFiles(hub.gameBuildsDir, 'tagged');

            const response = await publishNew({
                slug: 'tagged',
                tagIds: [racing.id],
                build: { ...build, id: buildId },
            });

            expect(response.statusCode).toBe(201);
            expect(response.json().tags).toEqual([
                { id: racing.id, name: { en: 'Racing', pl: null } },
            ]);
        });

        it('exists only on the internal port', async () => {
            const response = await hub.app.inject({
                method: 'POST',
                url: '/internal/games',
                payload: {},
            });

            expect(response.statusCode).toBe(404);
            expect(response.json()).toEqual({ code: 'ROUTE_NOT_FOUND' });
        });

        it('answers GAME_ALREADY_EXISTS for a slug a Game has', async () => {
            const buildId = await placeGameBuildFiles(hub.gameBuildsDir, 'older');

            const response = await publishNew({ slug: 'older', build: { ...build, id: buildId } });

            expect(response.statusCode).toBe(409);
            expect(response.json()).toEqual({ code: 'GAME_ALREADY_EXISTS' });
        });

        it('answers TAG_NOT_FOUND for a Tag the list does not have', async () => {
            const buildId = await placeGameBuildFiles(hub.gameBuildsDir, 'tagged-wrong');

            const response = await publishNew({
                slug: 'tagged-wrong',
                tagIds: [999_999],
                build: { ...build, id: buildId },
            });

            expect(response.statusCode).toBe(422);
            expect(response.json()).toEqual({ code: 'TAG_NOT_FOUND' });
        });

        it('answers GAME_BUILD_FILES_MISSING when the files were not copied first', async () => {
            const response = await publishNew({
                slug: 'not-copied',
                build: { ...build, id: '0b9a3c2e-7d41-4f6a-9e8b-2c5d1a3f4e60' },
            });

            expect(response.statusCode).toBe(422);
            expect(response.json()).toEqual({ code: 'GAME_BUILD_FILES_MISSING' });
            const listed = await hub.app.inject({ method: 'GET', url: '/api/games/not-copied' });
            expect(listed.statusCode).toBe(404);
        });

        it.each([
            ['a slug edge cannot serve', { slug: 'Bad Slug' }],
            ['an empty English title', { title: { en: ' ', pl: null } }],
            ['a Control the Hub does not draw', { controls: ['joystick'] }],
            [
                'an uppercase build id',
                { build: { ...build, id: '0B9A3C2E-7D41-4F6A-9E8B-2C5D1A3F4E60' } },
            ],
        ])('answers VALIDATION_FAILED for %s', async (_case, change) => {
            const response = await publishNew({ slug: 'invalid', ...change });

            expect(response.statusCode).toBe(400);
            expect(response.json()).toEqual({ code: 'VALIDATION_FAILED' });
        });
    });

    describe('POST /internal/games/:slug/builds', () => {
        it('makes the new Game Build current, keeps the previous one as a record and removes its files', async () => {
            const previousId = await publishedGame('updated');
            const id = await placeGameBuildFiles(hub.gameBuildsDir, 'updated');

            const response = await publishBuild('updated', { id, version: '1.1.0' });

            expect(response.statusCode).toBe(201);
            const game = (
                await hub.app.inject({ method: 'GET', url: '/api/games/updated' })
            ).json();
            expect(response.json()).toEqual(game);
            expect(game.currentBuild).toMatchObject({
                id,
                version: '1.1.0',
                engineVersion: '6000.1',
            });
            expect(game.builds.map((b: { version: string }) => b.version)).toEqual([
                '1.1.0',
                '1.0.0',
            ]);
            expect(existsSync(join(hub.gameBuildsDir, 'updated', previousId))).toBe(false);
            expect(existsSync(join(hub.gameBuildsDir, 'updated', id, 'index.html'))).toBe(true);
        });

        it('answers GAME_NOT_FOUND for a slug no Game has', async () => {
            const id = await placeGameBuildFiles(hub.gameBuildsDir, 'unknown');

            const response = await publishBuild('unknown', { id, version: '1.0.0' });

            expect(response.statusCode).toBe(404);
            expect(response.json()).toEqual({ code: 'GAME_NOT_FOUND' });
        });

        it('answers GAME_BUILD_VERSION_TAKEN for a version the Game already published', async () => {
            const currentId = await publishedGame('same-version');
            const id = await placeGameBuildFiles(hub.gameBuildsDir, 'same-version');

            const response = await publishBuild('same-version', { id, version: '1.0.0' });

            expect(response.statusCode).toBe(409);
            expect(response.json()).toEqual({ code: 'GAME_BUILD_VERSION_TAKEN' });
            expect(existsSync(join(hub.gameBuildsDir, 'same-version', currentId))).toBe(true);
        });

        it('answers GAME_BUILD_ID_TAKEN for a build id a Game Build already has', async () => {
            const currentId = await publishedGame('same-id');

            const response = await publishBuild('same-id', { id: currentId, version: '2.0.0' });

            expect(response.statusCode).toBe(409);
            expect(response.json()).toEqual({ code: 'GAME_BUILD_ID_TAKEN' });
        });

        it('answers GAME_BUILD_FILES_MISSING and keeps the current Game Build', async () => {
            const currentId = await publishedGame('not-copied-update');

            const response = await publishBuild('not-copied-update', {
                id: '5f0e2d1c-3b4a-4c5d-8e6f-7a8b9c0d1e2f',
                version: '2.0.0',
            });

            expect(response.statusCode).toBe(422);
            expect(response.json()).toEqual({ code: 'GAME_BUILD_FILES_MISSING' });
            const game = (
                await hub.app.inject({ method: 'GET', url: '/api/games/not-copied-update' })
            ).json();
            expect(game.currentBuild.id).toBe(currentId);
        });
    });

    describe('PUT /internal/games/:slug/thumbnail', () => {
        it('gives the Game a thumbnail served under a path that names its content', async () => {
            await publishedGame('pictured');
            const file = await placeThumbnailFile(hub.gameBuildsDir, 'pictured', 'a');

            const response = await setThumbnail('pictured', file);

            expect(response.statusCode).toBe(200);
            const expected = `/thumbnails/pictured/${'a'.repeat(64)}.webp`;
            expect(response.json().thumbnail).toBe(expected);
            const games = (await hub.app.inject({ method: 'GET', url: '/api/games' })).json();
            expect(games.find((game: { slug: string }) => game.slug === 'pictured').thumbnail).toBe(
                expected,
            );
        });

        it('removes the file of the thumbnail it replaces', async () => {
            await publishedGame('repictured');
            const first = await placeThumbnailFile(hub.gameBuildsDir, 'repictured', 'b');
            await setThumbnail('repictured', first);
            const second = await placeThumbnailFile(hub.gameBuildsDir, 'repictured', 'c');

            const response = await setThumbnail('repictured', second);

            expect(response.json().thumbnail).toBe(`/thumbnails/repictured/${'c'.repeat(64)}.webp`);
            const dir = join(hub.gameBuildsDir, 'repictured', 'thumbnails');
            expect(existsSync(join(dir, first))).toBe(false);
            expect(existsSync(join(dir, second))).toBe(true);
        });

        it('keeps the file when the same thumbnail is set again', async () => {
            await publishedGame('same-picture');
            const file = await placeThumbnailFile(hub.gameBuildsDir, 'same-picture', 'd');
            await setThumbnail('same-picture', file);

            const response = await setThumbnail('same-picture', file);

            expect(response.statusCode).toBe(200);
            expect(existsSync(join(hub.gameBuildsDir, 'same-picture', 'thumbnails', file))).toBe(
                true,
            );
        });

        it('answers GAME_NOT_FOUND for a slug no Game has', async () => {
            const file = await placeThumbnailFile(hub.gameBuildsDir, 'no-game', 'e');

            const response = await setThumbnail('no-game', file);

            expect(response.statusCode).toBe(404);
            expect(response.json()).toEqual({ code: 'GAME_NOT_FOUND' });
        });

        it('answers THUMBNAIL_FILE_MISSING when the file was not copied first', async () => {
            await publishedGame('no-picture');

            const response = await setThumbnail('no-picture', `${'f'.repeat(64)}.webp`);

            expect(response.statusCode).toBe(422);
            expect(response.json()).toEqual({ code: 'THUMBNAIL_FILE_MISSING' });
        });

        it('answers VALIDATION_FAILED for a file name that is not a content hash', async () => {
            await publishedGame('bad-picture');

            const response = await setThumbnail('bad-picture', '../../etc/passwd');

            expect(response.statusCode).toBe(400);
            expect(response.json()).toEqual({ code: 'VALIDATION_FAILED' });
        });
    });

    describe('PUT /internal/games/:slug', () => {
        const details = {
            title: { en: 'Edited', pl: 'Poprawiona' },
            description: { en: 'Now with **more**.', pl: null },
            inDevelopment: false,
            aspectRatio: { width: 4, height: 3 },
            tagIds: [],
            controls: ['keyboard'],
            languages: ['de'],
        };

        it('changes every detail but the slug and keeps the current Game Build', async () => {
            const buildId = await publishedGame('editable');

            const response = await hub.internal.inject({
                method: 'PUT',
                url: '/internal/games/editable',
                payload: details,
            });

            expect(response.statusCode).toBe(200);
            const game = (
                await hub.app.inject({ method: 'GET', url: '/api/games/editable' })
            ).json();
            expect(response.json()).toEqual(game);
            expect(game).toMatchObject({
                slug: 'editable',
                title: { en: 'Edited', pl: 'Poprawiona' },
                description: { en: 'Now with **more**.', pl: null },
                inDevelopment: false,
                aspectRatio: { width: 4, height: 3 },
                tags: [],
                controls: ['keyboard'],
                languages: ['de'],
                currentBuild: { id: buildId, version: '1.0.0' },
            });
        });

        it('replaces the Tags with the ones it names', async () => {
            await publishGame(hub.prisma, {
                slug: 'tag-pool',
                tags: [{ en: 'Shooter' }, { en: 'Retro' }],
            });
            const tags = (await hub.app.inject({ method: 'GET', url: '/api/tags' })).json();
            const retro = tags.find((tag: { name: { en: string } }) => tag.name.en === 'Retro');
            await publishedGame('retagged');

            const response = await hub.internal.inject({
                method: 'PUT',
                url: '/internal/games/retagged',
                payload: { ...details, tagIds: [retro.id] },
            });

            expect(response.json().tags).toEqual([
                { id: retro.id, name: { en: 'Retro', pl: null } },
            ]);
        });

        it('answers GAME_NOT_FOUND for a slug no Game has', async () => {
            const response = await hub.internal.inject({
                method: 'PUT',
                url: '/internal/games/nobody',
                payload: details,
            });

            expect(response.statusCode).toBe(404);
            expect(response.json()).toEqual({ code: 'GAME_NOT_FOUND' });
        });

        it('answers TAG_NOT_FOUND for a Tag the list does not have', async () => {
            await publishedGame('mistagged');

            const response = await hub.internal.inject({
                method: 'PUT',
                url: '/internal/games/mistagged',
                payload: { ...details, tagIds: [999_999] },
            });

            expect(response.statusCode).toBe(422);
            expect(response.json()).toEqual({ code: 'TAG_NOT_FOUND' });
        });
    });

    describe('PUT /internal/tags/:id', () => {
        it('renames a Tag in both languages', async () => {
            await publishGame(hub.prisma, {
                slug: 'renamed-tag-game',
                tags: [{ en: 'Platfromer' }],
            });
            const tag = await tagNamed('Platfromer');

            const response = await hub.internal.inject({
                method: 'PUT',
                url: `/internal/tags/${tag.id}`,
                payload: { name: { en: 'Platformer', pl: 'Platformówka' } },
            });

            expect(response.statusCode).toBe(200);
            expect(response.json()).toEqual({
                id: tag.id,
                name: { en: 'Platformer', pl: 'Platformówka' },
            });
            const game = (
                await hub.app.inject({ method: 'GET', url: '/api/games/renamed-tag-game' })
            ).json();
            expect(game.tags).toEqual([
                { id: tag.id, name: { en: 'Platformer', pl: 'Platformówka' } },
            ]);
        });

        it('lets a Tag change only the letter case of its own name', async () => {
            await publishGame(hub.prisma, { slug: 'case-tag-game', tags: [{ en: 'idle' }] });
            const tag = await tagNamed('idle');

            const response = await hub.internal.inject({
                method: 'PUT',
                url: `/internal/tags/${tag.id}`,
                payload: { name: { en: 'Idle', pl: null } },
            });

            expect(response.statusCode).toBe(200);
        });

        it('answers TAG_ALREADY_EXISTS for the name of another Tag', async () => {
            await publishGame(hub.prisma, {
                slug: 'two-tags',
                tags: [{ en: 'Horror' }, { en: 'Horor' }],
            });
            const typo = await tagNamed('Horor');

            const response = await hub.internal.inject({
                method: 'PUT',
                url: `/internal/tags/${typo.id}`,
                payload: { name: { en: 'horror', pl: null } },
            });

            expect(response.statusCode).toBe(409);
            expect(response.json()).toEqual({ code: 'TAG_ALREADY_EXISTS' });
        });

        it('answers TAG_NOT_FOUND for an id no Tag has', async () => {
            const response = await hub.internal.inject({
                method: 'PUT',
                url: '/internal/tags/999999',
                payload: { name: { en: 'Nothing', pl: null } },
            });

            expect(response.statusCode).toBe(404);
            expect(response.json()).toEqual({ code: 'TAG_NOT_FOUND' });
        });
    });

    describe('PUT /internal/featured', () => {
        it('sets the Featured Games in order and takes every other Game off the list', async () => {
            await publishedGame('feature-a');
            await publishedGame('feature-b');
            await publishedGame('feature-c');
            await hub.internal.inject({
                method: 'PUT',
                url: '/internal/featured',
                payload: { slugs: ['feature-c', 'feature-a'] },
            });

            const response = await hub.internal.inject({
                method: 'PUT',
                url: '/internal/featured',
                payload: { slugs: ['feature-b', 'feature-c'] },
            });

            expect(response.statusCode).toBe(200);
            expect(response.json()).toEqual({ slugs: ['feature-b', 'feature-c'] });
            const games = (await hub.app.inject({ method: 'GET', url: '/api/games' })).json();
            const position = (slug: string) =>
                games.find((game: { slug: string }) => game.slug === slug).featuredPosition;
            expect([position('feature-b'), position('feature-c'), position('feature-a')]).toEqual([
                1,
                2,
                null,
            ]);
        });

        it('answers GAME_NOT_FOUND for a slug no Game has and changes nothing', async () => {
            await publishedGame('feature-kept');
            await hub.internal.inject({
                method: 'PUT',
                url: '/internal/featured',
                payload: { slugs: ['feature-kept'] },
            });

            const response = await hub.internal.inject({
                method: 'PUT',
                url: '/internal/featured',
                payload: { slugs: ['feature-kept', 'nowhere'] },
            });

            expect(response.statusCode).toBe(422);
            expect(response.json()).toEqual({ code: 'GAME_NOT_FOUND' });
            const game = (
                await hub.app.inject({ method: 'GET', url: '/api/games/feature-kept' })
            ).json();
            expect(game.featuredPosition).toBe(1);
        });

        it('answers VALIDATION_FAILED for a Game listed twice', async () => {
            const response = await hub.internal.inject({
                method: 'PUT',
                url: '/internal/featured',
                payload: { slugs: ['older', 'older'] },
            });

            expect(response.statusCode).toBe(400);
            expect(response.json()).toEqual({ code: 'VALIDATION_FAILED' });
        });
    });
});
