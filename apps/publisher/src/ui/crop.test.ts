import { describe, expect, it } from 'vitest';
import { initialCrop, moveCrop, visibleArea, zoomCrop } from './crop.ts';

describe('initialCrop', () => {
    it('takes the largest 16:9 frame, centred', () => {
        expect(initialCrop({ width: 4000, height: 3000 })).toEqual({
            x: 0,
            y: 375,
            width: 4000,
            height: 2250,
        });
        expect(initialCrop({ width: 3200, height: 900 })).toEqual({
            x: 800,
            y: 0,
            width: 1600,
            height: 900,
        });
    });
});

describe('moveCrop', () => {
    it('moves the frame and stops it at the picture edges', () => {
        const image = { width: 4000, height: 3000 };
        const crop = initialCrop(image);

        expect(moveCrop(crop, { x: 100, y: 100 }, image)).toEqual({ ...crop, y: 475 });
        expect(moveCrop(crop, { x: 0, y: 5000 }, image)).toEqual({ ...crop, y: 750 });
    });
});

describe('zoomCrop', () => {
    const image = { width: 4000, height: 3000 };

    it('shrinks the frame around its centre', () => {
        expect(zoomCrop(initialCrop(image), 2, image)).toEqual({
            x: 1000,
            y: 937.5,
            width: 2000,
            height: 1125,
        });
    });

    it('never grows the frame past the largest that fits', () => {
        expect(zoomCrop(initialCrop(image), 0.5, image)).toEqual(initialCrop(image));
    });
});

describe('visibleArea', () => {
    it('cuts the sides for a shape narrower than 16:9', () => {
        // Home's large tile at 1440 px
        const area = visibleArea({ width: 604, height: 351.75 });

        expect(area.top).toBe(0);
        expect(area.bottom).toBe(1);
        expect(area.left).toBeCloseTo(0.0171, 4);
        expect(area.right).toBeCloseTo(0.9829, 4);
    });

    it('cuts the top and bottom for a shape wider than 16:9', () => {
        const area = visibleArea({ width: 1200, height: 630 });

        expect(area.left).toBe(0);
        expect(area.right).toBe(1);
        expect(area.top).toBeCloseTo(0.0333, 4);
        expect(area.bottom).toBeCloseTo(0.9667, 4);
    });

    it('keeps all of a 16:9 crop for a 16:9 shape', () => {
        expect(visibleArea({ width: 1600, height: 900 })).toEqual({
            left: 0,
            right: 1,
            top: 0,
            bottom: 1,
        });
    });
});
