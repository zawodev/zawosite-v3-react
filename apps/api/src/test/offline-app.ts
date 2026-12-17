import type { FastifyInstance } from 'fastify';
import { buildApp } from '../app.ts';
import { createPrisma } from '../db.ts';

export interface OfflineApp {
    app: FastifyInstance;
    close(): Promise<void>;
}

// nothing listens on port 1, so every query fails: for behaviour that needs no rows or a broken database
export async function startOfflineApp(): Promise<OfflineApp> {
    const prisma = createPrisma('postgresql://offline:offline@127.0.0.1:1/offline');
    const app = await buildApp({ prisma });

    return {
        app,
        async close() {
            await app.close();
            await prisma.$disconnect();
        },
    };
}
