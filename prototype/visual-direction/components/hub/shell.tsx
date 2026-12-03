'use client';

import { createContext, useContext } from 'react';
import Link from 'next/link';
import { Bell, Search, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { Switcher } from '@/components/switcher';
import { UserMenu } from '@/components/hub/bits';
import { games, hubVersion } from '@/lib/data';
import type { StyleKey } from '@/lib/styles';

// carries ?style=&theme= across in-app links so navigation keeps the palette under review
const QueryContext = createContext('');

export function HubLink({ href, ...props }: React.ComponentProps<typeof Link> & { href: string }) {
    const query = useContext(QueryContext);
    return <Link href={`${href}${query}`} {...props} />;
}

function Header() {
    const query = useContext(QueryContext);
    return (
        <header className="hub-header sticky top-0 z-40 w-full bg-background">
            <div className="hub-stripe" />
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
                <div className="flex items-center gap-6">
                    <HubLink href="/" className="hub-wordmark text-xl">
                        zawosite<span className="hub-dot" />
                    </HubLink>
                    <NavigationMenu>
                        <NavigationMenuList className="gap-1">
                            <NavigationMenuItem>
                                <NavigationMenuTrigger className="bg-transparent text-sm">games</NavigationMenuTrigger>
                                <NavigationMenuContent>
                                    <ul className="grid w-[26rem] grid-cols-2 gap-1 p-1">
                                        {games.map((g) => (
                                            <li key={g.slug}>
                                                <NavigationMenuLink
                                                    href={`/games/${g.slug}${query}`}
                                                    className="flex items-start gap-3 p-2"
                                                >
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img src={g.thumbnail} alt="" className="h-9 w-14 rounded-sm object-cover" />
                                                    <span className="grid gap-0.5">
                                                        <span className="text-sm leading-tight font-medium">{g.short}</span>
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
                    <button className="mr-2 hidden h-9 w-60 items-center gap-2 rounded-md border border-border px-3 text-sm text-muted-foreground transition hover:border-foreground/30 md:flex">
                        <Search className="size-4" /> Search Games
                        <kbd className="ml-auto rounded border border-border bg-background px-1.5 font-mono text-[10px]">
                            Ctrl K
                        </kbd>
                    </button>
                    <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
                        <Bell />
                        <span className="hub-live absolute top-2 right-2" />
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

function Footer() {
    return (
        <footer className="relative mt-8 border-t border-border">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-xs text-muted-foreground">
                <span className="flex items-center gap-2">
                    <span className="hub-wordmark text-sm text-foreground">
                        zawosite<span className="hub-dot" />
                    </span>
                    <span className="opacity-50">·</span> small games, made for Friends · no rights reserved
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
                <span className="hub-num font-mono">v{hubVersion}</span>
            </div>
        </footer>
    );
}

export function Shell({
    style,
    theme,
    shot,
    children,
}: {
    style: StyleKey;
    theme: 'light' | 'dark';
    shot: boolean;
    children: React.ReactNode;
}) {
    const query = `?style=${style}&theme=${theme}${shot ? '&shot=1' : ''}`;
    return (
        <QueryContext.Provider value={query}>
            <div className="relative isolate min-h-screen overflow-x-clip">
                <Header />
                {children}
                <Footer />
            </div>
            {!shot && <Switcher current={style} theme={theme} />}
        </QueryContext.Provider>
    );
}
