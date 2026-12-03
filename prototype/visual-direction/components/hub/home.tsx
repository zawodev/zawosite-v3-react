'use client';

// the home page is the Game catalog: a curated bento on top, every Game browsable below it
import { useMemo, useState } from 'react';
import { ArrowRight, LayoutGrid, List, Play, Search, SearchX } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HubLink } from '@/components/hub/shell';
import { FriendsOnline, PlainSelect } from '@/components/hub/bits';
import { engineFamily, featured, formatDate, games, type Game } from '@/lib/data';
import { cn } from '@/lib/utils';

function LiveDot() {
    return <span className="ag-live size-1.5 shrink-0 rounded-full" />;
}

function Meta({ game, className }: { game: Game; className?: string }) {
    return (
        <span className={cn('flex flex-wrap items-center gap-x-2 font-mono text-[11px]', className)}>
            <span>v{game.build}</span>
            <span className="opacity-40">/</span>
            <span>{formatDate(game.updated)}</span>
            <span className="opacity-40">/</span>
            <span>{game.engine}</span>
        </span>
    );
}

function FeaturedTile({ game }: { game: Game }) {
    return (
        <HubLink
            href={`/games/${game.slug}`}
            className="ag-rise ag-corners group relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_80px_-40px] shadow-black/50 transition duration-500 hover:border-mark/50 lg:col-span-2 lg:row-span-2"
        >
            <div className="ag-sheen absolute inset-0 -z-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={game.thumbnail} alt="" className="ag-drift size-full object-cover object-[60%_center]" />
            </div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
            <div className="absolute top-5 left-8 flex items-center gap-2">
                <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-white/80 uppercase backdrop-blur">
                    Featured
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-1 text-[11px] text-white backdrop-blur">
                    <LiveDot /> In Development
                </span>
            </div>
            <div className="grid gap-3 p-8 text-white">
                <Meta game={game} className="text-white/70" />
                <h2 className="max-w-xl text-4xl leading-[1.05] font-bold tracking-tight md:text-5xl">{game.title}</h2>
                <p className="max-w-md text-white/75">{game.tagline}</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                    <Button size="lg" className="px-5" render={<span />} nativeButton={false}>
                        <Play data-icon="inline-start" className="fill-current" /> Play now
                    </Button>
                    <span className="flex items-center gap-1.5 text-sm text-white/80 transition group-hover:gap-2.5 group-hover:text-white">
                        Game page <ArrowRight className="size-4" />
                    </span>
                </div>
            </div>
        </HubLink>
    );
}

function BentoTile({ game, index }: { game: Game; index: number }) {
    return (
        <HubLink
            href={`/games/${game.slug}`}
            style={{ '--i': index + 1 } as React.CSSProperties}
            className="ag-rise group relative isolate flex min-h-48 flex-col justify-end overflow-hidden rounded-2xl border border-border bg-card transition duration-500 hover:-translate-y-0.5 hover:border-mark/50 hover:shadow-[0_18px_40px_-20px] hover:shadow-[color-mix(in_oklch,var(--glow)_60%,transparent)]"
        >
            <div className="ag-sheen absolute inset-0 -z-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={game.thumbnail}
                    alt=""
                    className="size-full object-cover transition duration-700 group-hover:scale-105"
                />
            </div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <span className="absolute top-3 left-3 rounded-full border border-white/15 bg-black/40 px-2 py-0.5 text-[10px] text-white/85 backdrop-blur">
                {game.genre}
            </span>
            <span className="absolute top-3 right-3 flex size-8 scale-90 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition duration-300 group-hover:scale-100 group-hover:opacity-100">
                <Play className="size-3.5 fill-current" />
            </span>
            <div className="grid gap-1 p-4 text-white">
                <h3 className="truncate font-semibold tracking-tight">{game.title}</h3>
                <Meta game={game} className="text-white/65" />
            </div>
        </HubLink>
    );
}

function Bento() {
    const rest = games.filter((g) => g.slug !== featured.slug).slice(0, 4);
    return (
        <section className="grid gap-4 lg:h-[34rem] lg:grid-cols-4 lg:grid-rows-2">
            <FeaturedTile game={featured} />
            {rest.map((g, i) => (
                <BentoTile key={g.slug} game={g} index={i} />
            ))}
        </section>
    );
}

function GridCard({ game, index }: { game: Game; index: number }) {
    return (
        <HubLink
            href={`/games/${game.slug}`}
            style={{ '--i': index } as React.CSSProperties}
            className="ag-rise group flex flex-col overflow-hidden rounded-2xl border border-border bg-card/70 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-mark/40"
        >
            <div className="ag-sheen relative aspect-video overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={game.thumbnail} alt="" className="size-full object-cover transition duration-700 group-hover:scale-105" />
                {game.inDevelopment && (
                    <span className="absolute top-2.5 left-2.5 flex items-center gap-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] text-white backdrop-blur">
                        <LiveDot /> In Development
                    </span>
                )}
            </div>
            <div className="flex flex-1 flex-col gap-1 p-4">
                <h3 className="line-clamp-2 leading-snug font-medium tracking-tight">{game.title}</h3>
                <p className="line-clamp-1 text-sm text-muted-foreground">{game.genre} · {game.players}</p>
                <span className="mt-auto flex items-center justify-between pt-2 font-mono text-[11px] text-muted-foreground">
                    <span>v{game.build}</span>
                    <span>{formatDate(game.updated)}</span>
                </span>
            </div>
        </HubLink>
    );
}

function ListRow({ game, index }: { game: Game; index: number }) {
    return (
        <HubLink
            href={`/games/${game.slug}`}
            style={{ '--i': index } as React.CSSProperties}
            className="ag-rise group grid grid-cols-[6rem_1fr_auto] items-center gap-4 border-b border-border px-2 py-3 transition hover:bg-accent/40 md:grid-cols-[6rem_1fr_9rem_10rem_auto]"
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={game.thumbnail} alt="" className="aspect-video w-full rounded-lg object-cover" />
            <div className="min-w-0">
                <h3 className="flex items-center gap-2 truncate font-medium">
                    {game.title} {game.inDevelopment && <LiveDot />}
                </h3>
                <p className="truncate text-sm text-muted-foreground">{game.tagline}</p>
            </div>
            <span className="hidden text-sm text-muted-foreground md:block">{game.genre}</span>
            <span className="hidden font-mono text-xs text-muted-foreground md:block">
                v{game.build} · {formatDate(game.updated)}
            </span>
            <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-mark" />
        </HubLink>
    );
}

const engineItems = [
    { label: 'All engines', value: 'all' },
    { label: 'Godot', value: 'Godot' },
    { label: 'Unity', value: 'Unity' },
];
const sortItems = [
    { label: 'Recently updated', value: 'updated' },
    { label: 'Title A–Z', value: 'title' },
];

function Browse() {
    const [query, setQuery] = useState('');
    const [status, setStatus] = useState('all');
    const [engine, setEngine] = useState('all');
    const [sort, setSort] = useState('updated');
    const [view, setView] = useState<'grid' | 'list'>('grid');

    const shown = useMemo(() => {
        const q = query.trim().toLowerCase();
        return games
            .filter((g) => !q || g.title.toLowerCase().includes(q) || g.genre.toLowerCase().includes(q))
            .filter((g) => status === 'all' || (status === 'dev') === g.inDevelopment)
            .filter((g) => engine === 'all' || engineFamily(g) === engine)
            .sort((a, b) => (sort === 'title' ? a.title.localeCompare(b.title) : b.updated.localeCompare(a.updated)));
    }, [query, status, engine, sort]);

    const inDev = games.filter((g) => g.inDevelopment).length;

    return (
        <section className="grid gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="font-mono text-[11px] tracking-[0.14em] text-mark uppercase">Catalog</p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-tight">All Games</h2>
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                    {shown.length} of {games.length}
                </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card/60 p-2 backdrop-blur">
                <div className="relative min-w-56 flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by title or genre"
                        className="h-9 border-transparent bg-transparent pl-9 shadow-none dark:bg-transparent"
                    />
                </div>
                <Tabs value={status} onValueChange={(v) => setStatus(String(v))}>
                    <TabsList>
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="dev">
                            In Development <span className="text-muted-foreground">{inDev}</span>
                        </TabsTrigger>
                        <TabsTrigger value="done">
                            Finished <span className="text-muted-foreground">{games.length - inDev}</span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
                <PlainSelect items={engineItems} value={engine} onValueChange={setEngine} label="Engine" className="w-36" />
                <PlainSelect items={sortItems} value={sort} onValueChange={setSort} label="Sort" />
                <div className="flex rounded-lg border border-border p-0.5">
                    <Button
                        variant={view === 'grid' ? 'secondary' : 'ghost'}
                        size="icon-sm"
                        aria-label="Grid view"
                        onClick={() => setView('grid')}
                    >
                        <LayoutGrid />
                    </Button>
                    <Button
                        variant={view === 'list' ? 'secondary' : 'ghost'}
                        size="icon-sm"
                        aria-label="List view"
                        onClick={() => setView('list')}
                    >
                        <List />
                    </Button>
                </div>
            </div>

            {shown.length === 0 ? (
                <div className="grid place-items-center gap-2 rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
                    <SearchX className="size-6" />
                    <p>No Games match these filters.</p>
                </div>
            ) : view === 'grid' ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                    {shown.map((g, i) => (
                        <GridCard key={g.slug} game={g} index={i} />
                    ))}
                </div>
            ) : (
                <div className="border-t border-border">
                    {shown.map((g, i) => (
                        <ListRow key={g.slug} game={g} index={i} />
                    ))}
                </div>
            )}
        </section>
    );
}

export function Home() {
    return (
        <main className="mx-auto grid max-w-7xl gap-16 px-6 pt-8 pb-16">
            <div className="grid gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">
                        Welcome back, <span className="text-foreground">zawodev</span>.{' '}
                        <span className="text-mark">wtz</span> got a new Game Build 5 days ago.
                    </p>
                    <div className="flex items-center gap-4">
                        <FriendsOnline />
                        <Badge variant="outline" className="font-mono">
                            {games.length} Games
                        </Badge>
                    </div>
                </div>
                <Bento />
            </div>
            <Browse />
        </main>
    );
}
