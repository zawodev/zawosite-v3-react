import type { Nodes, Parents } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { toString } from 'mdast-util-to-string';
import ReactMarkdown from 'react-markdown';

// Game descriptions are the owner's Markdown, rendered without raw HTML (spec MVP); react-markdown already
// strips script URLs from links
export function Markdown({ children }: { children: string }) {
    return (
        <div className="markdown">
            <ReactMarkdown skipHtml>{children}</ReactMarkdown>
        </div>
    );
}

// the same Markdown as one line of text, where only text fits, such as a link preview's description
export function plainText(markdown: string): string {
    const root = withoutHtml(fromMarkdown(markdown));
    return root.children
        .map((block) => toString(block))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function withoutHtml<T extends Parents>(node: T): T {
    return {
        ...node,
        children: node.children
            .filter((child: Nodes) => child.type !== 'html')
            .map((child: Nodes) => ('children' in child ? withoutHtml(child) : child)),
    };
}
