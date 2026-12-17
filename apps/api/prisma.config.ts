import { defineConfig } from 'prisma/config';

export default defineConfig({
    schema: 'prisma/schema.prisma',
    migrations: {
        path: 'prisma/migrations',
        seed: 'node prisma/seed.ts',
    },
    datasource: {
        // generate runs without a database, so the url is optional here
        url: process.env['DATABASE_URL'],
    },
});
