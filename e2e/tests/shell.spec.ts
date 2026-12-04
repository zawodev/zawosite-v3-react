import { expect, test, type Page } from '@playwright/test';

const domain = process.env['PUBLIC_DOMAIN'] ?? 'localhost';

// lightness of the page background, 0 (black) to 100 (white)
async function backgroundLightness(page: Page) {
    return page.evaluate(() => {
        const canvas = document.createElement('canvas').getContext('2d')!;
        canvas.fillStyle = getComputedStyle(document.body).backgroundColor;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = canvas.getImageData(0, 0, 1, 1).data;
        return ((Math.max(r!, g!, b!) + Math.min(r!, g!, b!)) / 2 / 255) * 100;
    });
}

test.describe('a page that does not exist', () => {
    test('answers 404 in English', async ({ page }) => {
        const response = await page.goto('/en/no-such-page');

        expect(response?.status()).toBe(404);
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    });

    test('answers 404 in Polish', async ({ page }) => {
        const response = await page.goto('/pl/no-such-page');

        expect(response?.status()).toBe(404);
        await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nie ma takiej strony');
    });
});

test.describe('a remembered dark theme', () => {
    // without JavaScript only the server's HTML counts, so a dark page here cannot have flashed light
    test.use({ javaScriptEnabled: false, colorScheme: 'light' });

    test('is rendered by the server', async ({ page, context }) => {
        await context.addCookies([{ name: 'theme', value: 'dark', domain, path: '/' }]);
        await page.goto('/en');

        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
        expect(await backgroundLightness(page)).toBeLessThan(20);
    });
});

test.describe('without a remembered theme', () => {
    test.use({ javaScriptEnabled: false });

    test.describe('on a dark system', () => {
        test.use({ colorScheme: 'dark' });

        test('the Hub is dark', async ({ page }) => {
            await page.goto('/en');

            await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/);
            expect(await backgroundLightness(page)).toBeLessThan(20);
        });
    });

    test.describe('on a light system', () => {
        test.use({ colorScheme: 'light' });

        test('the Hub is light', async ({ page }) => {
            await page.goto('/en');

            expect(await backgroundLightness(page)).toBeGreaterThan(80);
        });
    });
});

test('the showcase renders, unlinked and kept out of search engines', async ({ page }) => {
    const response = await page.goto('/en/showcase');

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Showcase');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
