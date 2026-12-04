'use client';

import { cn } from 'cn';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

const links = [
    { href: '/', key: 'home' },
    { href: '/games', key: 'games' },
] as const;

export function NavLinks({ className }: { className?: string }) {
    const t = useTranslations('Nav');
    const pathname = usePathname();

    return (
        <nav aria-label={t('label')} className={className}>
            <ul className="flex items-center gap-1">
                {links.map(({ href, key }) => {
                    const current = href === '/' ? pathname === '/' : pathname.startsWith(href);
                    return (
                        <li key={key}>
                            <Link
                                href={href}
                                aria-current={current ? 'page' : undefined}
                                className={cn(
                                    'relative inline-block px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:text-foreground',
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
