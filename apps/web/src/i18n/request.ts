import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
    const requested = await requestLocale;
    const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

    return {
        locale,
        // dates render on the server and the client alike, so neither one's own zone may decide them; the owner
        // publishes from Poland, so that is the day a Game Build came out
        timeZone: 'Europe/Warsaw',
        messages: (await import(`../../messages/${locale}.json`)).default,
    };
});
