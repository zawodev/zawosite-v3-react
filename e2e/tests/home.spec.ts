import { expect, test } from '@playwright/test';

test('Home leads from the Featured Game to its Game page', async ({ page }) => {
    await page.goto('/en');

    const featured = page.getByRole('region', { name: 'Featured Games' });
    const tiles = featured.getByRole('listitem').getByRole('link');
    // the dev seed features Star Courier first; the other tiles depend on what else was published
    await expect(tiles).toHaveCount(5);
    await expect(tiles.first()).toHaveAttribute('href', '/en/games/star-courier');

    await tiles.first().click();

    await expect(page).toHaveURL('/en/games/star-courier');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Star Courier');
});

test('Home links to the catalog of all Games', async ({ page }) => {
    await page.goto('/pl');

    await page.getByRole('link', { name: /Wszystkie Gry/ }).click();

    await expect(page).toHaveURL('/pl/games');
});
