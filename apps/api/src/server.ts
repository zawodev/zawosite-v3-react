import { z } from 'zod';
import { buildApp } from './app.ts';
import { createPrisma } from './db.ts';

const env = z
    .object({
        DATABASE_URL: z.url(),
        API_PORT: z.coerce.number().int().default(4000),
        API_HOST: z.string().default('0.0.0.0'),
        // the internal port for the publisher and Game Servers; compose publishes it on the server's loopback only
        API_INTERNAL_PORT: z.coerce.number().int().default(4001),
        GAME_BUILDS_DIR: z.string().default('/srv/game-builds'),
    })
    .parse(process.env);

const prisma = createPrisma(env.DATABASE_URL);
const app = await buildApp({ prisma, logger: true });
const internal = await buildApp({
    prisma,
    logger: true,
    publishing: { gameBuildsDir: env.GAME_BUILDS_DIR },
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, async () => {
        await Promise.all([app.close(), internal.close()]);
        await prisma.$disconnect();
        process.exit(0);
    });
}

await app.listen({ port: env.API_PORT, host: env.API_HOST });
await internal.listen({ port: env.API_INTERNAL_PORT, host: env.API_HOST });
