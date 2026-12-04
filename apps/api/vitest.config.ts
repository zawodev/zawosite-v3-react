import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        // the first run pulls the postgres image
        hookTimeout: 120_000,
    },
});
