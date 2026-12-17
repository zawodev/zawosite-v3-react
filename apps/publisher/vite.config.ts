import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { publisherServer } from './src/server/plugin.ts';

const repoRoot = fileURLToPath(new URL('../..', import.meta.url));

// `pnpm publisher` at the repo root; runs on the owner's machine only, never deployed (ADR-0006)
export default defineConfig(({ mode }) => {
    // the repo's .env, which the dev stack reads too
    const env = loadEnv(mode, repoRoot, ['PUBLISHER_', 'GAME_BUILDS_DIR']);
    return {
        plugins: [
            react(),
            tailwindcss(),
            publisherServer({
                repoRoot,
                gameBuildsDir: env['GAME_BUILDS_DIR'],
                sshHost: env['PUBLISHER_SSH_HOST'],
                remoteDir: env['PUBLISHER_REMOTE_DIR'],
                serverDomain: env['PUBLISHER_SERVER_DOMAIN'],
            }),
        ],
        // the API it reaches is trusted, so nothing else on the network may use it
        server: { host: '127.0.0.1', port: 4100, strictPort: true, open: !process.env['CI'] },
    };
});
