import { cn } from 'cn';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

export type TileFrame = 'plain' | 'sticker' | 'rounded';

// one Game in a grid: its 16:9 thumbnail with the title laid over the bottom edge
export function GameTile({
    href,
    title,
    thumbnail,
    meta,
    tags,
    frame = 'plain',
    size = 'small',
}: {
    href: string;
    title: string;
    thumbnail: string;
    meta?: string;
    tags?: ReactNode;
    frame?: TileFrame;
    size?: 'small' | 'large';
}) {
    return (
        <Link
            href={href}
            className={cn(
                'group relative block overflow-hidden bg-muted outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring',
                `tile-${frame}`,
            )}
        >
            <div className="tile-media relative aspect-video overflow-hidden">
                {/* thumbnails are already cropped to 16:9 when a Game is published */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbnail} alt="" className="size-full object-cover" />
                <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-transparent" />
            </div>
            {tags && <div className="absolute top-3 left-3 flex gap-1.5">{tags}</div>}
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
            {frame === 'plain' && <span aria-hidden className="tile-accent" />}
        </Link>
    );
}
