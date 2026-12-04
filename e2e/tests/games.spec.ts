import { expect, test } from '@playwright/test';

// the dev stack's seed (apps/api/prisma/seed.ts), newest publish first
const seeded = {
    en: ['Star Courier', 'Tiny Tactics', 'Paper Planes', 'Moss & Mortar', 'Night Shift'],
    // Paper Planes and Moss & Mortar have no Polish title, so they keep the English one
    pl: ['Gwiezdny Kurier', 'Małe Taktyki', 'Paper Planes', 'Moss & Mortar', 'Nocna Zmiana'],
};

for (const locale of ['en', 'pl'] as const) {
    test(`/${locale}/games lists the seeded Games, newest publish first`, async ({ page }) => {
        const response = await page.goto(`/${locale}/games`);

        expect(response?.status()).toBe(200);
        const tiles = page.getByRole('main').getByRole('listitem').getByRole('link');
        await expect(tiles.getByRole('heading')).toHaveText(seeded[locale]);
        await expect(tiles.first()).toHaveAttribute('href', `/${locale}/games/star-courier`);
    });
}
