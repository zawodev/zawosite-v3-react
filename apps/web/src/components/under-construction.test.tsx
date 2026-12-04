import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it } from 'vitest';
import pl from '../../messages/pl.json';
import { UnderConstruction } from './under-construction.tsx';

afterEach(cleanup);

describe('UnderConstruction', () => {
    it('speaks the Hub Language it is given', () => {
        render(
            <NextIntlClientProvider locale="pl" messages={pl}>
                <UnderConstruction />
            </NextIntlClientProvider>,
        );

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('zawosite');
        expect(screen.getByText('Hub jest w przebudowie. Gry już wkrótce.')).toBeTruthy();
    });
});
