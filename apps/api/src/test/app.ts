import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.ts';
import type { PrismaClient } from '../db.ts';
import { createTestDatabase } from './database.ts';

export interface TestApp {
    app: FastifyInstance;
    // for arranging data only; assertions go through HTTP
    prisma: PrismaClient;
    close(): Promise<void>;
}

export async function startTestApp(): Promise<TestApp> {
    const database = await createTestDatabase();
    const app = await buildApp({ prisma: database.prisma });

    return {
        app,
        prisma: database.prisma,
        async close() {
            await app.close();
            await database.drop();
        },
    };
}
