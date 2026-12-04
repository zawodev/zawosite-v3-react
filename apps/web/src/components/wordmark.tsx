import { cn } from 'cn';

export function Wordmark({ className }: { className?: string }) {
    return (
        <span className={cn('font-heading font-bold tracking-tight whitespace-nowrap', className)}>
            zawosite
            <span
                aria-hidden
                className="ml-[0.08em] inline-block size-[0.32em] rounded-full bg-club-red"
            />
        </span>
    );
}
