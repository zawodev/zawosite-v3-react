'use client';

// the home page is the Game catalog: a curated bento on top, every Game browsable below it
import { useMemo, useState } from 'react';
import { ArrowRight, LayoutGrid, List, Play, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HubLink } from '@/components/hub/shell';
import { FriendsOnline, PlainSelect, Tag } from '@/components/hub/bits';
import { engineFamily, featured, formatDate, games, type Game } from '@/lib/data';

function FeaturedTile({ game }: { game: Game }) {
    return (
        <HubLink
            href={`/games/${game.slug}`}
            className="hub-featured hub-rise group relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden lg:col-span-2 lg:row-span-2"
        >
            <div className="hub-media absolute inset-0 -z-10 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={game.thumbnail} alt="" className="size-full object-cover" />
            </div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
            <div className="absolute top-5 left-6 flex items-center gap-2">
                <Tag>Featured</Tag>
                <Tag tone="red">In Development</Tag>
            </div>
            <div className="grid gap-3 p-6 text-white md:p-8">
                <h2 className="hub-display max-w-xl text-4xl leading-[1.05] font-bold tracking-tight md:text-6xl">
                    {game.title}
                </h2>
                <p className="max-w-md text-white/80">{game.tagline}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <Button size="lg" className="px-5" render={<span />} nativeButton={false}>
                        <Play data-icon="inline-start" className="fill-current" /> Play
                    </Button>
                    <span className="hub-num font-mono text-xs text-white/70">
                        build {game.build} · {formatDate(game.updated)}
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
            className="hub-tile hub-rise group relative isolate flex min-h-48 flex-col justify-end overflow-hidden"
        >
            <div className="hub-media absolute inset-0 -z-10 overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={game.thumbnail} alt="" className="size-full object-cover" />
            </div>
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
            <div className="grid gap-0.5 p-4 text-white">
                <h3 className="hub-display-sm truncate font-semibold tracking-tight">{game.title}</h3>
                <span className="hub-num font-mono text-[11px] text-white/70">
                    {game.genre} · {game.build}
                </span>
            </div>
        </HubLink>
    );
}

function Bento() {
    const rest = games.filter((g) => g.slug !== featured.slug).slice(0, 4);
    return (
        <section className="hub-bento grid gap-3 lg:h-[34rem] lg:grid-cols-4 lg:grid-rows-2">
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
            className="hub-card hub-rise group flex flex-col overflow-hidden border border-border transition-colors"
        >
            <div className="hub-media relative aspect-video overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={game.thumbnail} alt="" className="size-full object-cover" />
                {game.inDevelopment && <Tag tone="red" className="absolute top-2.5 left-2.5">In Development</Tag>}
            </div>
            <div className="flex flex-1 flex-col gap-1 p-4">
                <h3 className="hub-display-sm line-clamp-2 leading-snug font-medium tracking-tight">{game.title}</h3>
                <p className="line-clamp-1 text-sm text-muted-foreground">
                    {game.genre} · {game.players}
                </p>
                <span className="hub-num mt-auto flex items-center justify-between pt-3 font-mono text-[11px] text-muted-foreground">
                    <span>{game.build}</span>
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
            className="hub-rise group grid grid-cols-[6rem_1fr_auto] items-center gap-4 border-b border-border px-2 py-3 transition-colors hover:bg-accent/40 md:grid-cols-[6rem_1fr_9rem_10rem_auto]"
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={game.thumbnail} alt="" className="aspect-video w-full object-cover" />
            <div className="min-w-0">
                <h3 className="hub-display-sm flex items-center gap-2 truncate font-medium">
                    {game.title} {game.inDevelopment && <span className="hub-live" />}
                </h3>
                <p className="truncate text-sm text-muted-foreground">{game.tagline}</p>
            </div>
            <span className="hidden text-sm text-muted-foreground md:block">{game.genre}</span>
            <span className="hub-num hidden font-mono text-xs text-muted-foreground md:block">
                {game.build} · {formatDate(game.updated)}
            </span>
            <ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-foreground" />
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
            <div className="hub-section-head flex items-baseline justify-between gap-4">
                <h2 className="text-2xl font-semibold tracking-tight">All Games</h2>
                <span className="hub-num font-mono text-xs text-muted-foreground">
                    {shown.length} of {games.length}
                </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-56 flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by title or genre"
                        className="h-9 pl-9"
                    />
                </div>
                <Tabs value={status} onValueChange={(v) => setStatus(String(v))}>
                    <TabsList>
                        <TabsTrigger value="all">All</TabsTrigger>
                        <TabsTrigger value="dev">In Development · {inDev}</TabsTrigger>
                        <TabsTrigger value="done">Finished · {games.length - inDev}</TabsTrigger>
                    </TabsList>
                </Tabs>
                <PlainSelect items={engineItems} value={engine} onValueChange={setEngine} label="Engine" className="w-36" />
                <PlainSelect items={sortItems} value={sort} onValueChange={setSort} label="Sort" />
                <div className="flex gap-1">
                    <Button
                        variant={view === 'grid' ? 'secondary' : 'ghost'}
                        size="icon"
                        aria-label="Grid view"
                        onClick={() => setView('grid')}
                    >
                        <LayoutGrid />
                    </Button>
                    <Button
                        variant={view === 'list' ? 'secondary' : 'ghost'}
                        size="icon"
                        aria-label="List view"
                        onClick={() => setView('list')}
                    >
                        <List />
                    </Button>
                </div>
            </div>

            {shown.length === 0 ? (
                <p className="border border-dashed border-border py-16 text-center text-muted-foreground">
                    No Games match these filters.
                </p>
            ) : view === 'grid' ? (
                <div className="hub-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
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
                        Welcome back, <span className="text-foreground">zawodev</span>. New Game Build of{' '}
                        <HubLink href="/games/wtz" className="text-foreground underline decoration-club-red decoration-2 underline-offset-4">
                            wtz
                        </HubLink>{' '}
                        five days ago.
                    </p>
                    <FriendsOnline />
                </div>
                <Bento />
            </div>
            <Browse />
        </main>
    );
}
