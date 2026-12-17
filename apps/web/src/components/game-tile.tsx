import { cn } from 'cn';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

export function GameTile({
    href,
    title,
    thumbnail,
    meta,
    tags,
    size = 'small',
    headingLevel: Heading = 'h3',
}: {
    href: string;
    title: string;
    // null until the owner adds one in the publisher; the tile draws a placeholder instead
    thumbnail: string | null;
    // each entry on a line of its own, such as the engine and the version
    meta?: readonly string[];
    tags?: ReactNode;
    size?: 'small' | 'large';
    // the title's heading level follows the page the tile sits on
    headingLevel?: 'h2' | 'h3';
}) {
    return (
        <Link
            href={href}
            className="tile group relative flex h-full flex-col overflow-hidden bg-muted outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        >
            {/*
             * never shorter than 16:9, and it grows to fill a taller grid cell, such as a featured tile
             * spanning two rows of small ones, by cropping the thumbnail a little
             */}
            <div className="tile-media relative aspect-video grow overflow-hidden">
                {thumbnail ? (
                    <>
                        {/* thumbnails are already cropped to 16:9 when a Game is published */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={thumbnail}
                            alt=""
                            className="absolute inset-0 size-full object-cover"
                        />
                    </>
                ) : (
                    <Placeholder title={title} />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
            </div>
            {/* a thumbnail is a picture, not a page surface, so tags on it keep the light palette in both themes */}
            {tags && (
                <div
                    data-theme="light"
                    className="tile-tags absolute inset-x-3 top-3 flex flex-wrap gap-1.5"
                >
                    {tags}
                </div>
            )}
            <div
                className={cn(
                    'absolute inset-x-0 bottom-0 text-white',
                    size === 'large' ? 'p-6' : 'p-4',
                )}
            >
                <Heading
                    className={cn(
                        'font-heading font-bold tracking-tight',
                        size === 'large' ? 'text-3xl md:text-4xl' : 'text-base',
                    )}
                >
                    {title}
                </Heading>
                {meta && (
                    <div className="mt-1 font-mono text-[11px] text-white/75">
                        {meta.map((line) => (
                            <p key={line}>{line}</p>
                        ))}
                    </div>
                )}
            </div>
            <span aria-hidden className="tile-accent" />
        </Link>
    );
}

// the title's initial over the club stripe, so Games without a thumbnail still tell apart at a glance
function Placeholder({ title }: { title: string }) {
    return (
        <div aria-hidden className="tile-placeholder absolute inset-0 overflow-hidden">
            <span className="absolute -right-[0.06em] -bottom-[0.22em] font-heading text-[11rem] leading-none font-bold tracking-tighter text-foreground/10 select-none">
                {Array.from(title)[0]}
            </span>
        </div>
    );
}
