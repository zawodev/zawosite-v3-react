import { z } from 'zod';
import { buildApp } from './app.ts';
import { createPrisma } from './db.ts';

const env = z
    .object({
        DATABASE_URL: z.url(),
        API_PORT: z.coerce.number().int().default(4000),
        API_HOST: z.string().default('0.0.0.0'),
    })
    .parse(process.env);

const prisma = createPrisma(env.DATABASE_URL);
const app = await buildApp({ prisma, logger: true });

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, async () => {
        await app.close();
        await prisma.$disconnect();
        process.exit(0);
    });
}

await app.listen({ port: env.API_PORT, host: env.API_HOST });
