// round 2: Afterglow won; the variants now differ only in palette and accent treatment
export const styles = [
    {
        key: 'chartreuse',
        name: 'Chartreuse',
        line: 'Green-yellow: a crisp lime accent on olive-tinted graphite, citron highlights.',
    },
    {
        key: 'moss',
        name: 'Moss',
        line: 'Green-yellow, muted: sage and olive-gold on warm earth tones, softer contrast.',
    },
    {
        key: 'ember',
        name: 'Ember',
        line: 'Warm amber to tangerine on charcoal and cream, like a lamp-lit room.',
    },
    {
        key: 'lagoon',
        name: 'Lagoon',
        line: 'Mint and teal on deep blue-green slate, cool and quiet.',
    },
] as const;

export type StyleKey = (typeof styles)[number]['key'];

export function resolveStyle(value: string | undefined): StyleKey {
    return styles.some((s) => s.key === value) ? (value as StyleKey) : 'chartreuse';
}
