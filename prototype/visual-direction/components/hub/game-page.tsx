'use client';

import { ArrowRight, Clock, Cpu, Heart, MessageSquare, Play, Reply, Share2, Sparkles, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { HubLink } from '@/components/hub/shell';
import { FriendsOnline, GameActionsMenu } from '@/components/hub/bits';
import { builds, comments, formatDate, games, initials, type Comment, type Game } from '@/lib/data';

function GameHeader({ game }: { game: Game }) {
    return (
        <section className="ag-rise relative overflow-hidden rounded-3xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={game.thumbnail} alt="" className="absolute inset-0 size-full scale-110 object-cover opacity-35 blur-2xl" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />
            <div className="relative grid gap-8 p-6 md:grid-cols-[1.1fr_1fr] md:p-10">
                <div className="flex flex-col gap-5">
                    <div className="text-sm text-muted-foreground">
                        <HubLink href="/" className="hover:text-foreground">
                            games
                        </HubLink>{' '}
                        <span className="opacity-40">/</span> <span className="text-foreground">{game.slug}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {game.inDevelopment ? (
                            <Badge variant="outline" className="gap-1.5 border-mark/40 text-mark">
                                <span className="ag-live size-1.5 rounded-full" /> In Development
                            </Badge>
                        ) : (
                            <Badge variant="outline">Finished</Badge>
                        )}
                        <Badge variant="secondary">{game.players}</Badge>
                        <Badge variant="secondary">{game.genre}</Badge>
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{game.title}</h1>
                    <p className="max-w-lg text-muted-foreground">{game.description}</p>
                    <dl className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                            <Cpu className="size-3.5" />
                            <dt className="sr-only">Engine</dt>
                            <dd>{game.engine}</dd>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Sparkles className="size-3.5 text-mark" />
                            <dt>build</dt>
                            <dd className="text-foreground">v{game.build}</dd>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Clock className="size-3.5" />
                            <dt>updated</dt>
                            <dd className="text-foreground">{formatDate(game.updated)}</dd>
                        </div>
                    </dl>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button size="lg" className="px-6">
                            <Play data-icon="inline-start" className="fill-current" /> Play now
                        </Button>
                        <Button size="lg" variant="outline">
                            <Users data-icon="inline-start" /> Invite Friends
                        </Button>
                        <Button size="icon-lg" variant="ghost" aria-label="Share">
                            <Share2 />
                        </Button>
                        <GameActionsMenu title={game.title} />
                    </div>
                    <FriendsOnline />
                </div>
                <div className="ag-corners relative self-center overflow-hidden rounded-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={game.thumbnail}
                        alt={game.title}
                        className="ag-drift aspect-video w-full rounded-2xl border border-white/10 object-cover"
                    />
                </div>
            </div>
        </section>
    );
}

function CommentItem({ c, nested }: { c: Comment; nested?: boolean }) {
    return (
        <div className="flex gap-3">
            <Avatar size={nested ? 'sm' : 'default'}>
                <AvatarFallback className={c.role === 'Admin' ? 'bg-primary text-primary-foreground' : ''}>
                    {initials(c.author)}
                </AvatarFallback>
            </Avatar>
            <div className="flex-1">
                <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{c.author}</span>
                    {c.role === 'Admin' && <Badge className="h-4 px-1.5 text-[10px]">Admin</Badge>}
                    {c.role === 'Friend' && (
                        <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                            Friend
                        </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">{c.when}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed">{c.body}</p>
                <div className="mt-1.5 flex items-center gap-1 text-muted-foreground">
                    <Button variant="ghost" size="xs">
                        <Heart /> {c.likes}
                    </Button>
                    <Button variant="ghost" size="xs">
                        <Reply /> Reply
                    </Button>
                </div>
                {c.replies && (
                    <div className="mt-3 grid gap-4 border-l border-mark/30 pl-4">
                        {c.replies.map((r) => (
                            <CommentItem key={r.id} c={r} nested />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function MoreGames({ current }: { current: string }) {
    return (
        <section className="grid gap-4">
            <div className="flex items-end justify-between">
                <h2 className="text-lg font-semibold tracking-tight">More Games</h2>
                <HubLink href="/" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                    All Games <ArrowRight className="size-4" />
                </HubLink>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {games
                    .filter((g) => g.slug !== current)
                    .slice(0, 4)
                    .map((g) => (
                        <HubLink
                            key={g.slug}
                            href={`/games/${g.slug}`}
                            className="group relative isolate flex aspect-[16/10] flex-col justify-end overflow-hidden rounded-2xl border border-border transition hover:border-mark/50"
                        >
                            <div className="ag-sheen absolute inset-0 -z-10">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={g.thumbnail} alt="" className="size-full object-cover transition duration-700 group-hover:scale-105" />
                            </div>
                            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 to-transparent" />
                            <span className="p-4 font-medium text-white">{g.title}</span>
                        </HubLink>
                    ))}
            </div>
        </section>
    );
}

export function GamePage({ game }: { game: Game }) {
    return (
        <main className="mx-auto grid max-w-7xl gap-10 px-6 pt-8 pb-16">
            <GameHeader game={game} />
            <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <MessageSquare className="size-4" /> Comments
                            <span className="text-sm font-normal text-muted-foreground">5</span>
                        </CardTitle>
                        <CardDescription>Visible to Friends of zawodev.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-6">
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
                        <Separator />
                        {comments.map((c) => (
                            <CommentItem key={c.id} c={c} />
                        ))}
                    </CardContent>
                </Card>
                <div className="grid content-start gap-6">
                    <Card size="sm">
                        <CardHeader>
                            <CardTitle>Game Builds</CardTitle>
                            <CardDescription>Latest first</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ol className="relative grid gap-4 before:absolute before:top-2 before:bottom-2 before:left-[3px] before:w-px before:bg-border">
                                {builds.map((b, i) => (
                                    <li key={b.v} className="relative flex items-start gap-3">
                                        <span
                                            className={`mt-1.5 size-[7px] shrink-0 rounded-full ${i === 0 ? 'ag-live' : 'bg-muted-foreground/40'}`}
                                        />
                                        <div className="grid gap-0.5">
                                            <span className="font-mono text-xs">
                                                v{b.v} <span className="text-muted-foreground">· {b.d}</span>
                                            </span>
                                            <span className="text-sm text-muted-foreground">{b.note}</span>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </CardContent>
                    </Card>
                    <Card size="sm">
                        <CardHeader>
                            <CardTitle>Play settings</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-3 text-sm">
                            <label className="flex items-center justify-between">
                                Full screen on start <Switch defaultChecked />
                            </label>
                            <label className="flex items-center justify-between">
                                Mute when tab is hidden <Switch />
                            </label>
                        </CardContent>
                    </Card>
                </div>
            </div>
            <MoreGames current={game.slug} />
        </main>
    );
}
