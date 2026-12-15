// the Hub's own small cookies, read and written in the browser; the server reads them through next/headers

export const yearInSeconds = 365 * 24 * 60 * 60;

export function readCookie(name: string): string | undefined {
    return document.cookie
        .split('; ')
        .find((entry) => entry.startsWith(`${name}=`))
        ?.slice(name.length + 1);
}

// every value stays on the Hub's own pages, so the cookie is never sent from another site
export function writeCookie(name: string, value: string, maxAge: number) {
    document.cookie = `${name}=${value}; path=/; max-age=${maxAge}; samesite=lax`;
}
