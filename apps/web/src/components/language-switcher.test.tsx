import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import pl from '../../messages/pl.json';
import { LanguageSwitcher } from './language-switcher';

vi.mock('next/navigation', async (importOriginal) => ({
    ...(await importOriginal<typeof import('next/navigation')>()),
    usePathname: () => '/pl/games/wtz',
    useParams: () => ({ locale: 'pl' }),
}));

afterEach(cleanup);

describe('LanguageSwitcher', () => {
    it('links to the same page in the other Hub Language and marks the current one', () => {
        render(
            <NextIntlClientProvider locale="pl" messages={pl}>
                <LanguageSwitcher />
            </NextIntlClientProvider>,
        );

        const english = screen.getByRole('link', { name: 'English' });
        const polish = screen.getByRole('link', { name: 'Polski' });
        expect(english.getAttribute('href')).toBe('/en/games/wtz');
        expect(polish.getAttribute('href')).toBe('/pl/games/wtz');
        expect(polish.getAttribute('aria-current')).toBe('true');
        expect(english.getAttribute('aria-current')).toBeNull();
    });
});
