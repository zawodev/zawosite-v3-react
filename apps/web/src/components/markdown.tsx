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
