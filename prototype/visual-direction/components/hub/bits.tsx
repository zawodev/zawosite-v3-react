'use client';

import { Copy, ExternalLink, LogOut, MoreHorizontal, Play, Settings, Trash2, User, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { friendsOnline, initials, me } from '@/lib/data';
import { cn } from '@/lib/utils';

export function UserMenu({ className }: { className?: string }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className={cn(
                    'ring-2 ring-transparent outline-none transition hover:ring-ring focus-visible:ring-ring',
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

export function GameActionsMenu({ title }: { title: string }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-lg" aria-label="More actions" />}>
                <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-52" align="end">
                <DropdownMenuGroup>
                    <DropdownMenuLabel>{title}</DropdownMenuLabel>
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

export function FriendsOnline({ className }: { className?: string }) {
    return (
        <div className={cn('flex items-center gap-3', className)}>
            <AvatarGroup>
                {friendsOnline.map((f) => (
                    <Avatar key={f} size="sm">
                        <AvatarFallback className="text-[10px]">{f[0]!.toUpperCase()}</AvatarFallback>
                    </Avatar>
                ))}
                <AvatarGroupCount className="size-6 text-[10px]">+3</AvatarGroupCount>
            </AvatarGroup>
            <span className="text-sm text-muted-foreground">7 Friends online</span>
        </div>
    );
}

export function PlainSelect({
    items,
    value,
    onValueChange,
    label,
    className,
}: {
    items: { label: string; value: string }[];
    value: string;
    onValueChange: (v: string) => void;
    label: string;
    className?: string;
}) {
    return (
        <Select items={items} value={value} onValueChange={(v) => onValueChange(String(v))}>
            <SelectTrigger className={cn('w-44', className)} aria-label={label}>
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                {items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                        {item.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

// shape, radius and border come from the variant skin in globals.css, keyed on these hub-* classes
export function Tag({ children, tone, className }: { children: React.ReactNode; tone?: 'red' | 'plain'; className?: string }) {
    return (
        <span data-tone={tone} className={cn('hub-tag inline-flex items-center gap-1.5 leading-5', className)}>
            {children}
        </span>
    );
}
