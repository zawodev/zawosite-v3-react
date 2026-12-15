import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { PrismaClient } from '../../db.ts';
import { gamesRepository } from './games.repository.ts';
import { errorSchema } from '../../shared/errors.ts';
import { GameDetail, GameSummary, Tag } from './games.schemas.ts';

export const gamesRoutes: FastifyPluginAsyncZod<{ prisma: PrismaClient }> = async (
    app,
    { prisma },
) => {
    const games = gamesRepository(prisma);

    app.get(
        '/games',
        {
            schema: {
                operationId: 'listGames',
                tags: ['games'],
                response: { 200: z.array(GameSummary) },
            },
        },
        () => games.list(),
    );

    app.get(
        '/featured-games',
        {
            schema: {
                operationId: 'listFeaturedGames',
                tags: ['games'],
                response: { 200: z.array(GameSummary) },
            },
        },
        () => games.listFeatured(),
    );

    app.get(
        '/tags',
        {
            schema: {
                operationId: 'listTags',
                tags: ['games'],
                response: { 200: z.array(Tag) },
            },
        },
        () => games.listTags(),
    );

    app.get(
        '/games/:slug',
        {
            schema: {
                operationId: 'getGame',
                tags: ['games'],
                params: z.object({ slug: z.string() }),
                response: { 200: GameDetail, 404: errorSchema('GAME_NOT_FOUND') },
            },
        },
        async (request, reply) => {
            const game = await games.find(request.params.slug);
            if (!game) return reply.code(404).send({ code: 'GAME_NOT_FOUND' });
            return game;
        },
    );
};
