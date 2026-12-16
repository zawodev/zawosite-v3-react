'use client';

import { cn } from 'cn';
import { Maximize, Play } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState, useSyncExternalStore } from 'react';
import type { AspectRatio } from '@/api/generated';
import { readCookie, writeCookie, yearInSeconds } from '@/lib/cookies';
import { parseStartedGames, startedGamesCookie, withStartedGame } from '@/lib/started-games';
import { Button } from './ui/button';

export function GamePlayer({
    slug,
    title,
    thumbnail,
    src,
    aspectRatio,
    startedBefore,
}: {
    slug: string;
    title: string;
    thumbnail: string | null;
    // the current Game Build on play., whose origin the server reads at runtime (ADR-0011)
    src: string;
    aspectRatio: AspectRatio;
    startedBefore: boolean;
}) {
    const t = useTranslations('GamePlayer');
    const [playing, setPlaying] = useState(startedBefore);
    const frame = useRef<HTMLIFrameElement>(null);
    // iPhone Safari cannot put an element into fullscreen, so the button only shows where it works
    const canFullscreen = useSyncExternalStore(
        noSubscription,
        () => document.fullscreenEnabled,
        () => false,
    );

    function play() {
        const started = parseStartedGames(readCookie(startedGamesCookie));
        writeCookie(startedGamesCookie, withStartedGame(started, slug), yearInSeconds);
        setPlaying(true);
    }

    function fullscreen() {
        // a refusal, such as one from a browser setting, leaves the frame as it is
        frame.current?.requestFullscreen().catch(() => {});
    }

    const { width, height } = aspectRatio;

    return (
        // as wide as the page allows, but never taller than most of the screen
        <div className="mx-auto" style={{ width: `min(100%, calc(80svh * ${width} / ${height}))` }}>
            <div
                className={cn(
                    'relative overflow-hidden',
                    thumbnail || playing ? 'bg-black' : 'tile-placeholder',
                )}
                style={{ aspectRatio: `${width} / ${height}` }}
            >
                {playing ? (
                    // the separate play. origin is the isolation (ADR-0007); a sandbox would also take pointer lock,
                    // popups and dialogs from Game Builds exported long before the Hub
                    // eslint-disable-next-line react/iframe-missing-sandbox
                    <iframe
                        ref={frame}
                        src={src}
                        title={title}
                        // the Game Build may go fullscreen itself and start its sound without another click
                        allow="fullscreen; autoplay; gamepad"
                        allowFullScreen
                        className="absolute inset-0 size-full border-0"
                    />
                ) : (
                    <button
                        type="button"
                        aria-label={t('play', { title })}
                        onClick={play}
                        className="group absolute inset-0 flex size-full items-center justify-center outline-offset-[-4px] focus-visible:outline-2 focus-visible:outline-ring"
                    >
                        {thumbnail && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={thumbnail}
                                alt=""
                                className="absolute inset-0 size-full object-cover opacity-80 transition-opacity group-hover:opacity-100"
                            />
                        )}
                        <span className="relative flex size-20 items-center justify-center rounded-full bg-club-yellow text-on-club shadow-lg transition-transform group-hover:scale-110">
                            <Play aria-hidden className="size-9 translate-x-0.5 fill-current" />
                        </span>
                    </button>
                )}
            </div>
            {playing && canFullscreen && (
                <div className="mt-3 flex justify-end">
                    <Button variant="outline" size="sm" onClick={fullscreen}>
                        <Maximize aria-hidden />
                        {t('fullscreen')}
                    </Button>
                </div>
            )}
        </div>
    );
}

// whether the browser allows fullscreen does not change while the page is open
const noSubscription = () => () => {};
