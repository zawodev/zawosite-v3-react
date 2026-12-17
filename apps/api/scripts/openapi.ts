// writes the OpenAPI documents that clients are generated from: `pnpm api:client` at the repo root
import { writeFile } from 'node:fs/promises';
import { buildApp } from '../src/app.ts';
import { createPrisma } from '../src/db.ts';

// the documents come from route schemas alone, so this client never connects
const prisma = createPrisma('postgresql://unused:unused@127.0.0.1:1/unused');

// the public port's routes for the web tier, and the internal port's, which add Publishing, for the publisher
const documents = [
    { file: '../openapi.json', publishing: undefined },
    { file: '../openapi.internal.json', publishing: { gameBuildsDir: '/unused' } },
];

for (const { file, publishing } of documents) {
    const app = await buildApp({ prisma, publishing });
    await app.ready();
    await writeFile(new URL(file, import.meta.url), `${JSON.stringify(app.swagger(), null, 4)}\n`);
    await app.close();
}

await prisma.$disconnect();
