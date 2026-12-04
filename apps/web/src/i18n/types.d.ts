import type en from '../../messages/en.json';
import type { routing } from './routing.ts';

// English is the source catalog, so message keys are typed from it
declare module 'next-intl' {
    interface AppConfig {
        Locale: (typeof routing.locales)[number];
        Messages: typeof en;
    }
}
