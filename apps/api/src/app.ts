import swagger from '@fastify/swagger';
import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import {
    jsonSchemaTransform,
    serializerCompiler,
    validatorCompiler,
    type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import type { PrismaClient } from './db.ts';
import { healthRoutes } from './health.ts';
import { gamesRoutes } from './modules/games/games.routes.ts';
import { transformObject } from './openapi.ts';

export interface AppOptions {
    prisma: PrismaClient;
    logger?: boolean;
}

export async function buildApp({ prisma, logger = false }: AppOptions): Promise<FastifyInstance> {
    const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();
    app.setValidatorCompiler(validatorCompiler);
    app.setSerializerCompiler(serializerCompiler);

    // the same { code } shape as every route's own errors; plugins copy the handler when registered, so it comes first
    app.setNotFoundHandler((_request, reply) => reply.code(404).send({ code: 'ROUTE_NOT_FOUND' }));
    app.setErrorHandler((error: FastifyError, request, reply) => {
        if (error.validation) return reply.code(400).send({ code: 'VALIDATION_FAILED' });
        if (error.statusCode && error.statusCode < 500) {
            return reply.code(error.statusCode).send({ code: 'BAD_REQUEST' });
        }
        request.log.error({ err: error }, 'request failed');
        return reply.code(500).send({ code: 'INTERNAL_ERROR' });
    });

    await app.register(swagger, {
        openapi: {
            info: { title: 'zawosite API', version: '3' },
        },
        transform: jsonSchemaTransform,
        transformObject,
    });

    await app.register(healthRoutes, { prefix: '/api', prisma });
    await app.register(gamesRoutes, { prefix: '/api', prisma });

    app.get('/api/openapi.json', { schema: { hide: true } }, () => app.swagger());

    return app;
}
