// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { hasStartedGame, parseStartedGames, withStartedGame } from './started-games';

describe('the started Games cookie', () => {
    it('reads a missing or empty cookie as no Games', () => {
        expect(parseStartedGames(undefined)).toEqual([]);
        expect(parseStartedGames('')).toEqual([]);
    });

    it('remembers a Game once, most recent last', () => {
        const value = withStartedGame(['a', 'b'], 'a');

        expect(parseStartedGames(value)).toEqual(['b', 'a']);
        expect(hasStartedGame(value, 'a')).toBe(true);
        expect(hasStartedGame(value, 'c')).toBe(false);
    });

    it('forgets the oldest Games past forty, so the cookie stays small', () => {
        const many = Array.from({ length: 40 }, (_, index) => `game-${index}`);

        const value = withStartedGame(many, 'newest');

        expect(parseStartedGames(value)).toHaveLength(40);
        expect(hasStartedGame(value, 'game-0')).toBe(false);
        expect(hasStartedGame(value, 'newest')).toBe(true);
    });
});
