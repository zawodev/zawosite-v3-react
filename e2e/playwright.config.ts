import { defineConfig, devices } from '@playwright/test';

// runs against a stack that is already up (`pnpm dev`), through edge
const domain = process.env['PUBLIC_DOMAIN'] ?? 'localhost';

export default defineConfig({
    testDir: './tests',
    forbidOnly: !!process.env['CI'],
    reporter: process.env['CI'] ? 'github' : 'list',
    use: {
        baseURL: `http://${domain}`,
        trace: 'retain-on-failure',
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    // the publisher runs on the host next to the stack, as on the owner's machine
    webServer: {
        command: 'pnpm --filter publisher start',
        url: 'http://127.0.0.1:4100/publisher/options',
        reuseExistingServer: true,
        env: { BROWSER: 'none' },
    },
});
