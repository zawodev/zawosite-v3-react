import { expect, test } from '@playwright/test';

const domain = process.env['PUBLIC_DOMAIN'] ?? 'localhost';

test('www. redirects to the apex, keeping the path', async ({ request }) => {
    const response = await request.get(`http://www.${domain}/en/games?tag=1`, {
        maxRedirects: 0,
    });

    expect(response.status()).toBe(301);
    expect(response.headers()['location']).toBe(`http://${domain}/en/games?tag=1`);
});

test.describe('servers.', () => {
    // the stack runs a fixture Game Server as the container `fixture-server`
    test('opens a WebSocket to the Game Server named in the path', async ({ page }) => {
        await page.goto('/en');

        const echoed = await page.evaluate(
            (url) =>
                new Promise<string>((resolve, reject) => {
                    const socket = new WebSocket(url);
                    socket.addEventListener('open', () => socket.send('ping'));
                    socket.addEventListener('message', (event) => resolve(String(event.data)));
                    socket.addEventListener('error', () => reject(new Error('WebSocket failed')));
                }),
            `ws://servers.${domain}/fixture/lobby`,
        );

        expect(echoed).toBe('fixture-server /lobby ping');
    });

    test('answers 502 for a Game without a running Game Server', async ({ request }) => {
        const response = await request.get(`http://servers.${domain}/no-such-game/`);

        expect(response.status()).toBe(502);
    });
});
