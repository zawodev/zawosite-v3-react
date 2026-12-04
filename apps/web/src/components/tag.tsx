import { cn } from 'cn';
import type { ReactNode } from 'react';

export type TagTone = 'plain' | 'yellow' | 'red';

const tones: Record<TagTone, string> = {
    plain: 'bg-secondary text-foreground',
    yellow: 'bg-club-yellow text-on-club',
    red: 'bg-club-red text-white',
};

export function Tag({
    children,
    tone = 'plain',
    className,
}: {
    children: ReactNode;
    tone?: TagTone;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'tag-flag inline-flex items-center leading-5 font-semibold',
                tones[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}
