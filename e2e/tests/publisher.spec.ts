import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const domain = process.env['PUBLIC_DOMAIN'] ?? 'localhost';
const publisher = 'http://127.0.0.1:4100';
const fixtureBuild = fileURLToPath(
    new URL(
        '../fixtures/game-builds/fixture/3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32',
        import.meta.url,
    ),
);

// one slug for every run: a fresh stack gets a new Game, a reused one a new Game Build of it
const slug = 'e2e-published';

test('the publisher publishes a build folder that /games then lists and play. serves', async ({
    page,
    request,
}) => {
    await page.goto(publisher);
    await page.getByLabel('Ścieżka do folderu eksportu').fill(fixtureBuild);
    await page.getByRole('button', { name: 'Wczytaj' }).click();
    await expect(page.getByText('Silnik: godot')).toBeVisible();

    await page.getByLabel('Slug').fill(slug);
    const status = page.getByTestId('game-status');
    await expect(status).toHaveAttribute('aria-busy', 'false');
    if ((await status.textContent())?.startsWith('Nowa Gra')) {
        await page.getByLabel('Tytuł (EN)').fill('E2E Published');
        await page.getByLabel('Opis (EN, Markdown)').fill('Published by the e2e suite.');
        await page.getByLabel('Szukaj lub dodaj Tag').fill('Arc');
        await page.getByRole('button', { name: '+ Zręcznościowa / Arcade' }).click();
        await page.getByLabel('Mysz').check();
        await page.getByLabel('angielski (en)').check();
        await page.getByLabel('9:16 pionowo').check();
    }
    await expect(page.getByLabel('Wersja', { exact: true })).not.toHaveValue('');
    await page.getByRole('button', { name: 'Publikuj' }).click();

    const published = page.getByRole('status');
    await expect(published).toContainText('Opublikowane', { timeout: 30_000 });
    const playUrl = await published
        .getByRole('link', { name: 'Game Build na play.' })
        .getAttribute('href');

    const played = await request.get(playUrl!.replace('play.localhost', `play.${domain}`));
    expect(played.status()).toBe(200);
    await page.goto(`http://${domain}/en/games`);
    await expect(page.getByRole('heading', { name: 'E2E Published' })).toBeVisible();
});
