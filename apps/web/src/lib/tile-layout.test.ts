import { describe, expect, it } from 'vitest';
import { catalogTile, homeLargeTile, homeSmallTile, ogImage } from './tile-layout';

describe('tile shapes', () => {
    it('makes Home large tile span two rows of small ones on wide screens', () => {
        // 1440 px: a 1232 px row of 2fr 1fr 1fr with two 12 px gaps, small tiles 302 px wide at 16:9
        expect(homeLargeTile(1440)).toEqual({ width: 604, height: 351.75 });
        expect(homeSmallTile(1440)).toEqual({ width: 302, height: 169.875 });
    });

    it('keeps Home tiles at 16:9 where the grid collapses to one column', () => {
        expect(homeLargeTile(800)).toEqual({ width: 752, height: 423 });
    });

    it('sizes the /games tile by its column count', () => {
        // 1236 px: a 1188 px row of three columns
        expect(catalogTile(1236)).toEqual({ width: 388, height: 218.25 });
        expect(catalogTile(800)).toEqual({ width: 370, height: 208.125 });
    });

    it('describes the og:image shape link previews use', () => {
        expect(ogImage).toEqual({ width: 1200, height: 630 });
    });
});
