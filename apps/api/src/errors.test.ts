import { describe, expect, it } from 'vitest';
import { buildApp } from './app.ts';
import { createPrisma } from './db.ts';

describe('errors outside any route', () => {
    it('answers ROUTE_NOT_FOUND for a path no route serves', async () => {
        const prisma = createPrisma('postgresql://hub:hub@127.0.0.1:1/hub');
        const app = await buildApp({ prisma });

        try {
            const response = await app.inject({ method: 'GET', url: '/api/nothing-here' });

            expect(response.statusCode).toBe(404);
            expect(response.json()).toEqual({ code: 'ROUTE_NOT_FOUND' });
        } finally {
            await app.close();
            await prisma.$disconnect();
        }
    });

    it('answers INTERNAL_ERROR without details when a route fails unexpectedly', async () => {
        // nothing listens on port 1, so every query fails
        const prisma = createPrisma('postgresql://hub:hub@127.0.0.1:1/hub');
        const app = await buildApp({ prisma });

        try {
            const response = await app.inject({ method: 'GET', url: '/api/games' });

            expect(response.statusCode).toBe(500);
            expect(response.json()).toEqual({ code: 'INTERNAL_ERROR' });
        } finally {
            await app.close();
            await prisma.$disconnect();
        }
    });
});
