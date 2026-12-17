import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import pl from '../../messages/pl.json';
import { ErrorScreen } from './error-screen';

afterEach(cleanup);

describe('ErrorScreen', () => {
    it('apologises in the Hub Language and retries on request', () => {
        const retry = vi.fn<() => void>();
        render(
            <NextIntlClientProvider locale="pl" messages={pl}>
                <ErrorScreen retry={retry} />
            </NextIntlClientProvider>,
        );

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Coś poszło nie tak');

        fireEvent.click(screen.getByRole('button', { name: 'Spróbuj ponownie' }));

        expect(retry).toHaveBeenCalledOnce();
    });
});
