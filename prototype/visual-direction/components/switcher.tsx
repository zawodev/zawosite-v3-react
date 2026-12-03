'use client';

import { useCallback, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { styles, type StyleKey } from '@/lib/styles';

// deliberately styled with plain inline values so it never borrows from the design under review
export function Switcher({ current, theme }: { current: StyleKey; theme: 'light' | 'dark' }) {
    const router = useRouter();
    const pathname = usePathname();
    const index = styles.findIndex((s) => s.key === current);
    const active = styles[index]!;
    const onGame = pathname.startsWith('/games/');

    const go = useCallback(
        (style: StyleKey, nextTheme: 'light' | 'dark', path = pathname) => {
            router.replace(`${path}?style=${style}&theme=${nextTheme}`, { scroll: path !== pathname });
        },
        [router, pathname],
    );

    const step = useCallback(
        (delta: number) => go(styles[(index + delta + styles.length) % styles.length]!.key, theme),
        [go, index, theme],
    );

    useEffect(() => {
        const html = document.documentElement;
        html.dataset.style = current;
        html.classList.toggle('dark', theme === 'dark');
    }, [current, theme]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const el = e.target as HTMLElement | null;
            if (el && (el.closest('input, textarea, [contenteditable="true"]') || el.isContentEditable)) return;
            if (e.key === 'ArrowLeft') step(-1);
            if (e.key === 'ArrowRight') step(1);
            if (e.key === 't') go(current, theme === 'dark' ? 'light' : 'dark');
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [step, go, current, theme]);

    const btn: React.CSSProperties = {
        all: 'unset',
        cursor: 'pointer',
        padding: '6px 10px',
        borderRadius: 999,
        color: '#fff',
        fontSize: 13,
    };
    const sep = <span style={{ width: 1, height: 18, background: 'rgba(255,255,255,.2)' }} />;

    return (
        <div
            style={{
                position: 'fixed',
                bottom: 16,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 1000,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: 4,
                borderRadius: 999,
                background: '#111',
                color: '#fff',
                boxShadow: '0 8px 30px rgba(0,0,0,.35), 0 0 0 1px rgba(255,255,255,.12)',
                fontFamily: 'system-ui, sans-serif',
                fontSize: 13,
            }}
        >
            <button style={btn} onClick={() => step(-1)} aria-label="Previous palette">
                ←
            </button>
            <div style={{ padding: '0 8px', minWidth: 170, textAlign: 'center' }} title={active.line}>
                <strong>{active.name}</strong>
                <span style={{ opacity: 0.5 }}>
                    {' '}
                    ({index + 1}/{styles.length})
                </span>
            </div>
            <button style={btn} onClick={() => step(1)} aria-label="Next palette">
                →
            </button>
            {sep}
            <button style={btn} onClick={() => go(current, theme === 'dark' ? 'light' : 'dark')}>
                {theme === 'dark' ? '☾ dark' : '☀ light'}
            </button>
            {sep}
            <button
                style={{ ...btn, background: onGame ? 'transparent' : 'rgba(255,255,255,.14)' }}
                onClick={() => go(current, theme, '/')}
            >
                home
            </button>
            <button
                style={{ ...btn, background: onGame ? 'rgba(255,255,255,.14)' : 'transparent' }}
                onClick={() => go(current, theme, '/games/wtz')}
            >
                game page
            </button>
        </div>
    );
}
