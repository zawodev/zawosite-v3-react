'use client';

// B · Arcade: neo-brutalist game-cabinet look; bento catalog, stat-screen Game page, chat-log comments
import { Heart, Play, Reply, Send, Star, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { cn } from '@/lib/utils';

const strips = ['bg-primary text-primary-foreground', 'bg-secondary text-secondary-foreground', 'bg-accent text-accent-foreground'];

function Ticker() {
    const items = [
        `New Game Build: WTZ v${featured.build}`,
        '7 Friends online',
        'kuba commented on WTZ',
        'Ping Pong in SPACE! high score: 21–3',
        'Full Life: Steal Piwo is finished',
    ];
    const row = items.map((t) => `★ ${t.toUpperCase()}`).join('   ');
    return (
        <div className="overflow-hidden border-b-2 border-border bg-secondary py-1.5 font-display text-xs whitespace-nowrap text-secondary-foreground">
            <div className="arcade-marquee inline-block">
                <span className="px-4">{row}</span>
                <span className="px-4">{row}</span>
            </div>
        </div>
    );
}

function Header() {
    return (
        <header className="border-b-[3px] border-border bg-card">
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-6">
                <a
                    href="#"
                    className="-rotate-2 border-[3px] border-border bg-primary px-3 py-1.5 font-display text-2xl leading-none text-primary-foreground shadow-[4px_4px_0_var(--hard)] transition-transform hover:rotate-0"
                >
                    ZAWOSITE
                </a>
                <nav className="hidden items-center gap-2 md:flex">
                    {['Games', 'Friends', 'About'].map((label, i) => (
                        <a
                            key={label}
                            href="#"
                            className={cn(
                                'border-2 px-4 py-2 font-display text-sm uppercase',
                                i === 0
                                    ? 'border-border bg-accent text-accent-foreground shadow-[3px_3px_0_var(--hard)]'
                                    : 'border-transparent hover:border-border',
                            )}
                        >
                            {label}
                        </a>
                    ))}
                </nav>
                <div className="flex items-center gap-3">
                    <span className="hidden items-center gap-1.5 font-display text-xs sm:flex">
                        <span className="size-2 bg-green-500" /> 7 ONLINE
                    </span>
                    <span className="hidden font-display text-xs sm:inline">P1</span>
                    <UserMenu square />
                </div>
            </div>
        </header>
    );
}

function Sticker({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <span
            className={cn(
                'absolute z-10 border-2 border-border bg-primary px-2 py-1 font-display text-xs text-primary-foreground shadow-[2px_2px_0_var(--hard)]',
                className,
            )}
        >
            {children}
        </span>
    );
}

function Tile({ game, index, big }: { game: Game; index: number; big?: boolean }) {
    return (
        <a
            href="#"
            className={cn(
                'group relative flex flex-col border-[3px] border-border bg-card shadow-[6px_6px_0_var(--hard)] transition-[transform,box-shadow] duration-75 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[9px_9px_0_var(--hard)] active:translate-x-1 active:translate-y-1 active:shadow-none',
                big && 'sm:col-span-2 sm:row-span-2',
            )}
        >
            {game.inDevelopment && <Sticker className="-top-3 -right-3 rotate-6">In dev!</Sticker>}
            <div className="relative flex-1 overflow-hidden border-b-[3px] border-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={game.thumbnail}
                    alt=""
                    className={cn('size-full object-cover [image-rendering:pixelated]', big ? 'aspect-[16/10]' : 'aspect-video')}
                />
                <span className="absolute top-2 left-2 border-2 border-border bg-card px-1.5 font-display text-[10px]">
                    {String(index + 1).padStart(2, '0')}
                </span>
            </div>
            <div className={cn('flex items-center justify-between gap-2 px-3 py-2', strips[index % strips.length])}>
                <div className="min-w-0">
                    <h3 className={cn('truncate font-display leading-tight uppercase', big ? 'text-xl' : 'text-sm')}>
                        {big ? game.title : game.short}
                    </h3>
                    <p className="truncate font-mono text-[11px] opacity-80">
                        {game.genre} · {game.players}
                    </p>
                </div>
                <span className="flex size-8 shrink-0 items-center justify-center border-2 border-current">
                    <Play className="size-4 fill-current" />
                </span>
            </div>
            {big && <p className="px-3 py-3 text-sm">{game.description}</p>}
        </a>
    );
}

function Stat({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-baseline gap-2 font-mono text-sm">
            <span className="font-display text-xs uppercase">{label}</span>
            <span className="flex-1 translate-y-[-3px] border-b-2 border-dotted border-current opacity-40" />
            <span className="font-bold">{value}</span>
        </div>
    );
}

function GameHeader({ game }: { game: Game }) {
    return (
        <Card className="gap-0 bg-card p-0">
            <div className="flex items-center justify-between border-b-[3px] border-border bg-accent px-4 py-2 font-display text-xs text-accent-foreground">
                <span>STAGE 01 · {game.short}</span>
                <span className="arcade-blink">● LIVE BUILD</span>
            </div>
            <div className="grid md:grid-cols-[1.2fr_1fr]">
                <div className="border-border p-5 md:border-r-[3px]">
                    <div className="relative">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={game.thumbnail} alt={game.title} className="aspect-video w-full border-[3px] border-border object-cover" />
                        <Sticker className="-bottom-3 left-4 -rotate-3 bg-secondary text-secondary-foreground">P1 ready</Sticker>
                    </div>
                    <div className="mt-8 grid grid-cols-3 gap-3">
                        {['Shop', 'Arena', 'Lobby'].map((s, i) => (
                            <div key={s} className={cn('border-2 border-border px-2 py-3 text-center font-display text-xs uppercase', strips[i])}>
                                {s}
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex flex-col gap-5 p-6">
                    <div className="flex flex-wrap gap-2">
                        <Badge>In Development</Badge>
                        <Badge variant="secondary">{game.players}</Badge>
                    </div>
                    <h1 className="text-4xl leading-[0.95] font-bold tracking-tight uppercase md:text-5xl">{game.title}</h1>
                    <p className="text-sm">{game.description}</p>
                    <div className="grid gap-2 border-2 border-border bg-muted p-3">
                        <Stat label="Engine" value={game.engine} />
                        <Stat label="Build" value={`v${game.build}`} />
                        <Stat label="Updated" value={formatDate(game.updated).toUpperCase()} />
                        <Stat label="Genre" value={game.genre} />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Button size="lg" className="h-12 px-6 text-base">
                            <span className="arcade-blink">▸</span> Press start
                        </Button>
                        <Button size="lg" variant="secondary" className="h-12">
                            <Users data-icon="inline-start" /> Invite
                        </Button>
                    </div>
                    <FriendsOnline />
                </div>
            </div>
        </Card>
    );
}

function Message({ c, nested }: { c: Comment; nested?: boolean }) {
    const tag =
        c.role === 'Admin'
            ? 'bg-primary text-primary-foreground'
            : c.role === 'Friend'
              ? 'bg-accent text-accent-foreground'
              : 'bg-muted text-foreground';
    return (
        <div className={cn(nested && 'ml-8 border-l-[3px] border-dashed border-border pl-5')}>
            <div className="relative border-[3px] border-border bg-card p-4 shadow-[4px_4px_0_var(--hard)]">
                <div className="absolute -top-3.5 left-3 flex items-center gap-2">
                    <span className={cn('border-2 border-border px-2 py-0.5 font-display text-[11px] uppercase', tag)}>
                        {c.author}
                        {c.role === 'Admin' && ' ★'}
                    </span>
                    <span className="bg-background px-1 font-mono text-[11px]">{c.when}</span>
                </div>
                <p className="mt-1 text-sm">{c.body}</p>
                <div className="mt-2 flex gap-2">
                    <Button variant="ghost" size="xs" className="font-mono normal-case">
                        <Heart /> {c.likes}
                    </Button>
                    <Button variant="ghost" size="xs">
                        <Reply /> Reply
                    </Button>
                </div>
            </div>
            {c.replies && (
                <div className="mt-6 grid gap-6">
                    {c.replies.map((r) => (
                        <Message key={r.id} c={r} nested />
                    ))}
                </div>
            )}
        </div>
    );
}

function Panel({ title, children, strip = 0 }: { title: string; children: React.ReactNode; strip?: number }) {
    return (
        <Card className="gap-0 p-0">
            <div className={cn('border-b-[3px] border-border px-4 py-2 font-display text-sm uppercase', strips[strip])}>
                {title}
            </div>
            <div className="p-5">{children}</div>
        </Card>
    );
}

export function Arcade() {
    return (
        <div className="relative isolate min-h-screen">
            <div aria-hidden className="arcade-grid pointer-events-none absolute inset-0 -z-10" />
            <div aria-hidden className="arcade-scanlines pointer-events-none absolute inset-0 z-50" />
            <Ticker />
            <Header />

            <main className="mx-auto grid max-w-7xl gap-20 px-6 pt-12 pb-24">
                <section>
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <p className="mb-2 font-mono text-sm">// {games.length} Games loaded</p>
                            <h1 className="font-display text-4xl leading-none uppercase md:text-6xl">
                                Select your game<span className="arcade-blink">_</span>
                            </h1>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <SearchField className="w-56" placeholder="Search…" />
                            <SortSelect />
                        </div>
                    </div>
                    <CatalogTabs className="mb-8" />
                    <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
                        {games.map((g, i) => (
                            <Tile key={g.slug} game={g} index={i} big={i === 0} />
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="mb-6 font-display text-2xl uppercase">
                        <span className="bg-foreground px-2 text-background">Game page</span>
                    </h2>
                    <GameHeader game={featured} />
                </section>

                <section className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
                    <div>
                        <h2 className="mb-8 font-display text-2xl uppercase">Chat log · 5</h2>
                        <div className="grid gap-8">
                            {comments.map((c) => (
                                <Message key={c.id} c={c} />
                            ))}
                            <div className="flex gap-3">
                                <Avatar className="size-10">
                                    <AvatarFallback className="bg-primary text-primary-foreground">{initials('zawodev')}</AvatarFallback>
                                </Avatar>
                                <Input placeholder="Type a message…" className="h-10 flex-1" />
                                <Button className="h-10">
                                    <Send data-icon="inline-start" /> Send
                                </Button>
                            </div>
                        </div>
                    </div>
                    <div className="grid content-start gap-8">
                        <Panel title="Hall of fame" strip={1}>
                            <ol className="grid gap-2 font-mono text-sm">
                                {[
                                    ['ben', 2140],
                                    ['maja', 1985],
                                    ['zawodev', 1720],
                                    ['kuba', 990],
                                ].map(([n, s], i) => (
                                    <li key={n} className="flex items-center gap-3">
                                        <span className="font-display text-xs">{i + 1}.</span>
                                        <span className="flex-1 uppercase">{n}</span>
                                        <span className="font-bold tabular-nums">{String(s).padStart(6, '0')}</span>
                                        {i === 0 && <Star className="size-4 fill-primary text-border" />}
                                    </li>
                                ))}
                            </ol>
                        </Panel>
                        <Panel title="Quick actions" strip={2}>
                            <div className="flex flex-wrap gap-3">
                                <GameActionsMenu label="Actions" />
                                <Button variant="outline">Copy link</Button>
                            </div>
                        </Panel>
                    </div>
                </section>

                <section>
                    <h2 className="mb-6 font-display text-2xl uppercase">Controls test</h2>
                    <div className="grid gap-8 lg:grid-cols-2">
                        <Panel title="Buttons" strip={0}>
                            <div className="grid gap-6">
                                <ButtonsDemo />
                                <BadgesDemo />
                            </div>
                        </Panel>
                        <Panel title="Fields" strip={2}>
                            <FieldsDemo />
                        </Panel>
                    </div>
                </section>
            </main>

            <footer className="border-t-[3px] border-border bg-foreground text-background">
                <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-[2fr_1fr_1fr]">
                    <div>
                        <p className="font-display text-3xl leading-none uppercase">
                            Continue? <span className="arcade-blink text-primary">9</span>
                        </p>
                        <p className="mt-3 font-mono text-xs opacity-70">
                            © {new Date().getFullYear()} zawosite · no rights reserved · v{hubVersion}
                        </p>
                    </div>
                    <nav className="grid content-start gap-2 font-display text-sm uppercase">
                        <a href="#">▸ Games</a>
                        <a href="#">▸ Friends</a>
                        <a href="#">▸ About</a>
                    </nav>
                    <div className="font-mono text-xs opacity-70">
                        <p>Hi-score 002140 · ben</p>
                        <p>Last build {formatDate(featured.updated)}</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
