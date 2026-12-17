import { useTranslations } from 'next-intl';
import { type GameSummary, listGames } from '@/api/generated';
import { GameSummaryTile } from './game-summary-tile';

// fetching stays out of the rendering part, which needs hooks and so cannot be async
export async function GamesCatalog() {
    const { data: games } = await listGames();
    return <Catalog games={games} />;
}

function Catalog({ games }: { games: GameSummary[] }) {
    const t = useTranslations('GamesPage');
    const featured = featuredGame(games);

    return (
        <section className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-12">
            <div className="flex items-end justify-between gap-4">
                <h1 className="font-heading text-5xl font-bold tracking-tight">{t('title')}</h1>
                <p className="font-mono text-xs text-muted-foreground">
                    {t('count', { count: games.length })}
                </p>
            </div>
            {games.length === 0 ? (
                <p className="text-lg text-muted-foreground">{t('empty')}</p>
            ) : (
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {games.map((game) => (
                        <li key={game.slug}>
                            <GameSummaryTile
                                game={game}
                                featured={game === featured}
                                headingLevel="h2"
                            />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

// the Featured Game is the first of the Featured Games (CONTEXT.md)
function featuredGame(games: GameSummary[]): GameSummary | undefined {
    return games
        .filter((game) => game.featuredPosition !== null)
        .toSorted((a, b) => a.featuredPosition! - b.featuredPosition!)[0];
}
