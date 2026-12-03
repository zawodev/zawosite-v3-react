'use client';

// C · Folio: editorial index; list-first catalog, magazine-spread Game page, letters-style comments
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import { comments, featured, formatDate, games, hubVersion, type Comment, type Game } from '@/lib/data';
import { cn } from '@/lib/utils';

function Masthead() {
    return (
        <header className="mx-auto max-w-6xl px-6">
            <div className="flex items-center justify-between border-b border-border py-2 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
                <span>Small browser games by zawodev</span>
                <span className="hidden sm:inline">Vol. 3 · {games.length} Games · 1 In Development</span>
                <div className="flex items-center gap-3">
                    <a href="#" className="folio-link">
                        Search
                    </a>
                    <UserMenu className="[&_[data-slot=avatar]]:size-6" />
                </div>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-6 border-b border-foreground py-6">
                <a href="#" className="font-display text-6xl leading-none tracking-tight md:text-7xl">
                    zawo<em className="text-mark">site</em>
                </a>
                <nav className="flex gap-7 pb-2 text-sm tracking-[0.14em] uppercase">
                    <a href="#" className="folio-link text-foreground">
                        Games
                    </a>
                    <a href="#" className="folio-link text-muted-foreground hover:text-foreground">
                        Friends
                    </a>
                    <a href="#" className="folio-link text-muted-foreground hover:text-foreground">
                        About
                    </a>
                </nav>
            </div>
        </header>
    );
}

function IndexRow({ game, index }: { game: Game; index: number }) {
    return (
        <a
            href="#"
            className="group grid grid-cols-[2.5rem_1fr_auto] items-center gap-x-6 gap-y-2 border-b border-border py-6 transition-colors duration-500 hover:bg-accent/50 md:grid-cols-[3rem_7.5rem_1fr_9rem_8rem_2rem]"
        >
            <span className="font-mono text-xs text-muted-foreground">{String(index + 1).padStart(2, '0')}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={game.thumbnail}
                alt=""
                className="hidden aspect-video w-full object-cover grayscale transition duration-700 group-hover:grayscale-0 md:block"
            />
            <div className="min-w-0">
                <h3 className="font-display text-3xl leading-tight md:text-4xl">
                    {game.title}
                    {game.inDevelopment && (
                        <span className="ml-3 inline-flex translate-y-[-0.4em] items-center gap-1.5 align-middle font-sans text-xs tracking-normal text-mark italic">
                            <span className="size-1.5 rounded-full bg-mark" /> in development
                        </span>
                    )}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{game.tagline}</p>
            </div>
            <span className="hidden font-mono text-xs text-muted-foreground uppercase md:block">
                {game.genre}
                <br />
                {game.engine}
            </span>
            <span className="hidden font-mono text-xs md:block">
                v{game.build}
                <br />
                <span className="text-muted-foreground">{formatDate(game.updated)}</span>
            </span>
            <ArrowUpRight className="size-5 text-muted-foreground transition duration-500 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-mark" />
        </a>
    );
}

function Spread({ game }: { game: Game }) {
    const rows: [string, string][] = [
        ['Status', 'In Development'],
        ['Game Build', `v${game.build}`],
        ['Last updated', formatDate(game.updated)],
        ['Engine', game.engine],
        ['Players', game.players],
        ['Genre', game.genre],
    ];
    return (
        <article className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-8">
                <p className="mb-4 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">
                    Games / {game.short}
                </p>
                <h1 className="font-display text-6xl leading-[0.95] tracking-tight md:text-8xl">{game.title}</h1>
                <p className="mt-4 font-display text-2xl text-muted-foreground italic">{game.tagline}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={game.thumbnail} alt={game.title} className="mt-8 aspect-[16/8] w-full object-cover" />
                <p className="mt-2 font-mono text-[11px] text-muted-foreground">Fig. 1: the town square, build {game.build}.</p>
            </div>
            <aside className="flex flex-col gap-8 md:col-span-4 md:border-l md:border-border md:pl-8">
                <p className="text-[15px] leading-relaxed first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:leading-[0.8]">
                    {game.description} Finished Games keep their last Game Build; this one is still growing.
                </p>
                <dl className="grid">
                    {rows.map(([k, v]) => (
                        <div key={k} className="flex items-baseline justify-between border-t border-border py-2.5 text-sm">
                            <dt className="text-muted-foreground">{k}</dt>
                            <dd className={cn('font-mono text-xs', k === 'Status' && 'text-mark')}>{v}</dd>
                        </div>
                    ))}
                </dl>
                <div className="grid gap-3">
                    <Button size="lg" className="h-12 w-full">
                        Play in browser
                    </Button>
                    <div className="flex items-center justify-between">
                        <Button variant="link" className="px-0">
                            Invite Friends →
                        </Button>
                        <GameActionsMenu label="More" />
                    </div>
                </div>
                <FriendsOnline />
            </aside>
        </article>
    );
}

function Letter({ c, nested }: { c: Comment; nested?: boolean }) {
    return (
        <div className={cn('py-6', nested ? 'ml-10 border-l border-border pl-6 py-4' : 'border-t border-border')}>
            <div className="flex items-baseline justify-between gap-4">
                <p className="text-sm">
                    <span className="font-semibold tracking-[0.08em] uppercase">{c.author}</span>
                    {c.role && <span className="ml-2 font-display text-base text-muted-foreground italic">{c.role.toLowerCase()}</span>}
                </p>
                <span className="font-mono text-[11px] text-muted-foreground">{c.when}</span>
            </div>
            <p className={cn('mt-2 leading-relaxed', nested ? 'text-base' : 'font-display text-2xl leading-snug')}>
                {nested ? c.body : <>“{c.body}”</>}
            </p>
            <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
                <button className="folio-link">{c.likes} likes</button>
                <button className="folio-link">Reply</button>
            </div>
            {c.replies?.map((r) => (
                <Letter key={r.id} c={r} nested />
            ))}
        </div>
    );
}

function Heading({ n, children }: { n: string; children: React.ReactNode }) {
    return (
        <div className="mb-10 flex items-baseline gap-4 border-b border-foreground pb-3">
            <span className="font-mono text-xs text-mark">§ {n}</span>
            <h2 className="font-display text-4xl">{children}</h2>
        </div>
    );
}

export function Folio() {
    return (
        <div className="relative isolate min-h-screen">
            <div aria-hidden className="folio-grain pointer-events-none absolute inset-0 z-50" />
            <Masthead />

            <main className="mx-auto grid max-w-6xl gap-28 px-6 pt-16 pb-28">
                <section>
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
                        <div>
                            <span className="font-mono text-xs text-mark">§ 1</span>
                            <h2 className="font-display text-5xl">Index of Games</h2>
                        </div>
                        <div className="flex flex-wrap items-end gap-6">
                            <SearchField className="w-52" placeholder="Search the index" />
                            <SortSelect className="w-44" />
                        </div>
                    </div>
                    <CatalogTabs line className="mb-2" />
                    <div className="border-t border-foreground">
                        {games.map((g, i) => (
                            <IndexRow key={g.slug} game={g} index={i} />
                        ))}
                    </div>
                </section>

                <section>
                    <Heading n="2">Game page</Heading>
                    <Spread game={featured} />
                </section>

                <section className="grid gap-12 md:grid-cols-12">
                    <div className="md:col-span-8">
                        <Heading n="3">Letters</Heading>
                        {comments.map((c) => (
                            <Letter key={c.id} c={c} />
                        ))}
                        <div className="grid gap-4 border-t border-foreground pt-6">
                            <Textarea placeholder="Write a reply to this Game Build…" className="min-h-16" />
                            <div className="flex justify-end">
                                <Button>Post</Button>
                            </div>
                        </div>
                    </div>
                    <aside className="md:col-span-4">
                        <div className="sticky top-8 grid gap-4 border border-border p-6">
                            <p className="font-mono text-[11px] tracking-wide text-muted-foreground uppercase">Changelog</p>
                            {[
                                ['0.14.2', 'Shop rebalance, lobby fixes'],
                                ['0.14.1', 'New champion: Kradziej Kuba'],
                                ['0.14.0', 'Arena v2'],
                            ].map(([v, n]) => (
                                <div key={v} className="border-t border-border pt-3">
                                    <p className="font-mono text-xs">v{v}</p>
                                    <p className="font-display text-xl">{n}</p>
                                </div>
                            ))}
                        </div>
                    </aside>
                </section>

                <section>
                    <Heading n="4">Appendix: components</Heading>
                    <div className="grid gap-12 md:grid-cols-2 md:divide-x md:divide-border">
                        <div className="grid content-start gap-8 md:pr-12">
                            <ButtonsDemo />
                            <BadgesDemo />
                        </div>
                        <div className="md:pl-12">
                            <FieldsDemo />
                        </div>
                    </div>
                </section>
            </main>

            <footer className="mx-auto max-w-6xl px-6 pb-12">
                <div className="border-t border-foreground pt-6">
                    <p className="font-display text-[clamp(4rem,16vw,13rem)] leading-[0.8] tracking-tight">
                        zawo<em className="text-mark">site</em>
                    </p>
                    <div className="mt-6 flex flex-wrap justify-between gap-4 font-mono text-[11px] text-muted-foreground uppercase">
                        <span>Set in Instrument Serif &amp; Instrument Sans</span>
                        <span>No rights reserved</span>
                        <span>v{hubVersion}</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
