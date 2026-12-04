import { execFileSync } from 'node:child_process';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
    export interface ProvidedContext {
        databaseUrl: string;
    }
}

// one container per run, migrated once; every test file clones its own database from it
export default async function setup(project: TestProject) {
    const container = await new PostgreSqlContainer('postgres:18.7-alpine3.24').start();
    const databaseUrl = container.getConnectionUri();

    execFileSync('pnpm', ['exec', 'prisma', 'migrate', 'deploy'], {
        env: { ...process.env, DATABASE_URL: databaseUrl, PRISMA_HIDE_UPDATE_MESSAGE: '1' },
        stdio: 'pipe',
    });
    project.provide('databaseUrl', databaseUrl);

    return async () => {
        await container.stop();
    };
}
