import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.ts';
import type { PrismaClient } from '../db.ts';
import { createTestDatabase } from './database.ts';

export interface TestApp {
    app: FastifyInstance;
    // the internal port's app, over the same database
    internal: FastifyInstance;
    // for arranging data only; assertions go through HTTP
    prisma: PrismaClient;
    // a private build directory, as the server's is mounted into the API
    gameBuildsDir: string;
    close(): Promise<void>;
}

export async function startTestApp(): Promise<TestApp> {
    const database = await createTestDatabase();
    const gameBuildsDir = await mkdtemp(join(tmpdir(), 'game-builds-'));
    const app = await buildApp({ prisma: database.prisma });
    const internal = await buildApp({ prisma: database.prisma, publishing: { gameBuildsDir } });

    return {
        app,
        internal,
        prisma: database.prisma,
        gameBuildsDir,
        async close() {
            await app.close();
            await internal.close();
            await database.drop();
            await rm(gameBuildsDir, { recursive: true, force: true });
        },
    };
}
