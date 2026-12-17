import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../messages/en.json';
import { ThemeSwitcher } from './theme-switcher';

function systemPrefersDark(dark: boolean) {
    vi.stubGlobal(
        'matchMedia',
        (query: string) =>
            ({
                matches: dark && query === '(prefers-color-scheme: dark)',
                media: query,
                addEventListener: () => {},
                removeEventListener: () => {},
            }) as unknown as MediaQueryList,
    );
}

function renderSwitcher(theme?: 'light' | 'dark') {
    return render(
        <NextIntlClientProvider locale="en" messages={en}>
            <ThemeSwitcher theme={theme} />
        </NextIntlClientProvider>,
    );
}

const pressed = (name: string) => screen.getByRole('button', { name }).getAttribute('aria-pressed');

describe('ThemeSwitcher', () => {
    beforeEach(() => {
        delete document.documentElement.dataset['theme'];
    });
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('remembers the chosen theme for a year and applies it at once', () => {
        systemPrefersDark(false);
        const setCookie = vi.spyOn(document, 'cookie', 'set');
        renderSwitcher();

        fireEvent.click(screen.getByRole('button', { name: 'Dark theme' }));

        expect(document.documentElement.dataset['theme']).toBe('dark');
        expect(setCookie).toHaveBeenCalledWith(
            'theme=dark; path=/; max-age=31536000; samesite=lax',
        );
        expect(pressed('Dark theme')).toBe('true');
        expect(pressed('Light theme')).toBe('false');
    });

    it('shows the system theme as current until a choice is made', () => {
        systemPrefersDark(true);
        renderSwitcher();

        expect(pressed('Dark theme')).toBe('true');
        expect(pressed('Light theme')).toBe('false');
    });

    it('shows the remembered choice over the system theme', () => {
        systemPrefersDark(true);
        renderSwitcher('light');

        expect(pressed('Light theme')).toBe('true');
    });
});
