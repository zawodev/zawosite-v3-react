// round 3: the Ember palette won; the variants now differ only in shape language and styling details
export const styles = [
    {
        key: 'ledger',
        name: 'Ledger',
        line: 'A printed fixture list: square corners, crisp 1px rules, the bento as one ruled grid, flat ink.',
    },
    {
        key: 'pennant',
        name: 'Pennant',
        line: 'Club-sticker shapes: square cards, pill buttons, chamfered tiles, pennant tags and a scarf stripe.',
    },
    {
        key: 'terrace',
        name: 'Terrace',
        line: 'Match-poster type: condensed display headlines, scoreboard numerals, flat colour blocks.',
    },
] as const;

export type StyleKey = (typeof styles)[number]['key'];

export function resolveStyle(value: string | undefined): StyleKey {
    return styles.some((s) => s.key === value) ? (value as StyleKey) : 'ledger';
}
