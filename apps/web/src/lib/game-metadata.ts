import type { Metadata } from 'next';
import type { Locale } from 'next-intl';
import type { GameDetail } from '@/api/generated';
import { plainText } from '@/components/markdown';
import { routing } from '@/i18n/routing';
import { inHubLanguage } from './bilingual';

const ogLocales: Record<Locale, string> = { en: 'en_US', pl: 'pl_PL' };

// link previews cut descriptions off anyway, so this stays a sentence or two
const descriptionLength = 200;

// what a Game page tells search engines and link previews, such as Discord's (spec MVP, ADR-0013)
export function gameMetadata(game: GameDetail, locale: Locale, hubOrigin: string): Metadata {
    const title = inHubLanguage(game.title, locale);
    const description = shorten(plainText(inHubLanguage(game.description, locale)));
    const path = (prefix: string) => `${prefix}/games/${game.slug}`;

    return {
        // resolves the thumbnail's path into the absolute URL og:image needs
        metadataBase: new URL(hubOrigin),
        title,
        description,
        alternates: {
            canonical: path(`/${locale}`),
            languages: {
                ...Object.fromEntries(routing.locales.map((other) => [other, path(`/${other}`)])),
                // the unprefixed path redirects to the Visitor's language
                'x-default': path(''),
            },
        },
        openGraph: {
            type: 'website',
            siteName: 'zawosite',
            title,
            description,
            url: path(`/${locale}`),
            locale: ogLocales[locale],
            alternateLocale: routing.locales
                .filter((other) => other !== locale)
                .map((other) => ogLocales[other]),
            ...(game.thumbnail && { images: [game.thumbnail] }),
        },
    };
}

function shorten(text: string): string {
    if (text.length <= descriptionLength) return text;
    const cut = text.slice(0, descriptionLength - 1);
    const lastSpace = cut.lastIndexOf(' ');
    return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}
