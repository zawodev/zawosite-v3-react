export const styles = [
    {
        key: 'afterglow',
        name: 'Afterglow',
        line: 'The current header, refined: calm glass surfaces, a violet-to-blue wordmark, Geist, soft radii.',
    },
    {
        key: 'arcade',
        name: 'Arcade',
        line: 'Loud neo-brutalist cabinet: ink borders, hard offset shadows, square corners, pixel display type.',
    },
    {
        key: 'folio',
        name: 'Folio',
        line: 'Quiet editorial index: serif display, hairline rules, list-first catalog, warm paper and ink.',
    },
] as const;

export type StyleKey = (typeof styles)[number]['key'];

export function resolveStyle(value: string | undefined): StyleKey {
    return styles.some((s) => s.key === value) ? (value as StyleKey) : 'afterglow';
}
