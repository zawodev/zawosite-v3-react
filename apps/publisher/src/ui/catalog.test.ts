import { describe, expect, it } from 'vitest';
import { detailsForm, detailsPayload, featuredOrder, move, emptyDetails } from './catalog.ts';

describe('detailsForm and detailsPayload', () => {
    it('fill the form from a Game and give back what the API takes', () => {
        const form = detailsForm({
            title: { en: 'Night Shift', pl: null },
            description: { en: 'Keep a hotel running.', pl: 'Prowadź hotel.' },
            inDevelopment: false,
            aspectRatio: { width: 4, height: 3 },
            tags: [{ id: 7, name: { en: 'Arcade', pl: null } }],
            controls: ['arrows'],
            languages: [],
        });

        expect(form.titlePl).toBe('');
        expect(detailsPayload({ ...form, titlePl: '  ' })).toEqual({
            title: { en: 'Night Shift', pl: null },
            description: { en: 'Keep a hotel running.', pl: 'Prowadź hotel.' },
            inDevelopment: false,
            aspectRatio: { width: 4, height: 3 },
            tagIds: [7],
            controls: ['arrows'],
            languages: [],
        });
    });

    it('start a new Game In Development at 16:9', () => {
        expect(detailsPayload(emptyDetails)).toMatchObject({
            inDevelopment: true,
            aspectRatio: { width: 16, height: 9 },
        });
    });
});

describe('featuredOrder', () => {
    it('lists the featured Games by position and leaves the rest out', () => {
        const games = [
            { slug: 'b', featuredPosition: 2 },
            { slug: 'x', featuredPosition: null },
            { slug: 'a', featuredPosition: 1 },
        ];

        expect(featuredOrder(games)).toEqual(['a', 'b']);
    });
});

describe('move', () => {
    it('swaps an item with its neighbour and stops at either end', () => {
        expect(move(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
        expect(move(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
        expect(move(['a', 'b', 'c'], 0, -1)).toEqual(['a', 'b', 'c']);
        expect(move(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'b', 'c']);
    });
});
