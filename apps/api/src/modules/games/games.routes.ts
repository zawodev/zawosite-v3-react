import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { PrismaClient } from '../../db.ts';
import { gamesRepository } from './games.repository.ts';
import { GameSummary } from './games.schemas.ts';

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
};
