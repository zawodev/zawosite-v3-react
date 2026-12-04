import type { ReactNode } from 'react';

export function SectionHeading({
    children,
    aside,
    as: Heading = 'h2',
}: {
    children: ReactNode;
    aside?: ReactNode;
    as?: 'h2' | 'h3';
}) {
    return (
        <div className="flex items-end justify-between gap-4">
            <Heading className="section-heading font-heading text-2xl font-bold tracking-tight">
                {children}
            </Heading>
            {aside && <div className="font-mono text-xs text-muted-foreground">{aside}</div>}
        </div>
    );
}
