import { defineConfig } from 'orval';

// regenerate with `pnpm api:client` at the repo root, which writes the document first
export default defineConfig({
    api: {
        input: '../api/openapi.internal.json',
        output: {
            target: 'src/api/generated.ts',
            client: 'fetch',
            override: {
                mutator: { path: 'src/api/fetch.ts', name: 'hubFetch' },
            },
        },
    },
});
