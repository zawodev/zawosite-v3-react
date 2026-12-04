import type { ReactNode } from 'react';

// the shared frame of the 404 and error pages
export function StatusScreen({
    code,
    title,
    description,
    children,
}: {
    code: string;
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-6 py-24">
            <p className="font-mono text-sm text-mark">{code}</p>
            <h1 className="font-heading text-4xl font-bold tracking-tight">{title}</h1>
            <p className="max-w-xl text-lg text-muted-foreground">{description}</p>
            <div className="mt-2 flex flex-wrap gap-3">{children}</div>
        </section>
    );
}
