import { cn } from 'cn';
import type { ReactNode } from 'react';

export type HeadingMarker = 'triangle' | 'eyebrow' | 'bar' | 'none';

export function SectionHeading({
    children,
    eyebrow,
    marker = 'triangle',
    aside,
    as: Heading = 'h2',
}: {
    children: ReactNode;
    // the small label above the heading, shown only with the eyebrow marker
    eyebrow?: string;
    marker?: HeadingMarker;
    aside?: ReactNode;
    as?: 'h2' | 'h3';
}) {
    return (
        <div className="flex items-end justify-between gap-4">
            <div>
                {marker === 'eyebrow' && eyebrow && (
                    <p className="mb-1 font-mono text-[11px] tracking-[0.2em] text-mark uppercase">
                        {eyebrow}
                    </p>
                )}
                <Heading
                    className={cn(
                        'font-heading text-2xl font-bold tracking-tight',
                        marker === 'triangle' && 'heading-triangle',
                        marker === 'bar' && 'heading-bar',
                    )}
                >
                    {children}
                </Heading>
            </div>
            {aside && <div className="font-mono text-xs text-muted-foreground">{aside}</div>}
        </div>
    );
}
