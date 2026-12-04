'use client';

import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { type Theme, themeCookie, themeCookieMaxAge, themes } from '@/lib/theme';
import { SwitchPair, switchItemClass } from './switch-pair';

const icons = { light: Sun, dark: Moon } satisfies Record<Theme, unknown>;

// the server knows only a remembered choice; the system theme is read once the page runs
export function ThemeSwitcher({ theme }: { theme?: Theme }) {
    const t = useTranslations('ThemeSwitcher');
    const [choice, setChoice] = useState(theme);
    const [system, setSystem] = useState<Theme>();

    useEffect(() => {
        const query = matchMedia('(prefers-color-scheme: dark)');
        const update = () => setSystem(query.matches ? 'dark' : 'light');
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);

    function choose(next: Theme) {
        document.documentElement.dataset['theme'] = next;
        document.cookie = `${themeCookie}=${next}; path=/; max-age=${themeCookieMaxAge}; samesite=lax`;
        setChoice(next);
    }

    const current = choice ?? system;

    return (
        <SwitchPair label={t('label')}>
            {themes.map((value) => {
                const Icon = icons[value];
                return (
                    <button
                        key={value}
                        type="button"
                        aria-label={t(value)}
                        aria-pressed={current === value}
                        className={switchItemClass(current === value)}
                        onClick={() => choose(value)}
                    >
                        <Icon aria-hidden />
                    </button>
                );
            })}
        </SwitchPair>
    );
}
