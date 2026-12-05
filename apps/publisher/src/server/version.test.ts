import { describe, expect, it } from 'vitest';
import { suggestVersion } from './version.ts';

describe('suggestVersion', () => {
    it('starts a new Game at 1.0.0', () => {
        expect(suggestVersion([])).toBe('1.0.0');
    });

    it('bumps the last number of the current version', () => {
        expect(suggestVersion(['1.4.2', '1.4.1'])).toBe('1.4.3');
        expect(suggestVersion(['0.9'])).toBe('0.10');
    });

    it('keeps a leading v', () => {
        expect(suggestVersion(['v2.0.0'])).toBe('v2.0.1');
    });

    it('skips a version an earlier Game Build already took', () => {
        // the current Game Build is listed first; 2.0.1 was published before it
        expect(suggestVersion(['2.0.0', '2.0.1'])).toBe('2.0.2');
    });

    it('suggests nothing for a version it cannot read', () => {
        expect(suggestVersion(['beta'])).toBeNull();
    });
});
