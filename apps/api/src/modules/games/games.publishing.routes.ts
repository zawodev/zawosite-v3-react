import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { PrismaClient } from '../../db.ts';
import { errorSchema } from '../../shared/errors.ts';
import { gameBuildFiles } from './game-build-files.ts';
import { gamesRepository } from './games.repository.ts';
import { GameDetail, NewGame, NewGameBuild, Slug } from './games.schemas.ts';

// Publishing, on the internal port only (ADR-0009): the publisher copies a Game Build's files first, then calls these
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
};
