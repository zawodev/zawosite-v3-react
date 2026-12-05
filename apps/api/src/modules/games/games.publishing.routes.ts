import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import type { PrismaClient } from '../../db.ts';
import { errorSchema } from '../../shared/errors.ts';
import { gameBuildFiles } from './game-build-files.ts';
import { gamesRepository } from './games.repository.ts';
import { GameDetail, NewGame } from './games.schemas.ts';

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
                    409: errorSchema('GAME_ALREADY_EXISTS'),
                    422: errorSchema('TAG_NOT_FOUND', 'GAME_BUILD_FILES_MISSING'),
                },
            },
        },
        async (request, reply) => {
            const game = request.body;
            if (await games.exists(game.slug)) {
                return reply.code(409).send({ code: 'GAME_ALREADY_EXISTS' });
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
};
