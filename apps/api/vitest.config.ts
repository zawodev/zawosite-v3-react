import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        globalSetup: ['src/test/global-setup.ts'],
        // the first run pulls the postgres image
        hookTimeout: 120_000,
    },
});
