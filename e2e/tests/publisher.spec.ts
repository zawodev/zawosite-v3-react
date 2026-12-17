import { fileURLToPath } from 'node:url';
import { expect, test } from '@playwright/test';

const domain = process.env['PUBLIC_DOMAIN'] ?? 'localhost';
const publisher = 'http://127.0.0.1:4100';
const thumbnail = fileURLToPath(new URL('../fixtures/thumbnail.png', import.meta.url));
const fixtureBuild = fileURLToPath(
    new URL(
        '../fixtures/game-builds/fixture/3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32',
        import.meta.url,
    ),
);

// one slug for every run: a fresh stack gets a new Game, a reused one a new Game Build of it
const slug = 'e2e-published';

// the catalog test edits the Game the first one publishes
test.describe.configure({ mode: 'serial' });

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
    await page.getByLabel('Miniatura').setInputFiles(thumbnail);
    await expect(page.getByText('Podgląd linku (og:image)')).toBeVisible();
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

    // the cropped thumbnail, as a WebP under a path named by its content, cached for good
    const tile = page.getByRole('link').filter({ hasText: 'E2E Published' });
    const src = await tile.locator('img').getAttribute('src');
    expect(src).toMatch(/^\/thumbnails\/e2e-published\/[0-9a-f]{64}\.webp$/);
    const picture = await request.get(`http://${domain}${src}`);
    expect(picture.headers()['content-type']).toBe('image/webp');
    expect(picture.headers()['cache-control']).toContain('immutable');
    expect((await picture.body()).subarray(8, 12).toString()).toBe('WEBP');
});

test('the catalog changes the details of a Game without a new Game Build', async ({ page }) => {
    // unique per run, so the save always changes something
    const titlePl = `E2E Opublikowana ${Date.now()}`;

    await page.goto(publisher);
    await page.getByRole('tab', { name: 'Katalog' }).click();
    await page.getByRole('button', { name: /e2e-published/ }).click();
    await page.getByLabel('Tytuł (PL, opcjonalnie)').fill(titlePl);
    await page.getByRole('button', { name: 'Zapisz zmiany' }).click();
    await expect(page.getByRole('status')).toHaveText('Zapisane.');

    await page.goto(`http://${domain}/pl/games`);
    await expect(page.getByRole('heading', { name: titlePl })).toBeVisible();
});
