import type { Metadata } from 'next';
import { hasLocale, useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { GameTile } from '@/components/game-tile';
import { LanguageSwitcher } from '@/components/language-switcher';
import { SectionHeading } from '@/components/section-heading';
import { Tag } from '@/components/tag';
import { ThemeSwitcher } from '@/components/theme-switcher';
import { Button } from '@/components/ui/button';
import { routing } from '@/i18n/routing';
import { type Theme, themes } from '@/lib/theme';

export const metadata: Metadata = {
    robots: { index: false, follow: false },
};

// sample Games, shaped like the catalog; real ones arrive with the catalog ticket
const games = [
    { slug: 'wtz', title: 'Wielki Turniej Zawodowców', meta: ['Godot 4.5', '0.14.2'] },
    { slug: 'full-life', title: 'Full Life: Steal Piwo', meta: ['Unity 2022', '1.0.3'] },
    { slug: 'ping-pong-in-space', title: 'Ping Pong in SPACE!', meta: ['Unity 2022', '1.1.0'] },
    { slug: 'the-last-raccoon', title: 'The Last Raccoon', meta: ['Unity 2022', '1.0.0'] },
    { slug: 'cleaning-time', title: 'Cleaning Time!', meta: ['Unity 2022', '1.2.1'] },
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
            <h2 className="font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
                {t(theme)}
            </h2>
            {children}
        </div>
    );
}

function ThemePanel({ theme }: { theme: Theme }) {
    const t = useTranslations('Showcase');
    const tag = useTranslations('Tag');
    const [featured, ...rest] = games;
    // every tone over a different thumbnail, to check the rim keeps tags readable on any picture
    const sampleTags = [
        <Tag key="plain">{t('samples.rpg')}</Tag>,
        <Tag key="red" tone="red">
            {tag('inDevelopment')}
        </Tag>,
        <Tag key="yellow" tone="yellow">
            {tag('featured')}
        </Tag>,
        <Tag key="card">{t('samples.cardGame')}</Tag>,
    ];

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
                <Tag>{t('samples.rpg')}</Tag>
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
            <SectionHeading as="h3" aside={t('samples.count', { count: games.length })}>
                {t('samples.heading')}
            </SectionHeading>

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
                {rest.map((game, index) => (
                    <GameTile
                        key={game.slug}
                        href={`/games/${game.slug}`}
                        title={game.title}
                        meta={game.meta}
                        thumbnail={`/showcase/${game.slug}.jpg`}
                        tags={sampleTags[index]}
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
            <div className="flex flex-col gap-6">
                {themes.map((theme) => (
                    <ThemePanel key={theme} theme={theme} />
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
