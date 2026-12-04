# The Hub is bilingual from the first release, with the Hub Language in every URL

The Hub is shown in English or Polish. Every page lives under a language prefix, `/en/…` or `/pl/…`, and [next-intl](https://next-intl.dev) does the work: routing, message catalogs, plurals, and date and number formatting. It is in the MVP because adding it later means moving every page under a new URL segment, pulling every string out of every component, rewriting text-based tests and redirecting every old link.

## Routing

- Path segments are English in both languages: `/pl/games/wtz` and `/en/games/wtz`. Only the prefix changes, and the language switcher swaps only the prefix.
- `/` and any unprefixed path redirect (307) to a prefixed one. The language comes from the cookie of the last choice, then the browser's `Accept-Language`, then English. The prefixed pages never redirect on their own, so search engines can index both.
- The choice is remembered in a cookie that lasts one year. next-intl's default is a session cookie, so `maxAge` must be set. The language is not stored on the User: the Hub sends nothing outside the page, such as email, that would need it.
- Every page carries `<html lang>`, `hreflang` alternates with `x-default`, `og:locale`, and both versions in the sitemap.
- The prefix applies to the web tier only. `/api`, `play.` and `servers.` have none.

## Strings

- UI copy lives in `messages/en.json` and `messages/pl.json`. Whoever adds a string writes both in the same PR. English is the source: the types for message keys come from `en.json`.
- A Vitest test fails when the two catalogs have different keys.
- Plurals use ICU syntax, because Polish has three forms (1 gra, 2 gry, 5 gier).
- Dates and numbers are formatted for the Hub Language through `Intl`. Comments show relative times ("2 godz. temu").
- Form validation messages come from the catalogs.
- Longer prose, such as the about page, is one Markdown file per language rather than paragraphs inside the JSON catalogs.
- The Admin panel follows the same rules as the rest of the Hub.

## Content from the database

Every piece of owner-written content can have both languages, but only English is required. Anything without a Polish version is shown in English on the Polish page. This applies to Game titles, Game descriptions and Tag names. A Game's slug is set once, at first publish, and never changes, even when a Polish title is added later.

Some content is not translated:

- Controls are drawn as icons, such as a mouse with its left button marked, so they have no text to translate.
- Comments stay in the language their author wrote them in and appear in both versions of the page.
- Role names are single labels set by the Admin.

The API returns every bilingual field with both languages, as `{ "en": "…", "pl": "…" }`, and the web tier picks one and applies the fallback. API errors carry a stable `code`, such as `GAME_NOT_FOUND`, which the web tier translates through the catalogs. They never carry a finished English sentence.

## Game Language

A Game's own interface has its own languages, separate from the Hub Language. They are recorded as Game Languages, which are set in the publisher and shown as small markers such as "EN" or "PL / EN". A Game without text has none. The Hub does not pass the Hub Language to Games yet. A Game that can switch languages could later read it, for example as `?lang=`.

## Considered Options

- **The language in a cookie only, with no prefix:** one URL would serve two languages, so search engines would index one of them and Cloudflare could cache the wrong one.
- **English without a prefix, `/pl/…` for Polish:** this makes English special in routing and in every link, and English and Polish URLs are no longer symmetric.
- **Translated path segments (`/pl/gry/wtz`):** every route gets two names that the switcher must map, and every new page needs a route translation. Two languages gain nothing noticeable in search from it.
- **The API returning one language per request:** the publisher and the Admin panel need both languages anyway, and the fallback would sit in two places.
- **Game Language as a Tag:** a Tag says what kind of Game it is. A language is a different axis with a fixed list, and a Game without text should not need to omit a Tag.
- **Paraglide:** it does not run with Turbopack, Next.js 16's default bundler.
- **Lingui:** it needs an experimental SWC plugin.
- **Next.js's built-in i18n guide:** it has no plurals, so the Hub would have to write them itself.
- **next-i18next:** it supports the App Router but needs more configuration for the same result.

## Consequences

- next-intl is effectively maintained by one person. It is MIT-licensed and the de facto standard for Next.js, and the catalogs are plain ICU JSON, which other libraries read too.
- Request-time locale detection lives in Next.js 16's `proxy.ts`, formerly `middleware.ts`.
- Component tests render inside `NextIntlClientProvider`.
- Cloudflare does not cache 307 responses by default, so a cached redirect cannot send a visitor to the wrong language.
