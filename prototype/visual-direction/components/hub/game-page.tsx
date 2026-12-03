'use client';

import { ArrowRight, Heart, Play } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { HubLink } from '@/components/hub/shell';
import { FriendsOnline, GameActionsMenu, Tag } from '@/components/hub/bits';
import { builds, comments, formatDate, games, initials, type Comment, type Game } from '@/lib/data';
import { cn } from '@/lib/utils';

function BuildBlock({ game }: { game: Game }) {
    return (
        <dl className="hub-build">
            <div>
                <dt>Game Build</dt>
                <dd className="hub-num">{game.build}</dd>
            </div>
            <div>
                <dt>Updated</dt>
                <dd className="hub-num">{formatDate(game.updated)}</dd>
            </div>
            <div>
                <dt>Engine</dt>
                <dd>{game.engine}</dd>
            </div>
        </dl>
    );
}

function GameHeader({ game }: { game: Game }) {
    return (
        <section className="hub-rise grid gap-10 md:grid-cols-[1.1fr_1fr] md:items-center">
            <div className="flex flex-col gap-5">
                <div className="text-sm text-muted-foreground">
                    <HubLink href="/" className="hover:text-foreground">
                        Games
                    </HubLink>{' '}
                    <span className="opacity-40">/</span> <span className="text-foreground">{game.slug}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {game.inDevelopment ? <Tag tone="red">In Development</Tag> : <Tag tone="plain">Finished</Tag>}
                    <Tag tone="plain">{game.players}</Tag>
                    <Tag tone="plain">{game.genre}</Tag>
                </div>
                <h1 className="hub-display text-4xl font-bold tracking-tight md:text-6xl">{game.title}</h1>
                <p className="max-w-lg text-muted-foreground">{game.description}</p>
                <BuildBlock game={game} />
                <div className="flex flex-wrap items-center gap-2">
                    <Button size="lg" className="px-6">
                        <Play data-icon="inline-start" className="fill-current" /> Play
                    </Button>
                    <Button size="lg" variant="outline">
                        Invite Friends
                    </Button>
                    <GameActionsMenu title={game.title} />
                </div>
                <FriendsOnline />
            </div>
            <div className="hub-featured hub-media relative aspect-video overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={game.thumbnail} alt={game.title} className="size-full object-cover" />
            </div>
        </section>
    );
}

function CommentItem({ c, nested }: { c: Comment; nested?: boolean }) {
    return (
        <div className={cn('flex gap-3', !nested && 'hub-comment', c.role === 'Admin' && 'hub-comment-admin')}>
            <Avatar size={nested ? 'sm' : 'default'}>
                <AvatarFallback className={c.role === 'Admin' ? 'bg-primary text-primary-foreground' : ''}>
                    {initials(c.author)}
                </AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <div className="flex items-baseline gap-2 text-sm">
                    <span className="hub-comment-author font-medium">{c.author}</span>
                    {c.role === 'Admin' && <span className="text-xs text-club-red">Admin</span>}
                    {c.role === 'Friend' && <span className="text-xs text-muted-foreground">Friend</span>}
                    <span className="ml-auto text-xs text-muted-foreground">{c.when}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed">{c.body}</p>
                <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
                    <button className="hub-num flex items-center gap-1 hover:text-foreground">
                        <Heart className="size-3.5" /> {c.likes}
                    </button>
                    <button className="hover:text-foreground">Reply</button>
                </div>
                {c.replies && (
                    <div className="mt-4 grid gap-4 border-l-2 border-border pl-4">
                        {c.replies.map((r) => (
                            <CommentItem key={r.id} c={r} nested />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function Panel({ title, aside, children, className }: { title: string; aside?: string; children: React.ReactNode; className?: string }) {
    return (
        <section className={cn('hub-panel grid content-start gap-5 border border-border p-5', className)}>
            <div className="flex items-baseline justify-between">
                <h2 className="hub-display-sm font-semibold">{title}</h2>
                {aside && <span className="text-xs text-muted-foreground">{aside}</span>}
            </div>
            {children}
        </section>
    );
}

function MoreGames({ current }: { current: string }) {
    return (
        <section className="grid gap-5">
            <div className="hub-section-head flex items-baseline justify-between">
                <h2 className="text-lg font-semibold tracking-tight">More Games</h2>
                <HubLink href="/" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                    All Games <ArrowRight className="size-4" />
                </HubLink>
            </div>
            <div className="hub-bento grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {games
                    .filter((g) => g.slug !== current)
                    .slice(0, 4)
                    .map((g) => (
                        <HubLink
                            key={g.slug}
                            href={`/games/${g.slug}`}
                            className="hub-tile group relative isolate flex aspect-[16/10] flex-col justify-end overflow-hidden"
                        >
                            <div className="hub-media absolute inset-0 -z-10 overflow-hidden">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={g.thumbnail} alt="" className="size-full object-cover" />
                            </div>
                            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 to-transparent" />
                            <span className="hub-display-sm p-4 font-medium text-white">{g.title}</span>
                        </HubLink>
                    ))}
            </div>
        </section>
    );
}

export function GamePage({ game }: { game: Game }) {
    return (
        <main className="mx-auto grid max-w-7xl gap-14 px-6 pt-10 pb-16">
            <GameHeader game={game} />
            <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
                <Panel title="Comments" aside="Visible to Friends of zawodev">
                    <div className="flex gap-3">
                        <Avatar>
                            <AvatarFallback className="bg-primary text-primary-foreground">ZA</AvatarFallback>
                        </Avatar>
                        <div className="grid flex-1 gap-2">
                            <Textarea placeholder="Say something about this Game Build…" className="min-h-20" />
                            <div className="flex justify-end">
                                <Button size="sm">Post comment</Button>
                            </div>
                        </div>
                    </div>
                    <div className="grid gap-5">
                        {comments.map((c) => (
                            <CommentItem key={c.id} c={c} />
                        ))}
                    </div>
                </Panel>
                <div className="grid content-start gap-6">
                    <Panel title="Game Builds" aside="latest first">
                        <ol className="grid gap-3">
                            {builds.map((b, i) => (
                                <li key={b.v} className="grid grid-cols-[4.5rem_1fr] gap-x-3">
                                    <span className={cn('hub-num font-mono text-sm', i === 0 && 'text-mark')}>{b.v}</span>
                                    <span className="text-sm">{b.note}</span>
                                    <span />
                                    <span className="hub-num text-xs text-muted-foreground">{b.d}</span>
                                </li>
                            ))}
                        </ol>
                    </Panel>
                    <Panel title="Play settings">
                        <div className="grid gap-3 text-sm">
                            <label className="flex items-center justify-between">
                                Full screen on start <Switch defaultChecked />
                            </label>
                            <label className="flex items-center justify-between">
                                Mute when tab is hidden <Switch />
                            </label>
                        </div>
                    </Panel>
                </div>
            </div>
            <MoreGames current={game.slug} />
        </main>
    );
}
