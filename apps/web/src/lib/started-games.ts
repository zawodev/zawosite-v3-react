// the Games this browser has started, so their page starts them again by itself; a cookie rather than local
// storage, because the server renders the running frame straight away instead of flashing the play button
export const startedGamesCookie = 'started-games';

// slugs are at most 64 characters, so this many keeps the cookie well under the 4 KB browsers allow
const remembered = 40;

export function parseStartedGames(value: string | undefined): string[] {
    return value ? value.split('.').filter(Boolean) : [];
}

export function hasStartedGame(value: string | undefined, slug: string): boolean {
    return parseStartedGames(value).includes(slug);
}

// the most recently started Game goes last, and the oldest ones are forgotten first
export function withStartedGame(started: string[], slug: string): string {
    return [...started.filter((other) => other !== slug), slug].slice(-remembered).join('.');
}
