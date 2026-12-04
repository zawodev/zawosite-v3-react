// @vitest-environment node
import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import proxy from './proxy.ts';

function visit(path: string, headers: Record<string, string> = {}) {
    return proxy(new NextRequest(new URL(path, 'http://localhost'), { headers }));
}

describe('proxy', () => {
    it('sends a Polish browser from / to /pl', async () => {
        const response = await visit('/', { 'accept-language': 'pl-PL,pl;q=0.9,en;q=0.8' });

        expect(response.status).toBe(307);
        expect(response.headers.get('location')).toBe('http://localhost/pl');
    });

    it('sends any other browser language to /en', async () => {
        const response = await visit('/', { 'accept-language': 'de-DE,de;q=0.9' });

        expect(response.status).toBe(307);
        expect(response.headers.get('location')).toBe('http://localhost/en');
    });

    it('prefers the remembered language over the browser language', async () => {
        const response = await visit('/', { 'accept-language': 'en-US', cookie: 'NEXT_LOCALE=pl' });

        expect(response.headers.get('location')).toBe('http://localhost/pl');
    });

    it('adds the language prefix to an unprefixed path', async () => {
        const response = await visit('/games', { 'accept-language': 'en-US' });

        expect(response.status).toBe(307);
        expect(response.headers.get('location')).toBe('http://localhost/en/games');
    });

    it('serves a prefixed page without redirecting and remembers its language for a year', async () => {
        const response = await visit('/pl', { 'accept-language': 'en-US' });

        expect(response.headers.get('location')).toBeNull();
        const cookie = response.cookies.get('NEXT_LOCALE');
        expect(cookie?.value).toBe('pl');
        expect(cookie?.maxAge).toBe(365 * 24 * 60 * 60);
    });
});
