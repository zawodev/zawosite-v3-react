import { expect, test } from '@playwright/test';

const domain = process.env['PUBLIC_DOMAIN'] ?? 'localhost';

// the dev seed's Fixture Game, whose current Game Build is the fixture under e2e/fixtures/game-builds
const fixtureBuild = `http://play.${domain}/fixture/3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32/`;

test('a Game page plays its Game Build from play. once asked, and by itself on the next visit', async ({
    page,
}) => {
    const response = await page.goto('/en/games/fixture');

    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fixture');
    await expect(page.locator('iframe')).toHaveCount(0);

    await page.getByRole('button', { name: 'Play Fixture' }).click();

    await expect(page.locator('iframe')).toHaveAttribute('src', fixtureBuild);
    await expect(page.frameLocator('iframe').getByText('Fixture Game Build loaded')).toBeVisible();

    await page.reload();

    await expect(page.getByRole('button', { name: 'Play Fixture' })).toHaveCount(0);
    await expect(page.frameLocator('iframe').getByText('Fixture Game Build loaded')).toBeVisible();
});

test('a Game page names both languages for search engines and link previews', async ({ page }) => {
    await page.goto('/pl/games/star-courier');

    await expect(page).toHaveTitle('Gwiezdny Kurier');
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute('content', 'pl_PL');
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
        'href',
        `http://${domain}/en/games/star-courier`,
    );
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
        'href',
        `http://${domain}/games/star-courier`,
    );
});

test('an unknown Game is a 404 in the Hub Language', async ({ page }) => {
    const response = await page.goto('/pl/games/no-such-game');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nie ma takiej strony');
});

test('a tile on /games opens its Game page', async ({ page }) => {
    await page.goto('/en/games');

    await page.getByRole('link', { name: /Star Courier/ }).click();

    await expect(page).toHaveURL('/en/games/star-courier');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Star Courier');
});
