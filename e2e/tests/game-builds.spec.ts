import { readFileSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test, type Page } from '@playwright/test';

const domain = process.env['PUBLIC_DOMAIN'] ?? 'localhost';
const play = `http://play.${domain}`;

// the dev stack serves e2e/fixtures/game-builds as its build directory; after editing a fixture file,
// regenerate its siblings with `brotli -q 11 -k -f <file> && gzip -9 -k -f -n <file>`
const fixturePath = 'fixture/3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32';
const fixtureUrl = `${play}/${fixturePath}/`;
const fixtureFile = (name: string) =>
    readFileSync(new URL(`../fixtures/game-builds/${fixturePath}/${name}`, import.meta.url));

const files = [
    { name: 'index.wasm', type: 'application/wasm' },
    { name: 'index.js', type: 'application/javascript' },
    // Godot's pack and Unity's data have no MIME type of their own
    { name: 'index.pck', type: 'application/octet-stream' },
    { name: 'index.data', type: 'application/octet-stream' },
];

test.describe('a Game Build file on play.', () => {
    for (const { name, type } of files) {
        for (const encoding of ['br', 'gzip']) {
            test(`${name} goes out as ${encoding} when the browser accepts it`, async ({
                request,
            }) => {
                const response = await request.get(fixtureUrl + name, {
                    headers: { 'Accept-Encoding': encoding },
                });

                expect(response.status()).toBe(200);
                expect(response.headers()['content-type']).toBe(type);
                expect(response.headers()['content-encoding']).toBe(encoding);
                expect(response.headers()['vary']).toMatch(/Accept-Encoding/i);
                // a stale sibling would decode to something other than the plain file
                expect(await response.body()).toEqual(fixtureFile(name));
            });
        }

        test(`${name} goes out uncompressed to a browser accepting neither`, async ({
            request,
        }) => {
            const response = await request.get(fixtureUrl + name, {
                headers: { 'Accept-Encoding': 'identity' },
            });

            expect(response.status()).toBe(200);
            expect(response.headers()['content-type']).toBe(type);
            expect(response.headers()['content-encoding']).toBeUndefined();
            expect(await response.body()).toEqual(fixtureFile(name));
        });
    }
});

test.describe('a Game Build on play.', () => {
    for (const name of ['', 'index.html', 'index.wasm']) {
        test(`is cached forever: /${name}`, async ({ request }) => {
            const response = await request.get(fixtureUrl + name);

            expect(response.status()).toBe(200);
            expect(response.headers()['cache-control']).toBe(
                'public, max-age=31536000, immutable, no-transform',
            );
        });
    }

    test('does not cache a missing file', async ({ request }) => {
        const response = await request.get(`${fixtureUrl}no-such-file.wasm`);

        expect(response.status()).toBe(404);
        expect(response.headers()['cache-control']).toBeUndefined();
    });

    test('answers 404 outside a build id', async ({ request }) => {
        const response = await request.get(`${play}/fixture/`);

        expect(response.status()).toBe(404);
    });
});

test.describe('embedding a Game Build', () => {
    // pages on both sides come from loopback, since Chromium's Local Network Access checks
    // refuse a frame on localhost inside a page without an address, such as one from page.route
    async function embedFixture(page: Page) {
        await page.evaluate((src) => {
            const frame = document.createElement('iframe');
            frame.src = src;
            document.body.append(frame);
        }, fixtureUrl);
        return page.frameLocator(`iframe[src="${fixtureUrl}"]`);
    }

    test('works on the Hub', async ({ page }) => {
        await page.goto('/en');

        const frame = await embedFixture(page);

        await expect(frame.getByText('Fixture Game Build loaded')).toBeVisible();
    });

    test.describe('on another origin', () => {
        let server: Server;
        let elsewhere: string;

        test.beforeAll(async () => {
            server = createServer((_, response) => {
                response.writeHead(200, { 'Content-Type': 'text/html' });
                response.end('<!doctype html><title>Elsewhere</title>');
            });
            await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
            elsewhere = `http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
        });

        test.afterAll(async () => {
            await new Promise((resolve) => server.close(resolve));
        });

        test('is refused', async ({ page }) => {
            await page.goto(elsewhere);
            const refused = page.waitForEvent('console', (message) =>
                message.text().includes('frame-ancestors'),
            );

            const frame = await embedFixture(page);

            await refused;
            await expect(frame.getByText(/Fixture Game Build/)).toHaveCount(0);
        });
    });
});
