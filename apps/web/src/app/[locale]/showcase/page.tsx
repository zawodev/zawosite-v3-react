import type { Metadata } from 'next';
import { hasLocale, useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { GameTile, type TileFrame } from '@/components/game-tile';
import { LanguageSwitcher } from '@/components/language-switcher';
import { SectionHeading, type HeadingMarker } from '@/components/section-heading';
import { Stripe, type StripeVariant } from '@/components/stripe';
import { Tag, type TagShape } from '@/components/tag';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { Button } from '@/components/ui/button';
import { routing } from '@/i18n/routing';
import { type Theme, themes } from '@/lib/theme';

export const metadata: Metadata = {
    robots: { index: false, follow: false },
};

// sample Games, shaped like the catalog; real ones arrive with the catalog ticket
const games = [
    { slug: 'wtz', title: 'Wielki Turniej Zawodowców', meta: 'Godot 4.5 · 0.14.2' },
    { slug: 'full-life', title: 'Full Life: Steal Piwo', meta: 'Unity 2022 · 1.0.3' },
    { slug: 'ping-pong-in-space', title: 'Ping Pong in SPACE!', meta: 'Unity 2022 · 1.1.0' },
    { slug: 'the-last-raccoon', title: 'The Last Raccoon', meta: 'Unity 2022 · 1.0.0' },
    { slug: 'cleaning-time', title: 'Cleaning Time!', meta: 'Unity 2022 · 1.2.1' },
] as const;

const swatches = [
    'background',
    'card',
    'secondary',
    'muted-foreground',
    'foreground',
    'primary',
    'mark',
    'club-yellow',
    'club-orange',
    'club-red',
] as const;

function Panel({ theme, children }: { theme: Theme; children: ReactNode }) {
    const t = useTranslations('Showcase');
    return (
        <div
            data-theme={theme}
            className="flex flex-col gap-4 border border-border bg-background p-6 text-foreground"
        >
            <p className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                {t(theme)}
            </p>
            {children}
        </div>
    );
}

// one option rendered in both themes, side by side
function Option({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-2">
            <p className="text-sm font-medium">{label}</p>
            <div className="grid gap-3 md:grid-cols-2">
                {themes.map((theme) => (
                    <div
                        key={theme}
                        data-theme={theme}
                        className="border border-border bg-background p-4 text-foreground"
                    >
                        {children}
                    </div>
                ))}
            </div>
        </div>
    );
}

function Decisions() {
    const t = useTranslations('Showcase');
    const tag = useTranslations('Tag');
    const stripes = [
        ['scarf', 'scarf'],
        ['scarf-bold', 'scarfBold'],
        ['bands', 'bands'],
    ] as const satisfies readonly (readonly [StripeVariant, string])[];
    const frames = ['plain', 'sticker', 'rounded'] as const satisfies readonly TileFrame[];
    const markers = ['triangle', 'eyebrow', 'bar'] as const satisfies readonly HeadingMarker[];
    const shapes = ['swallowtail', 'flag', 'chip'] as const satisfies readonly TagShape[];

    return (
        <section className="flex flex-col gap-10">
            <div>
                <h2 className="font-heading text-3xl font-bold tracking-tight">
                    {t('decisions.title')}
                </h2>
                <p className="mt-2 text-muted-foreground">{t('decisions.intro')}</p>
            </div>

            <div className="flex flex-col gap-5">
                <h3 className="text-lg font-semibold">{t('options.stripe.title')}</h3>
                {stripes.map(([variant, key]) => (
                    <Option key={variant} label={t(`options.stripe.${key}`)}>
                        <Stripe variant={variant} />
                        <div className="mt-3 h-6 w-40 bg-muted" />
                    </Option>
                ))}
            </div>

            <div className="flex flex-col gap-5">
                <h3 className="text-lg font-semibold">{t('options.tile.title')}</h3>
                {frames.map((frame) => (
                    <Option key={frame} label={t(`options.tile.${frame}`)}>
                        <div className="grid grid-cols-2 gap-3">
                            {games.slice(1, 3).map((game) => (
                                <GameTile
                                    key={game.slug}
                                    href={`/games/${game.slug}`}
                                    title={game.title}
                                    meta={game.meta}
                                    thumbnail={`/showcase/${game.slug}.jpg`}
                                    frame={frame}
                                />
                            ))}
                        </div>
                    </Option>
                ))}
            </div>

            <div className="flex flex-col gap-5">
                <h3 className="text-lg font-semibold">{t('options.heading.title')}</h3>
                {markers.map((marker) => (
                    <Option key={marker} label={t(`options.heading.${marker}`)}>
                        <SectionHeading
                            marker={marker}
                            eyebrow={t('samples.eyebrow')}
                            aside={t('samples.count')}
                        >
                            {t('samples.heading')}
                        </SectionHeading>
                    </Option>
                ))}
            </div>

            <div className="flex flex-col gap-5">
                <h3 className="text-lg font-semibold">{t('options.tag.title')}</h3>
                {shapes.map((shape) => (
                    <Option key={shape} label={t(`options.tag.${shape}`)}>
                        <div className="flex flex-wrap gap-2">
                            <Tag shape={shape} tone="yellow">
                                {tag('featured')}
                            </Tag>
                            <Tag shape={shape} tone="red">
                                {tag('inDevelopment')}
                            </Tag>
                            <Tag shape={shape}>{t('samples.multiplayer')}</Tag>
                        </div>
                    </Option>
                ))}
            </div>
        </section>
    );
}

function Catalog({ theme }: { theme: Theme }) {
    const t = useTranslations('Showcase');
    const tag = useTranslations('Tag');
    const [featured, ...rest] = games;

    return (
        <Panel theme={theme}>
            <h3 className="text-sm font-semibold text-muted-foreground">{t('sections.palette')}</h3>
            <div className="grid grid-cols-5 gap-2 lg:grid-cols-10">
                {swatches.map((swatch) => (
                    <div key={swatch} className="flex flex-col gap-1">
                        <div
                            className="h-10 border border-border"
                            style={{ background: `var(--${swatch})` }}
                        />
                        <span className="font-mono text-[10px] text-muted-foreground">
                            {swatch}
                        </span>
                    </div>
                ))}
            </div>

            <h3 className="mt-4 text-sm font-semibold text-muted-foreground">
                {t('sections.typography')}
            </h3>
            <p className="font-heading text-4xl font-bold tracking-tight">{t('samples.display')}</p>
            <p className="max-w-prose">{t('samples.body')}</p>
            <p className="font-mono text-xs text-muted-foreground">{t('samples.mono')}</p>

            <h3 className="mt-4 text-sm font-semibold text-muted-foreground">
                {t('sections.buttons')}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
                <Button size="lg">{t('samples.play')}</Button>
                <Button>{t('samples.play')}</Button>
                <Button variant="outline">{t('samples.gamePage')}</Button>
                <Button variant="secondary">{t('samples.retry')}</Button>
                <Button variant="ghost">{t('samples.gamePage')}</Button>
                <Button disabled>{t('samples.disabled')}</Button>
            </div>

            <h3 className="mt-4 text-sm font-semibold text-muted-foreground">
                {t('sections.tags')}
            </h3>
            <div className="flex flex-wrap gap-2">
                <Tag tone="yellow">{tag('featured')}</Tag>
                <Tag tone="red">{tag('inDevelopment')}</Tag>
                <Tag>{t('samples.multiplayer')}</Tag>
                <Tag>{t('samples.cardGame')}</Tag>
            </div>

            <h3 className="mt-4 text-sm font-semibold text-muted-foreground">
                {t('sections.switchers')}
            </h3>
            <div className="flex gap-2">
                <LanguageSwitcher />
                <ThemeSwitcher theme={theme} />
            </div>

            <h3 className="mt-4 text-sm font-semibold text-muted-foreground">
                {t('sections.headings')}
            </h3>
            <SectionHeading aside={t('samples.count')}>{t('samples.heading')}</SectionHeading>

            <h3 className="mt-4 text-sm font-semibold text-muted-foreground">
                {t('sections.tiles')}
            </h3>
            <div className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr]">
                <div className="lg:row-span-2">
                    <GameTile
                        href={`/games/${featured.slug}`}
                        title={featured.title}
                        meta={featured.meta}
                        thumbnail={`/showcase/${featured.slug}.jpg`}
                        size="large"
                        tags={
                            <>
                                <Tag tone="yellow">{tag('featured')}</Tag>
                                <Tag tone="red">{tag('inDevelopment')}</Tag>
                            </>
                        }
                    />
                </div>
                {rest.map((game) => (
                    <GameTile
                        key={game.slug}
                        href={`/games/${game.slug}`}
                        title={game.title}
                        meta={game.meta}
                        thumbnail={`/showcase/${game.slug}.jpg`}
                    />
                ))}
            </div>
        </Panel>
    );
}

function Content() {
    const t = useTranslations('Showcase');
    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-16 px-6 py-12">
            <div>
                <h1 className="font-heading text-5xl font-bold tracking-tight">{t('title')}</h1>
                <p className="mt-3 text-lg text-muted-foreground">{t('intro')}</p>
            </div>
            <Decisions />
            <div className="flex flex-col gap-6">
                {themes.map((theme) => (
                    <Catalog key={theme} theme={theme} />
                ))}
            </div>
        </div>
    );
}

export default async function ShowcasePage({ params }: PageProps<'/[locale]/showcase'>) {
    const { locale } = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);

    return <Content />;
}
