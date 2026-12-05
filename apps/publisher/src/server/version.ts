// the next version after the current Game Build's, by bumping its last number; versions come newest first
export function suggestVersion(versions: string[]): string | null {
    const current = versions[0];
    if (current === undefined) return '1.0.0';

    const match = /^(.*?)(\d+)$/.exec(current);
    if (!match || !/^v?(\d+\.)+$/.test(match[1]!)) return null;

    const taken = new Set(versions);
    let next = Number(match[2]);
    let version: string;
    do {
        next += 1;
        version = `${match[1]}${next}`;
    } while (taken.has(version));
    return version;
}
