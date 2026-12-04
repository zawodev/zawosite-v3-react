import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startTestApp, type TestApp } from './test/app.ts';
import { startOfflineApp } from './test/offline-app.ts';

describe('GET /api/health', () => {
    let hub: TestApp;

    beforeAll(async () => {
        hub = await startTestApp();
    });

    afterAll(async () => {
        await hub?.close();
    });

    it('answers ok while the database answers', async () => {
        const response = await hub.app.inject({ method: 'GET', url: '/api/health' });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ status: 'ok' });
    });

    it('answers DATABASE_UNAVAILABLE when the database does not answer', async () => {
        const offline = await startOfflineApp();

        try {
            const response = await offline.app.inject({ method: 'GET', url: '/api/health' });

            expect(response.statusCode).toBe(503);
            expect(response.json()).toEqual({ code: 'DATABASE_UNAVAILABLE' });
        } finally {
            await offline.close();
        }
    });
});
