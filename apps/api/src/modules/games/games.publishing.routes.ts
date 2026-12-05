import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { PrismaClient } from '../../db.ts';
import { errorSchema } from '../../shared/errors.ts';
import { gameBuildFiles } from './game-build-files.ts';
import { gamesRepository } from './games.repository.ts';
import {
    FeaturedGames,
    GameDetail,
    EditableGame,
    NewGame,
    NewGameBuild,
    NewTag,
    NewThumbnail,
    Slug,
    Tag,
} from './games.schemas.ts';

// the publisher's routes, on the internal port only (ADR-0009); for Publishing it copies the files first, then calls these
export const gamesPublishingRoutes: FastifyPluginAsyncZod<{
    prisma: PrismaClient;
    gameBuildsDir: string;
}> = async (app, { prisma, gameBuildsDir }) => {
    const games = gamesRepository(prisma);
    const files = gameBuildFiles(gameBuildsDir);

    app.post(
        '/games',
        {
            schema: {
                operationId: 'publishNewGame',
                tags: ['games'],
                body: NewGame,
                response: {
                    201: GameDetail,
                    409: errorSchema('GAME_ALREADY_EXISTS', 'GAME_BUILD_ID_TAKEN'),
                    422: errorSchema('TAG_NOT_FOUND', 'GAME_BUILD_FILES_MISSING'),
                },
            },
        },
        async (request, reply) => {
            const game = request.body;
            if (await games.exists(game.slug)) {
                return reply.code(409).send({ code: 'GAME_ALREADY_EXISTS' });
            }
            if (await games.buildIdTaken(game.build.id)) {
                return reply.code(409).send({ code: 'GAME_BUILD_ID_TAKEN' });
            }
            if (!(await games.tagsExist(game.tagIds))) {
                return reply.code(422).send({ code: 'TAG_NOT_FOUND' });
            }
            if (!(await files.exist(game.slug, game.build.id))) {
                return reply.code(422).send({ code: 'GAME_BUILD_FILES_MISSING' });
            }
            return reply.code(201).send(await games.create(game));
        },
    );

    app.post(
        '/games/:slug/builds',
        {
            schema: {
                operationId: 'publishGameBuild',
                tags: ['games'],
                params: z.object({ slug: Slug }),
                body: NewGameBuild,
                response: {
                    201: GameDetail,
                    404: errorSchema('GAME_NOT_FOUND'),
                    409: errorSchema('GAME_BUILD_VERSION_TAKEN', 'GAME_BUILD_ID_TAKEN'),
                    422: errorSchema('GAME_BUILD_FILES_MISSING'),
                },
            },
        },
        async (request, reply) => {
            const { slug } = request.params;
            const build = request.body;
            if (!(await games.exists(slug))) {
                return reply.code(404).send({ code: 'GAME_NOT_FOUND' });
            }
            if (await games.versionTaken(slug, build.version)) {
                return reply.code(409).send({ code: 'GAME_BUILD_VERSION_TAKEN' });
            }
            // a build id names one directory for good: reusing it would serve new files under a URL cached forever
            if (await games.buildIdTaken(build.id)) {
                return reply.code(409).send({ code: 'GAME_BUILD_ID_TAKEN' });
            }
            if (!(await files.exist(slug, build.id))) {
                return reply.code(422).send({ code: 'GAME_BUILD_FILES_MISSING' });
            }

            const replaced = await games.publishBuild(slug, build);
            // only the current Game Build's files are kept (ADR-0006); the switch already happened, so a leftover
            // directory costs disk space and nothing else
            if (replaced) {
                await files
                    .remove(slug, replaced)
                    .catch((error: unknown) =>
                        request.log.warn(
                            { err: error, slug, replaced },
                            'previous Game Build files stayed',
                        ),
                    );
            }
            return reply.code(201).send((await games.find(slug))!);
        },
    );

    // from the publisher's form, when no Tag on the list fits a new Game
    app.post(
        '/tags',
        {
            schema: {
                operationId: 'createTag',
                tags: ['games'],
                body: NewTag,
                response: { 201: Tag, 409: errorSchema('TAG_ALREADY_EXISTS') },
            },
        },
        async (request, reply) => {
            if (await games.tagNamed(request.body.name.en)) {
                return reply.code(409).send({ code: 'TAG_ALREADY_EXISTS' });
            }
            return reply.code(201).send(await games.createTag(request.body));
        },
    );

    // one thumbnail per Game, cropped to 16:9 in the publisher, which copies the file first
    app.put(
        '/games/:slug/thumbnail',
        {
            schema: {
                operationId: 'setThumbnail',
                tags: ['games'],
                params: z.object({ slug: Slug }),
                body: NewThumbnail,
                response: {
                    200: GameDetail,
                    404: errorSchema('GAME_NOT_FOUND'),
                    422: errorSchema('THUMBNAIL_FILE_MISSING'),
                },
            },
        },
        async (request, reply) => {
            const { slug } = request.params;
            const { file } = request.body;
            if (!(await games.exists(slug))) {
                return reply.code(404).send({ code: 'GAME_NOT_FOUND' });
            }
            if (!(await files.thumbnailExists(slug, file))) {
                return reply.code(422).send({ code: 'THUMBNAIL_FILE_MISSING' });
            }

            const replaced = await games.setThumbnail(slug, file);
            if (replaced && replaced !== file) {
                await files
                    .removeThumbnail(slug, replaced)
                    .catch((error: unknown) =>
                        request.log.warn(
                            { err: error, slug, replaced },
                            'previous thumbnail stayed',
                        ),
                    );
            }
            return (await games.find(slug))!;
        },
    );

    app.put(
        '/games/:slug',
        {
            schema: {
                operationId: 'updateGame',
                tags: ['games'],
                params: z.object({ slug: Slug }),
                body: EditableGame,
                response: {
                    200: GameDetail,
                    404: errorSchema('GAME_NOT_FOUND'),
                    422: errorSchema('TAG_NOT_FOUND'),
                },
            },
        },
        async (request, reply) => {
            const { slug } = request.params;
            if (!(await games.exists(slug))) {
                return reply.code(404).send({ code: 'GAME_NOT_FOUND' });
            }
            if (!(await games.tagsExist(request.body.tagIds))) {
                return reply.code(422).send({ code: 'TAG_NOT_FOUND' });
            }
            return games.updateDetails(slug, request.body);
        },
    );

    app.put(
        '/tags/:id',
        {
            schema: {
                operationId: 'renameTag',
                tags: ['games'],
                params: z.object({ id: z.coerce.number().int() }),
                body: NewTag,
                response: {
                    200: Tag,
                    404: errorSchema('TAG_NOT_FOUND'),
                    409: errorSchema('TAG_ALREADY_EXISTS'),
                },
            },
        },
        async (request, reply) => {
            const { id } = request.params;
            if (await games.tagNamed(request.body.name.en, id)) {
                return reply.code(409).send({ code: 'TAG_ALREADY_EXISTS' });
            }
            const tag = await games.renameTag(id, request.body.name);
            if (!tag) return reply.code(404).send({ code: 'TAG_NOT_FOUND' });
            return tag;
        },
    );

    app.put(
        '/featured',
        {
            schema: {
                operationId: 'setFeaturedGames',
                tags: ['games'],
                body: FeaturedGames,
                response: { 200: FeaturedGames, 422: errorSchema('GAME_NOT_FOUND') },
            },
        },
        async (request, reply) => {
            const { slugs } = request.body;
            if (!(await games.allExist(slugs))) {
                return reply.code(422).send({ code: 'GAME_NOT_FOUND' });
            }
            await games.setFeatured(slugs);
            return { slugs };
        },
    );
};
