import { defineConfig } from 'vitest/config';

// separate from vite.config.ts, whose plugin runs the publisher's own server
export default defineConfig({
    test: { environment: 'node' },
});
