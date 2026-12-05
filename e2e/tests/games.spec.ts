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
        // the publisher's test adds a Game of its own, so only the seeded ones are compared
        const titles = await tiles.getByRole('heading').allTextContents();
        expect(titles.filter((title) => seeded[locale].includes(title))).toEqual(seeded[locale]);
        await expect(tiles.filter({ hasText: seeded[locale][0] })).toHaveAttribute(
            'href',
            `/${locale}/games/star-courier`,
        );
    });
}
