import { useLocale, useTranslations } from 'next-intl';
import type { ComponentProps } from 'react';
import type { GameSummary } from '@/api/generated';
import { inHubLanguage } from '@/lib/bilingual';
import { engineLabel } from '@/lib/game-format';
import { GameTile } from './game-tile';
import { Tag } from './tag';

// a Game's tile wherever Games are listed, linking to its Game page
export function GameSummaryTile({
    game,
    featured = false,
    headingLevel,
    size,
}: {
    game: GameSummary;
    featured?: boolean;
    headingLevel: 'h2' | 'h3';
    size?: ComponentProps<typeof GameTile>['size'];
}) {
    const locale = useLocale();
    const tTag = useTranslations('Tag');
    const build = game.currentBuild;

    return (
        <GameTile
            href={`/games/${game.slug}`}
            title={inHubLanguage(game.title, locale)}
            thumbnail={game.thumbnail}
            headingLevel={headingLevel}
            size={size}
            meta={`${engineLabel(build)} · ${build.version}`}
            tags={
                <>
                    {featured && <Tag tone="yellow">{tTag('featured')}</Tag>}
                    {game.inDevelopment && <Tag tone="red">{tTag('inDevelopment')}</Tag>}
                    {game.tags.map((gameTag) => (
                        <Tag key={gameTag.id}>{inHubLanguage(gameTag.name, locale)}</Tag>
                    ))}
                </>
            }
        />
    );
}
