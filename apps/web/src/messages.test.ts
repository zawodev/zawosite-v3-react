// @vitest-environment node
import { describe, expect, it } from 'vitest';
import en from '../messages/en.json';
import pl from '../messages/pl.json';

function keyPaths(messages: object, prefix = ''): string[] {
    return Object.entries(messages).flatMap(([key, value]) => {
        const path = prefix ? `${prefix}.${key}` : key;
        return typeof value === 'object' && value !== null ? keyPaths(value, path) : [path];
    });
}

describe('message catalogs', () => {
    it('have the same keys in English and Polish', () => {
        expect(keyPaths(pl).toSorted()).toEqual(keyPaths(en).toSorted());
    });
});
