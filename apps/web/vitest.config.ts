import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [react()],
    resolve: {
        tsconfigPaths: true,
    },
    test: {
        environment: 'jsdom',
        server: {
            deps: {
                // next-intl imports `next/server` without an extension, which only Vite resolves
                inline: ['next-intl'],
            },
        },
    },
});
