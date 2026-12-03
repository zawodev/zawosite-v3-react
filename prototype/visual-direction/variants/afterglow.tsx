'use client';

// A · Afterglow: a refined take on the current v3 header, grown into a whole page
import { Bell, Clock, Cpu, Heart, MessageSquare, Play, Reply, Settings, Share2, Sparkles, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
    BadgesDemo,
    ButtonsDemo,
    CatalogTabs,
    FieldsDemo,
    FriendsOnline,
    GameActionsMenu,
    SearchField,
    SortSelect,
    UserMenu,
} from '@/components/sampler';
import { comments, featured, formatDate, games, hubVersion, initials, type Comment, type Game } from '@/lib/data';

function Header() {
    return (
        <header className="sticky top-0 z-40 w-full border-b border-border/70 bg-background/70 backdrop-blur-xl">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                <div className="flex items-center gap-6">
                    <a href="#" className="afterglow-wordmark text-xl font-bold tracking-tight">
                        zawosite
                    </a>
                    <NavigationMenu>
                        <NavigationMenuList className="gap-1">
                            <NavigationMenuItem>
                                <NavigationMenuTrigger className="bg-transparent text-sm">games</NavigationMenuTrigger>
                                <NavigationMenuContent>
                                    <ul className="grid w-[26rem] grid-cols-2 gap-1 p-1">
                                        {games.map((g) => (
                                            <li key={g.slug}>
                                                <NavigationMenuLink href="#" className="flex items-start gap-3 p-2">
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img src={g.thumbnail} alt="" className="h-9 w-14 rounded-md object-cover" />
                                                    <span className="grid gap-0.5">
                                                        <span className="text-sm font-medium leading-tight">{g.short}</span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {g.inDevelopment ? 'In Development' : g.genre}
                                                        </span>
                                                    </span>
                                                </NavigationMenuLink>
                                            </li>
                                        ))}
                                    </ul>
                                </NavigationMenuContent>
                            </NavigationMenuItem>
                            <NavigationMenuItem>
                                <NavigationMenuLink href="#" className="px-4 py-2 text-sm font-medium">
                                    friends
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                            <NavigationMenuItem>
                                <NavigationMenuLink href="#" className="px-4 py-2 text-sm font-medium">
                                    about me
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                        </NavigationMenuList>
                    </NavigationMenu>
                </div>
                <div className="flex items-center gap-1">
                    <button className="mr-2 hidden h-9 w-56 items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 text-sm text-muted-foreground transition hover:bg-muted md:flex">
                        Search Games
                        <kbd className="ml-auto rounded border border-border bg-background px-1.5 font-mono text-[10px]">
                            Ctrl K
                        </kbd>
                    </button>
                    <Button variant="ghost" size="icon" aria-label="Notifications">
                        <Bell />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Settings">
                        <Settings />
                    </Button>
                    <UserMenu className="ml-1" />
                </div>
            </div>
        </header>
    );
}

function GameTile({ game }: { game: Game }) {
    return (
        <a
            href="#"
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card/70 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_20px_50px_-20px] hover:shadow-primary/40"
        >
            <div className="relative aspect-video overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={game.thumbnail}
                    alt=""
                    className="size-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                {game.inDevelopment && (
                    <Badge className="absolute top-3 left-3 gap-1.5 bg-black/60 text-white backdrop-blur">
                        <span className="afterglow-live size-1.5 rounded-full bg-green-400" /> In Development
                    </Badge>
                )}
                <span className="absolute right-3 bottom-3 flex size-10 translate-y-2 items-center justify-center rounded-full bg-white text-black opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <Play className="size-4 fill-current" />
                </span>
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-4">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-semibold tracking-tight">{game.title}</h3>
                    <span className="shrink-0 text-xs text-muted-foreground">{game.players}</span>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">{game.tagline}</p>
                <div className="mt-auto flex items-center gap-2 pt-2 font-mono text-[11px] text-muted-foreground">
                    <span>{game.engine}</span>
                    <span className="opacity-40">/</span>
                    <span>v{game.build}</span>
                    <span className="opacity-40">/</span>
                    <span>{formatDate(game.updated)}</span>
                </div>
            </div>
        </a>
    );
}

function GameHeader({ game }: { game: Game }) {
    return (
        <section className="relative overflow-hidden rounded-3xl border border-border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={game.thumbnail} alt="" className="absolute inset-0 size-full scale-110 object-cover opacity-40 blur-2xl" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />
            <div className="relative grid gap-8 p-6 md:grid-cols-[1.1fr_1fr] md:p-10">
                <div className="flex flex-col gap-5">
                    <div className="text-sm text-muted-foreground">
                        games <span className="opacity-40">/</span> <span className="text-foreground">{game.short.toLowerCase()}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge className="gap-1.5">
                            <span className="afterglow-live size-1.5 rounded-full bg-green-400" /> In Development
                        </Badge>
                        <Badge variant="secondary">{game.players}</Badge>
                        <Badge variant="outline">{game.genre}</Badge>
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
                            <Sparkles className="size-3.5" />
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
                    </div>
                    <FriendsOnline />
                </div>
                <div className="relative self-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={game.thumbnail}
                        alt={game.title}
                        className="aspect-video w-full rounded-2xl border border-white/10 object-cover shadow-2xl shadow-primary/20"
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
                    <div className="mt-3 grid gap-4 border-l border-border pl-4">
                        {c.replies.map((r) => (
                            <CommentItem key={r.id} c={r} nested />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function Comments() {
    return (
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
    );
}

function BuildHistory() {
    const builds = [
        { v: '0.14.2', d: '28 Nov 2026', note: 'Shop rebalance, lobby fixes' },
        { v: '0.14.1', d: '21 Nov 2026', note: 'New champion: Kradziej Kuba' },
        { v: '0.14.0', d: '14 Nov 2026', note: 'Arena v2' },
        { v: '0.13.0', d: '30 Oct 2026', note: 'Champion select rework' },
    ];
    return (
        <Card size="sm">
            <CardHeader>
                <CardTitle>Game Builds</CardTitle>
                <CardDescription>Latest first</CardDescription>
            </CardHeader>
            <CardContent>
                <ol className="grid gap-3">
                    {builds.map((b, i) => (
                        <li key={b.v} className="flex items-start gap-3">
                            <span
                                className={`mt-1.5 size-2 shrink-0 rounded-full ${i === 0 ? 'bg-primary shadow-[0_0_10px] shadow-primary' : 'bg-muted-foreground/40'}`}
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
    );
}

function SectionTitle({ children, hint }: { children: React.ReactNode; hint?: string }) {
    return (
        <div className="mb-5 flex items-end justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight">{children}</h2>
            {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
        </div>
    );
}

export function Afterglow() {
    return (
        <div className="relative isolate min-h-screen overflow-x-clip">
            <div aria-hidden className="afterglow-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[40rem]" />
            <div aria-hidden className="afterglow-dots pointer-events-none absolute inset-x-0 top-0 -z-10 h-[48rem]" />
            <Header />

            <main className="mx-auto grid max-w-7xl gap-16 px-6 pt-14 pb-24">
                <section>
                    <div className="mb-8 flex flex-col gap-2">
                        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">Games</h1>
                        <p className="text-muted-foreground">Small browser games by zawodev, played with Friends.</p>
                    </div>
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <CatalogTabs />
                        <div className="flex flex-wrap items-center gap-2">
                            <SearchField className="w-56" />
                            <SortSelect />
                        </div>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {games.map((g) => (
                            <GameTile key={g.slug} game={g} />
                        ))}
                    </div>
                </section>

                <section>
                    <SectionTitle hint="/games/wtz">Game page</SectionTitle>
                    <GameHeader game={featured} />
                    <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
                        <Comments />
                        <div className="grid content-start gap-6">
                            <BuildHistory />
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
                </section>

                <section>
                    <SectionTitle hint="shadcn/ui on Base UI">Components</SectionTitle>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Buttons</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-6">
                                <ButtonsDemo />
                                <div className="flex flex-wrap gap-3">
                                    <GameActionsMenu />
                                </div>
                                <BadgesDemo />
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle>Fields</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <FieldsDemo />
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </main>

            <footer className="border-t border-border/70 bg-background/60 backdrop-blur">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-muted-foreground">
                    <span>
                        <span className="afterglow-wordmark font-semibold">zawosite</span> · no rights reserved
                    </span>
                    <nav className="flex gap-5">
                        <a href="#" className="hover:text-foreground">
                            games
                        </a>
                        <a href="#" className="hover:text-foreground">
                            about me
                        </a>
                        <a href="#" className="hover:text-foreground">
                            github
                        </a>
                    </nav>
                    <span className="font-mono">v{hubVersion}</span>
                </div>
            </footer>
        </div>
    );
}
