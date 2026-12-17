export const themes = ['light', 'dark'] as const;
export type Theme = (typeof themes)[number];

export const themeCookie = 'theme';
export const themeCookieMaxAge = 365 * 24 * 60 * 60;

export function parseTheme(value: string | undefined): Theme | undefined {
    return themes.find((theme) => theme === value);
}
