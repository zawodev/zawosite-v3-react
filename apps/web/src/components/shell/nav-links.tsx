'use client';

import { cn } from 'cn';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

const links = [
    { href: '/', key: 'home' },
    { href: '/games', key: 'games' },
] as const;

export function NavLinks() {
    const t = useTranslations('Nav');
    const pathname = usePathname();

    return (
        <nav aria-label={t('label')}>
            <ul className="flex items-center gap-1">
                {links.map(({ href, key }) => {
                    const current = href === '/' ? pathname === '/' : pathname.startsWith(href);
                    return (
                        <li key={key}>
                            <Link
                                href={href}
                                aria-current={current ? 'page' : undefined}
                                className={cn(
                                    'relative px-3 py-2 text-sm font-medium transition-colors hover:text-foreground',
                                    current ? 'text-foreground' : 'text-muted-foreground',
                                )}
                            >
                                {t(key)}
                                {current && (
                                    <span
                                        aria-hidden
                                        className="absolute inset-x-3 -bottom-px h-0.5 bg-club-red"
                                    />
                                )}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
