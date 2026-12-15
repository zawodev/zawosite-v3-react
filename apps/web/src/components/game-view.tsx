import { useFormatter, useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import type { GameDetail, GameSummary } from '@/api/generated';
import { inHubLanguage } from '@/lib/bilingual';
import { engineLabel } from '@/lib/game-format';
import { ControlIcon } from './control-icon';
import { GamePlayer } from './game-player';
import { GameSummaryTile } from './game-summary-tile';
import { Markdown } from './markdown';
import { SectionHeading } from './section-heading';
import { Tag } from './tag';

const moreGamesShown = 4;

export function GameView({
    game,
    moreGames,
    src,
    startedBefore,
}: {
    game: GameDetail;
    // other Games to offer under this one; the first few are shown
    moreGames: GameSummary[];
    src: string;
    startedBefore: boolean;
}) {
    const t = useTranslations('GamePage');
    const tTag = useTranslations('Tag');
    const locale = useLocale();
    const format = useFormatter();
    const title = inHubLanguage(game.title, locale);
    const date = (iso: string) => format.dateTime(new Date(iso), { dateStyle: 'long' });
    const more = moreGames.slice(0, moreGamesShown);

    return (
        <article className="mx-auto flex max-w-7xl flex-col gap-12 px-6 py-10">
            <div>
                <GamePlayer
                    slug={game.slug}
                    title={title}
                    thumbnail={game.thumbnail}
                    src={src}
                    aspectRatio={game.aspectRatio}
                    startedBefore={startedBefore}
                />
            </div>

            <div className="grid gap-10 lg:grid-cols-[2fr_1fr]">
                <div className="flex flex-col gap-5">
                    {(game.inDevelopment || game.tags.length > 0) && (
                        <div className="flex flex-wrap gap-1.5">
                            {game.inDevelopment && <Tag tone="red">{tTag('inDevelopment')}</Tag>}
                            {game.tags.map((gameTag) => (
                                <Tag key={gameTag.id}>{inHubLanguage(gameTag.name, locale)}</Tag>
                            ))}
                        </div>
                    )}
                    <h1 className="font-heading text-5xl font-bold tracking-tight">{title}</h1>
                    <Markdown>{inHubLanguage(game.description, locale)}</Markdown>
                </div>

                <aside className="flex flex-col gap-8">
                    <dl className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-4 text-sm">
                        <Fact label={t('engine')}>{engineLabel(game.currentBuild)}</Fact>
                        <Fact label={t('version')}>
                            <span className="font-mono">{game.currentBuild.version}</span>
                            <span className="text-muted-foreground">
                                {' · '}
                                {date(game.currentBuild.publishedAt)}
                            </span>
                        </Fact>
                        {game.controls.length > 0 && (
                            <Fact label={t('controls')}>
                                <ul aria-label={t('controls')} className="flex flex-wrap gap-1.5">
                                    {game.controls.map((control) => (
                                        <li key={control}>
                                            <ControlIcon control={control} />
                                        </li>
                                    ))}
                                </ul>
                            </Fact>
                        )}
                        <Fact label={t('languages')}>
                            {game.languages.length > 0 ? (
                                <span className="font-mono font-semibold">
                                    {game.languages.map((code) => code.toUpperCase()).join(' / ')}
                                </span>
                            ) : (
                                <span className="text-muted-foreground">{t('noText')}</span>
                            )}
                        </Fact>
                    </dl>

                    <div className="flex flex-col gap-3">
                        <h2 className="font-heading text-lg font-bold tracking-tight">
                            {t('history')}
                        </h2>
                        <ol aria-label={t('history')} className="flex flex-col text-sm">
                            {game.builds.map((build) => (
                                <li
                                    key={build.id}
                                    className="flex justify-between gap-4 border-b border-border py-2 last:border-b-0"
                                >
                                    <span className="font-mono">{build.version}</span>
                                    <time
                                        dateTime={build.publishedAt}
                                        className="text-muted-foreground"
                                    >
                                        {date(build.publishedAt)}
                                    </time>
                                </li>
                            ))}
                        </ol>
                    </div>
                </aside>
            </div>

            {more.length > 0 && (
                <section aria-label={t('more')} className="flex flex-col gap-4">
                    <SectionHeading>{t('more')}</SectionHeading>
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {more.map((other) => (
                            <li key={other.slug}>
                                <GameSummaryTile game={other} headingLevel="h3" />
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </article>
    );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
    return (
        <>
            <dt className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
                {label}
            </dt>
            <dd>{children}</dd>
        </>
    );
}
