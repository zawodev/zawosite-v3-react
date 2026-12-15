import { useTranslations } from 'next-intl';
import { type GameSummary, listFeaturedGames } from '@/api/generated';
import { Link } from '@/i18n/navigation';
import { GameSummaryTile } from './game-summary-tile';
import { SectionHeading } from './section-heading';

// fetching stays out of the rendering part, which needs hooks and so cannot be async
export async function FeaturedGames() {
    const { data: games } = await listFeaturedGames();
    return <Featured games={games} />;
}

// the grid's numbers are in lib/tile-layout.ts, which the publisher's crop preview reads: change them together
function Featured({ games }: { games: GameSummary[] }) {
    const t = useTranslations('HomePage');
    const [large, ...small] = games;

    return (
        <section
            aria-label={t('featured')}
            className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-6"
        >
            <SectionHeading
                aside={
                    <Link href="/games" className="underline-offset-4 hover:underline">
                        {t('allGames')} <span aria-hidden>→</span>
                    </Link>
                }
            >
                {t('featured')}
            </SectionHeading>
            {large ? (
                <ul className="grid gap-3 lg:grid-cols-[2fr_1fr_1fr]">
                    <li className="lg:row-span-2">
                        <GameSummaryTile
                            game={large}
                            // the API lists the Featured Games first, so a featured large tile is the Featured Game
                            featured={large.featuredPosition !== null}
                            headingLevel="h3"
                            size="large"
                        />
                    </li>
                    {small.map((game) => (
                        <li key={game.slug}>
                            <GameSummaryTile game={game} headingLevel="h3" />
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-lg text-muted-foreground">{t('empty')}</p>
            )}
        </section>
    );
}
