import { describe, expect, it } from 'vitest';
import { startOfflineApp } from './test/offline-app.ts';

describe('GET /api/openapi.json', () => {
    it('describes every route, its responses and the named schemas', async () => {
        // the document is built from route schemas, so no database is needed
        const { app, close } = await startOfflineApp();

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
            expect(document.paths['/api/tags'].get.operationId).toBe('listTags');
            // Publishing lives on the internal port alone
            expect(
                Object.keys(document.paths).filter((path) => path.startsWith('/internal')),
            ).toEqual([]);
            expect(Object.keys(document.paths['/api/games/{slug}'].get.responses)).toEqual([
                '200',
                '404',
            ]);
            // named schemas become named types in every generated client, and only once each
            expect(Object.keys(document.components.schemas).toSorted()).toEqual([
                'AspectRatio',
                'Bilingual',
                'Control',
                'Engine',
                'GameBuildSummary',
                'GameDetail',
                'GameSummary',
                'Tag',
            ]);
        } finally {
            await close();
        }
    });
});
