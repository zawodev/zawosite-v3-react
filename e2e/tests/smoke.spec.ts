import { expect, test } from '@playwright/test';

test.describe('a visitor whose browser prefers Polish', () => {
    test.use({ locale: 'pl-PL' });

    test('lands on the Polish Hub', async ({ page }) => {
        await page.goto('/');

        await expect(page).toHaveURL('/pl');
        await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
        await expect(page.getByText('Hub jest w przebudowie. Gry już wkrótce.')).toBeVisible();
    });
});

test.describe('a visitor whose browser prefers another language', () => {
    test.use({ locale: 'de-DE' });

    test('lands on the English Hub', async ({ page }) => {
        await page.goto('/');

        await expect(page).toHaveURL('/en');
        await expect(page.locator('html')).toHaveAttribute('lang', 'en');
        await expect(
            page.getByText('The Hub is being rebuilt. Games are coming soon.'),
        ).toBeVisible();
    });
});

test('the API answers its health check through edge', async ({ request }) => {
    const response = await request.get('/api/health');

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
});
