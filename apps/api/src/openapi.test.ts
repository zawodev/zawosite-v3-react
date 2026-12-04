import { describe, expect, it } from 'vitest';
import { buildApp } from './app.ts';
import { createPrisma } from './db.ts';

describe('GET /api/openapi.json', () => {
    it('describes every route, its responses and the named schemas', async () => {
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
            expect(document.paths['/api/games'].get.operationId).toBe('listGames');
            expect(Object.keys(document.paths['/api/games/{slug}'].get.responses)).toEqual([
                '200',
                '404',
            ]);
            // named schemas become named types in every generated client, and only once each
            expect(Object.keys(document.components.schemas).toSorted()).toEqual([
                'Bilingual',
                'Control',
                'Engine',
                'GameBuildSummary',
                'GameDetail',
                'GameSummary',
                'Tag',
            ]);
        } finally {
            await app.close();
            await prisma.$disconnect();
        }
    });
});
