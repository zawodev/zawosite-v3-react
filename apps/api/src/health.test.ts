import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { FastifyInstance } from 'fastify';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.ts';
import { createPrisma, type PrismaClient } from './db.ts';

describe('GET /api/health', () => {
    let container: StartedPostgreSqlContainer;
    let prisma: PrismaClient;
    let app: FastifyInstance;

    beforeAll(async () => {
        container = await new PostgreSqlContainer('postgres:18.7-alpine3.24').start();
        prisma = createPrisma(container.getConnectionUri());
        app = await buildApp({ prisma });
    });

    afterAll(async () => {
        await app?.close();
        await prisma?.$disconnect();
        await container?.stop();
    });

    it('answers ok while the database answers', async () => {
        const response = await app.inject({ method: 'GET', url: '/api/health' });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ status: 'ok' });
    });

    it('answers DATABASE_UNAVAILABLE when the database does not answer', async () => {
        // nothing listens on port 1
        const unreachable = createPrisma('postgresql://hub:hub@127.0.0.1:1/hub');
        const offlineApp = await buildApp({ prisma: unreachable });

        try {
            const response = await offlineApp.inject({ method: 'GET', url: '/api/health' });

            expect(response.statusCode).toBe(503);
            expect(response.json()).toEqual({ code: 'DATABASE_UNAVAILABLE' });
        } finally {
            await offlineApp.close();
            await unreachable.$disconnect();
        }
    });
});
