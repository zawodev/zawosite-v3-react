import type { Locale } from 'next-intl';
import type { Bilingual } from '@/api/generated';

// anything without a Polish version is shown in English (ADR-0013)
export function inHubLanguage(value: Bilingual, locale: Locale): string {
    return (locale === 'pl' && value.pl) || value.en;
}
