import { randomUUID } from 'node:crypto';
import { inject } from 'vitest';
import { createPrisma, type PrismaClient } from '../db.ts';

export interface TestDatabase {
    prisma: PrismaClient;
    drop(): Promise<void>;
}

// test files run in parallel, so each gets a private copy of the migrated database
export async function createTestDatabase(): Promise<TestDatabase> {
    const template = new URL(inject('databaseUrl'));
    const templateName = template.pathname.slice(1);
    const name = `test_${randomUUID().replaceAll('-', '')}`;

    // Postgres refuses to copy a database while anyone is connected to it, so this connects elsewhere
    const adminUrl = new URL(template);
    adminUrl.pathname = '/postgres';
    const admin = createPrisma(adminUrl.href);
    try {
        await admin.$executeRawUnsafe(`CREATE DATABASE "${name}" TEMPLATE "${templateName}"`);
    } finally {
        await admin.$disconnect();
    }

    const url = new URL(template);
    url.pathname = `/${name}`;
    const prisma = createPrisma(url.href);

    return {
        prisma,
        async drop() {
            await prisma.$disconnect();
            const cleanup = createPrisma(adminUrl.href);
            try {
                await cleanup.$executeRawUnsafe(`DROP DATABASE "${name}" WITH (FORCE)`);
            } finally {
                await cleanup.$disconnect();
            }
        },
    };
}
