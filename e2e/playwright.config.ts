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
});
