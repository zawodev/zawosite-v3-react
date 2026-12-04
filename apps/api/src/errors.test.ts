import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { startOfflineApp, type OfflineApp } from './test/offline-app.ts';

describe('errors outside any route', () => {
    let offline: OfflineApp;

    beforeEach(async () => {
        offline = await startOfflineApp();
    });

    afterEach(async () => {
        await offline?.close();
    });

    it('answers ROUTE_NOT_FOUND for a path no route serves', async () => {
        const response = await offline.app.inject({ method: 'GET', url: '/api/nothing-here' });

        expect(response.statusCode).toBe(404);
        expect(response.json()).toEqual({ code: 'ROUTE_NOT_FOUND' });
    });

    it('answers INTERNAL_ERROR without details when a route fails unexpectedly', async () => {
        const response = await offline.app.inject({ method: 'GET', url: '/api/games' });

        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({ code: 'INTERNAL_ERROR' });
    });

    describe('for a route that takes input', () => {
        beforeEach(() => {
            // no route takes a body yet, so this one stands in for the first that will
            offline.app.post(
                '/api/echo',
                { schema: { body: z.object({ count: z.int() }) } },
                (request) => request.body,
            );
        });

        it('answers VALIDATION_FAILED when the input breaks the schema', async () => {
            const response = await offline.app.inject({
                method: 'POST',
                url: '/api/echo',
                payload: { count: 'many' },
            });

            expect(response.statusCode).toBe(400);
            expect(response.json()).toEqual({ code: 'VALIDATION_FAILED' });
        });

        it('answers BAD_REQUEST with the status Fastify chose for any other client error', async () => {
            const response = await offline.app.inject({
                method: 'POST',
                url: '/api/echo',
                headers: { 'content-type': 'text/csv' },
                payload: 'count\n1',
            });

            expect(response.statusCode).toBe(415);
            expect(response.json()).toEqual({ code: 'BAD_REQUEST' });
        });
    });
});
