import { cn } from 'cn';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

// one Game in a grid: its thumbnail with the title laid over the bottom edge
export function GameTile({
    href,
    title,
    thumbnail,
    meta,
    tags,
    size = 'small',
}: {
    href: string;
    title: string;
    thumbnail: string;
    meta?: string;
    tags?: ReactNode;
    size?: 'small' | 'large';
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
                {/* thumbnails are already cropped to 16:9 when a Game is published */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbnail} alt="" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
            </div>
            {/* a thumbnail is a picture, not a page surface, so tags on it keep the light palette in both themes */}
            {tags && (
                <div data-theme="light" className="tile-tags absolute top-3 left-3 flex gap-1.5">
                    {tags}
                </div>
            )}
            <div
                className={cn(
                    'absolute inset-x-0 bottom-0 text-white',
                    size === 'large' ? 'p-6' : 'p-4',
                )}
            >
                <h3
                    className={cn(
                        'font-heading font-bold tracking-tight',
                        size === 'large' ? 'text-3xl md:text-4xl' : 'text-base',
                    )}
                >
                    {title}
                </h3>
                {meta && <p className="mt-1 font-mono text-[11px] text-white/75">{meta}</p>}
            </div>
            <span aria-hidden className="tile-accent" />
        </Link>
    );
}
