import swagger from '@fastify/swagger';
import Fastify, { type FastifyInstance } from 'fastify';
import {
    jsonSchemaTransform,
    jsonSchemaTransformObject,
    serializerCompiler,
    validatorCompiler,
    type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import type { PrismaClient } from './db.ts';
import { healthRoutes } from './health.ts';
import { gamesRoutes } from './modules/games/games.routes.ts';

export interface AppOptions {
    prisma: PrismaClient;
    logger?: boolean;
}

export async function buildApp({ prisma, logger = false }: AppOptions): Promise<FastifyInstance> {
    const app = Fastify({ logger }).withTypeProvider<ZodTypeProvider>();
    app.setValidatorCompiler(validatorCompiler);
    app.setSerializerCompiler(serializerCompiler);

    await app.register(swagger, {
        openapi: {
            info: { title: 'zawosite API', version: '3' },
        },
        transform: jsonSchemaTransform,
        transformObject: jsonSchemaTransformObject,
    });

    await app.register(healthRoutes, { prefix: '/api', prisma });
    await app.register(gamesRoutes, { prefix: '/api', prisma });

    app.get('/api/openapi.json', { schema: { hide: true } }, () => app.swagger());

    return app;
}
