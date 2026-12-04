// writes the OpenAPI document that clients are generated from: `pnpm api:client` at the repo root
import { writeFile } from 'node:fs/promises';
import { buildApp } from '../src/app.ts';
import { createPrisma } from '../src/db.ts';

// the document comes from route schemas alone, so this client never connects
const prisma = createPrisma('postgresql://unused:unused@127.0.0.1:1/unused');
const app = await buildApp({ prisma });
await app.ready();

const document = `${JSON.stringify(app.swagger(), null, 4)}\n`;
await writeFile(new URL('../openapi.json', import.meta.url), document);

await app.close();
await prisma.$disconnect();
