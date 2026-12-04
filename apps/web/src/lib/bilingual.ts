import type { Bilingual } from '@/api/generated';

// anything without a Polish version is shown in English (ADR-0013)
export function inHubLanguage(value: Bilingual, locale: string): string {
    return (locale === 'pl' ? value.pl : null) ?? value.en;
}
