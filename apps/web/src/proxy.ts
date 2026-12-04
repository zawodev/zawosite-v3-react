import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing.ts';

export default createMiddleware(routing);

export const config = {
    // everything except the API, Next.js internals and files with an extension
    matcher: '/((?!api|_next|_vercel|.*\\..*).*)',
};
