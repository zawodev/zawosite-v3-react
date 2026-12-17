import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
    // the API and static files never need a language, so they skip the redirect to a prefix
    matcher: '/((?!api(?:/|$)|_next|_vercel|.*\\..*).*)',
};
