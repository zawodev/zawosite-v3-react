import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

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
