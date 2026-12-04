'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { SwitchPair, switchItemClass } from './switch-pair';

// swaps only the prefix; next-intl remembers the choice in its locale cookie
export function LanguageSwitcher() {
    const t = useTranslations('LanguageSwitcher');
    const current = useLocale();
    const pathname = usePathname();

    return (
        <SwitchPair label={t('label')}>
            {routing.locales.map((locale) => (
                <Link
                    key={locale}
                    href={pathname}
                    locale={locale}
                    lang={locale}
                    aria-label={t(locale)}
                    aria-current={locale === current ? 'true' : undefined}
                    className={switchItemClass(locale === current)}
                >
                    {locale.toUpperCase()}
                </Link>
            ))}
        </SwitchPair>
    );
}
