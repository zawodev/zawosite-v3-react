import { cn } from 'cn';
import type { ReactNode } from 'react';

export type TagTone = 'plain' | 'yellow' | 'red';
export type TagShape = 'swallowtail' | 'flag' | 'chip';

const tones: Record<TagTone, string> = {
    plain: 'bg-secondary text-foreground',
    yellow: 'bg-club-yellow text-on-club',
    red: 'bg-club-red text-white',
};

export function Tag({
    children,
    tone = 'plain',
    shape = 'flag',
    className,
}: {
    children: ReactNode;
    tone?: TagTone;
    shape?: TagShape;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 text-[11px] leading-5 font-semibold',
                `tag-${shape}`,
                tones[tone],
                className,
            )}
        >
            {shape === 'chip' && tone !== 'plain' && (
                <span aria-hidden className="size-1.5 rounded-full bg-current opacity-70" />
            )}
            {children}
        </span>
    );
}
