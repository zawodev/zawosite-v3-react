import { Link } from '@/i18n/navigation';
import type { Theme } from '@/lib/theme';
import { LanguageSwitcher } from '../language-switcher';
import { Stripe, type StripeVariant } from '../stripe';
import { ThemeSwitcher } from '../theme-switcher';
import { Wordmark } from '../wordmark';
import { NavLinks } from './nav-links';

export function Header({ theme, stripe }: { theme?: Theme; stripe?: StripeVariant }) {
    return (
        <header className="sticky top-0 z-40 border-b border-border bg-background">
            <Stripe variant={stripe} />
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
                <div className="flex items-center gap-6">
                    <Link href="/" className="text-xl">
                        <Wordmark />
                    </Link>
                    <NavLinks />
                </div>
                <div className="flex items-center gap-2">
                    <LanguageSwitcher />
                    <ThemeSwitcher theme={theme} />
                </div>
            </div>
        </header>
    );
}
