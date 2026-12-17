import { Gamepad2, Hand, Keyboard, type LucideIcon, Mouse, Move, Space } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Control } from '@/api/generated';

// keyed by every Control, so one the API adds fails the typecheck until it has an icon here
const icons: Record<Control, LucideIcon | 'wasd'> = {
    wasd: 'wasd',
    arrows: Move,
    space: Space,
    keyboard: Keyboard,
    mouse: Mouse,
    touch: Hand,
    gamepad: Gamepad2,
};

// Controls are icons with no text to translate (ADR-0013); the label is for screen readers and the tooltip
export function ControlIcon({ control }: { control: Control }) {
    const t = useTranslations('Controls');
    const Icon = icons[control];

    return (
        <span
            role="img"
            aria-label={t(control)}
            title={t(control)}
            className="inline-flex h-9 min-w-9 items-center justify-center border border-border px-2"
        >
            {Icon === 'wasd' ? (
                // no icon set draws WASD, and the letters are the same in every language
                <span aria-hidden className="font-mono text-xs font-bold tracking-widest">
                    WASD
                </span>
            ) : (
                <Icon aria-hidden className="size-5" />
            )}
        </span>
    );
}
