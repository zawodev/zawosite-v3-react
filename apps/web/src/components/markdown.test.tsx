import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { plainText } from '@/lib/markdown-text';
import { Markdown } from './markdown';

afterEach(cleanup);

describe('Markdown', () => {
    it('renders the owner’s Markdown', () => {
        const { container } = render(
            <Markdown>{'Deliver parcels across a **tiny galaxy**.\n\n- fast\n- cheap'}</Markdown>,
        );

        expect(container.querySelector('strong')?.textContent).toBe('tiny galaxy');
        expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
            'fast',
            'cheap',
        ]);
    });

    it('drops raw HTML instead of rendering it', () => {
        const { container } = render(
            <Markdown>
                {
                    'Before <script>alert(1)</script> after.\n\n<img src="x" onerror="alert(2)">\n\n<b>bold</b>'
                }
            </Markdown>,
        );

        expect(container.querySelector('script, img, b')).toBeNull();
        // only the tags go: text between inline tags stays, as inert text
        expect(container.textContent).toContain('Before alert(1) after.');
        expect(container.textContent).not.toContain('alert(2)');
    });

    it('keeps links but never a script URL', () => {
        render(<Markdown>{'[itch](https://itch.io) and [trap](javascript:alert(1))'}</Markdown>);

        expect(screen.getByRole('link', { name: 'itch' }).getAttribute('href')).toBe(
            'https://itch.io',
        );
        expect(screen.getByText('trap').getAttribute('href') ?? '').not.toContain('javascript');
    });
});

describe('plainText', () => {
    it('reads Markdown as one line of text, for link previews', () => {
        expect(
            plainText('Deliver parcels across a **tiny galaxy**.\n\nBefore <b>closing</b>.'),
        ).toBe('Deliver parcels across a tiny galaxy. Before closing.');
    });
});
