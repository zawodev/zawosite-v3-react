'use client';

// shared kitchen-sink pieces: plain shadcn/ui primitives, so each style's tokens and skin do the talking
import {
    Bell,
    Copy,
    ExternalLink,
    Gamepad2,
    LogOut,
    MoreHorizontal,
    Play,
    Search,
    Settings,
    Trash2,
    User,
    Users,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { friendsOnline, games, initials, me } from '@/lib/data';
import { cn } from '@/lib/utils';

export function ButtonsDemo({ className }: { className?: string }) {
    return (
        <div className={cn('flex flex-wrap items-center gap-3', className)}>
            <Button>
                <Play data-icon="inline-start" /> Play
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">
                <Trash2 data-icon="inline-start" /> Delete
            </Button>
            <Button variant="link">Link</Button>
            <Tooltip>
                <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Notifications" />}>
                    <Bell />
                </TooltipTrigger>
                <TooltipContent>Notifications</TooltipContent>
            </Tooltip>
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
        </div>
    );
}

const sortItems = [
    { label: 'Recently updated', value: 'updated' },
    { label: 'Title A–Z', value: 'title' },
    { label: 'Engine', value: 'engine' },
];

export function SortSelect({ className }: { className?: string }) {
    return (
        <Select items={sortItems} defaultValue="updated">
            <SelectTrigger className={cn('w-48', className)} aria-label="Sort Games">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {sortItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                        {item.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

export function SearchField({ className, placeholder = 'Search Games' }: { className?: string; placeholder?: string }) {
    return (
        <div className={cn('relative', className)}>
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder={placeholder} className="pl-8" />
        </div>
    );
}

export function FieldsDemo({ className }: { className?: string }) {
    return (
        <div className={cn('grid gap-5 sm:grid-cols-2', className)}>
            <div className="grid gap-2">
                <Label htmlFor="display-name">Display name</Label>
                <Input id="display-name" defaultValue="zawodev" />
            </div>
            <div className="grid gap-2">
                <Label>Sort by</Label>
                <SortSelect className="w-full" />
            </div>
            <div className="grid gap-2 sm:col-span-2">
                <Label htmlFor="bug">Report a bug</Label>
                <Textarea id="bug" placeholder="What happened, and in which Game Build?" />
            </div>
            <label className="flex items-center gap-2.5 text-sm">
                <Checkbox defaultChecked /> Notify me about new Game Builds
            </label>
            <label className="flex items-center gap-2.5 text-sm">
                <Switch defaultChecked /> Show archived Games
            </label>
        </div>
    );
}

export function GameActionsMenu({ label = 'Game actions' }: { label?: string }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" />}>
                <MoreHorizontal data-icon="inline-start" /> {label}
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>Wielki Turniej Zawodowców</DropdownMenuLabel>
                    <DropdownMenuItem>
                        <Play /> Play
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <Copy /> Copy link
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                        <ExternalLink /> Open full screen
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                    <Trash2 /> Hide from catalog
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function UserMenu({ className, square }: { className?: string; square?: boolean }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className={cn(
                    'rounded-full outline-none ring-2 ring-transparent transition hover:ring-ring focus-visible:ring-ring',
                    square && 'rounded-none',
                    className,
                )}
                aria-label="User menu"
            >
                <Avatar>
                    <AvatarFallback className="bg-primary text-primary-foreground">{initials(me.name)}</AvatarFallback>
                </Avatar>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>
                        <span className="block text-sm font-semibold text-foreground">{me.name}</span>
                        <span className="text-xs">Admin</span>
                    </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                    <User /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Users /> Friends
                </DropdownMenuItem>
                <DropdownMenuItem>
                    <Settings /> Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">
                    <LogOut /> Sign out
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function CatalogTabs({ className, line }: { className?: string; line?: boolean }) {
    const inDev = games.filter((g) => g.inDevelopment).length;
    return (
        <Tabs defaultValue="all" className={className}>
            <TabsList variant={line ? 'line' : 'default'}>
                <TabsTrigger value="all">All · {games.length}</TabsTrigger>
                <TabsTrigger value="dev">In Development · {inDev}</TabsTrigger>
                <TabsTrigger value="done">Finished · {games.length - inDev}</TabsTrigger>
            </TabsList>
            <TabsContent value="all" className="sr-only">
                All Games
            </TabsContent>
        </Tabs>
    );
}

export function BadgesDemo({ className }: { className?: string }) {
    return (
        <div className={cn('flex flex-wrap items-center gap-2', className)}>
            <Badge>In Development</Badge>
            <Badge variant="secondary">Multiplayer</Badge>
            <Badge variant="outline">Godot 4.5</Badge>
            <Badge variant="outline">Unity 2022</Badge>
            <Badge variant="destructive">Build failed</Badge>
            <Badge variant="secondary">
                <Gamepad2 /> 5 Games
            </Badge>
        </div>
    );
}

export function FriendsOnline({ className }: { className?: string }) {
    return (
        <div className={cn('flex items-center gap-3', className)}>
            <AvatarGroup>
                {friendsOnline.map((f) => (
                    <Avatar key={f}>
                        <AvatarFallback>{f[0]!.toUpperCase()}</AvatarFallback>
                    </Avatar>
                ))}
                <AvatarGroupCount>+3</AvatarGroupCount>
            </AvatarGroup>
            <span className="text-sm text-muted-foreground">7 Friends online</span>
        </div>
    );
}
