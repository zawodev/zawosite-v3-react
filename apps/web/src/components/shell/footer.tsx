import { useTranslations } from 'next-intl';
import { Wordmark } from '../wordmark';

export function Footer() {
    const t = useTranslations('Footer');

    return (
        <footer className="border-t border-border">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground">
                <Wordmark className="text-base text-foreground" />
                <a
                    href="https://github.com/zawodev/zawosite-v3-react"
                    className="transition-colors hover:text-foreground"
                >
                    {t('github')}
                </a>
            </div>
        </footer>
    );
}
