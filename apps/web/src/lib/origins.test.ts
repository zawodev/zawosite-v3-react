// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { gameBuildUrl, publicOrigins } from './origins';

describe('publicOrigins', () => {
    it('derives every host from the domain, in the scheme edge says the person used', () => {
        expect(publicOrigins('zawodev.net.pl', 'https')).toEqual({
            hub: 'https://zawodev.net.pl',
            play: 'https://play.zawodev.net.pl',
        });
    });

    it('falls back to plain http, as on the dev stack without a forwarded scheme', () => {
        expect(publicOrigins('localhost', null)).toEqual({
            hub: 'http://localhost',
            play: 'http://play.localhost',
        });
    });

    it('ignores a forwarded scheme it does not know', () => {
        expect(publicOrigins('localhost', 'javascript').play).toBe('http://play.localhost');
    });

    it('refuses to run without a domain', () => {
        expect(() => publicOrigins(undefined, 'https')).toThrow('PUBLIC_DOMAIN is not set');
    });

    it('puts a Game Build under its Game and build id on play.', () => {
        expect(
            gameBuildUrl(
                'https://play.zawodev.net.pl',
                'wtz',
                '3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32',
            ),
        ).toBe('https://play.zawodev.net.pl/wtz/3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32/');
    });
});
