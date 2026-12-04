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
            {/* below sm the nav drops to its own row, so the logo and both switchers keep one line */}
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 px-6 pt-3 sm:h-16 sm:flex-nowrap sm:pt-0">
                <Link href="/" className="order-1 text-xl">
                    <Wordmark />
                </Link>
                <NavLinks className="order-3 -mx-3 w-full sm:order-2 sm:mr-auto sm:w-auto" />
                <div className="order-2 flex items-center gap-2 sm:order-3">
                    <LanguageSwitcher />
                    <ThemeSwitcher theme={theme} />
                </div>
            </div>
        </header>
    );
}
