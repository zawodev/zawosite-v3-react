import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
    locales: ['en', 'pl'],
    defaultLocale: 'en',
    localePrefix: 'always',
    localeCookie: {
        // next-intl's default is a session cookie, the choice should outlive the browser session
        maxAge: 365 * 24 * 60 * 60,
    },
});
