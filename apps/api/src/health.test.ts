import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from './app.ts';
import { createPrisma } from './db.ts';
import { startTestApp, type TestApp } from './test/app.ts';

describe('GET /api/health', () => {
    let test: TestApp;

    beforeAll(async () => {
        test = await startTestApp();
    });

    afterAll(async () => {
        await test?.close();
    });

    it('answers ok while the database answers', async () => {
        const response = await test.app.inject({ method: 'GET', url: '/api/health' });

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
