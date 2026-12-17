import { cn } from 'cn';
import type { ReactNode } from 'react';

// the language and theme switchers share one look, so they read as a pair in the header
export function SwitchPair({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div
            role="group"
            aria-label={label}
            className="inline-flex items-center rounded-full border border-border p-0.5"
        >
            {children}
        </div>
    );
}

export function switchItemClass(active: boolean) {
    return cn(
        'inline-flex h-7 min-w-9 items-center justify-center gap-1 rounded-full px-2.5 font-mono text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5',
        active
            ? 'bg-foreground text-background'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
    );
}
