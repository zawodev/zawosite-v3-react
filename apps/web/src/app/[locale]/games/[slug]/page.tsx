import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { GameView } from '@/components/game-view';
import { routing } from '@/i18n/routing';
import { gameMetadata } from '@/lib/game-metadata';
import { loadGame, loadMoreGames } from '@/lib/game-page-data';
import { publicOrigins } from '@/lib/origins';
import { parseStartedGames, startedGamesCookie } from '@/lib/started-games';

async function origins() {
    return publicOrigins(process.env['PUBLIC_DOMAIN'], (await headers()).get('x-forwarded-proto'));
}

export async function generateMetadata({
    params,
}: PageProps<'/[locale]/games/[slug]'>): Promise<Metadata> {
    const { locale, slug } = await params;
    if (!hasLocale(routing.locales, locale)) return {};
    const game = await loadGame(slug);
    if (!game) return {};

    return gameMetadata(game, locale, (await origins()).hub);
}

export default async function GamePage({ params }: PageProps<'/[locale]/games/[slug]'>) {
    const { locale, slug } = await params;
    if (!hasLocale(routing.locales, locale)) notFound();
    setRequestLocale(locale);

    const game = await loadGame(slug);
    if (!game) notFound();
    const [moreGames, { play }, cookieStore] = await Promise.all([
        loadMoreGames(slug),
        origins(),
        cookies(),
    ]);

    return (
        <GameView
            game={game}
            moreGames={moreGames}
            src={`${play}/${game.slug}/${game.currentBuild.id}/`}
            startedBefore={parseStartedGames(cookieStore.get(startedGamesCookie)?.value).includes(
                game.slug,
            )}
        />
    );
}
