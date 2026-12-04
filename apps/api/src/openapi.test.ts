import { describe, expect, it } from 'vitest';
import { buildApp } from './app.ts';
import { createPrisma } from './db.ts';

describe('GET /api/openapi.json', () => {
    it('describes the health route and its responses', async () => {
        // the document is built from route schemas, so no database is needed
        const prisma = createPrisma('postgresql://hub:hub@127.0.0.1:1/hub');
        const app = await buildApp({ prisma });

        try {
            const response = await app.inject({ method: 'GET', url: '/api/openapi.json' });

            expect(response.statusCode).toBe(200);
            const document = response.json();
            expect(document.openapi).toMatch(/^3\./);
            expect(Object.keys(document.paths['/api/health'].get.responses)).toEqual([
                '200',
                '503',
            ]);
            expect(document.paths['/api/openapi.json']).toBeUndefined();
        } finally {
            await app.close();
            await prisma.$disconnect();
        }
    });
});
