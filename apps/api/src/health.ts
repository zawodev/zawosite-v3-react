import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';
import { z } from 'zod';
import type { PrismaClient } from './db.ts';

export const healthRoutes: FastifyPluginAsyncZod<{ prisma: PrismaClient }> = async (
    app,
    { prisma },
) => {
    app.get(
        '/health',
        {
            schema: {
                operationId: 'getHealth',
                response: {
                    200: z.object({ status: z.literal('ok') }),
                    503: z.object({ code: z.literal('DATABASE_UNAVAILABLE') }),
                },
            },
        },
        async (request, reply) => {
            try {
                await prisma.$queryRaw`SELECT 1`;
            } catch (error) {
                request.log.warn({ err: error }, 'database health check failed');
                return reply.code(503).send({ code: 'DATABASE_UNAVAILABLE' });
            }
            return { status: 'ok' as const };
        },
    );
};
