import type { PrismaClient } from '../../db.ts';
import type { Prisma } from '../../generated/prisma/client.ts';
import { bilingual } from '../../shared/bilingual.ts';
import type { Control } from './controls.ts';
import type { GameDetail, GameSummary } from './games.schemas.ts';

const summaryInclude = {
    currentBuild: true,
    tags: { orderBy: { nameEn: 'asc' } },
} satisfies Prisma.GameInclude;

const detailInclude = {
    ...summaryInclude,
    builds: { orderBy: [{ publishedAt: 'desc' }, { id: 'asc' }] },
} satisfies Prisma.GameInclude;

type GameWithSummary = Prisma.GameGetPayload<{ include: typeof summaryInclude }>;
type GameWithDetail = Prisma.GameGetPayload<{ include: typeof detailInclude }>;
type GameBuildRecord = GameWithDetail['builds'][number];

// a Game is listed once it has a current Game Build, which Publishing gives it in the same step
const listed = { currentBuildId: { not: null } } satisfies Prisma.GameWhereInput;

export function gamesRepository(prisma: PrismaClient) {
    return {
        async list(): Promise<GameSummary[]> {
            const games = await prisma.game.findMany({
                where: listed,
                include: summaryInclude,
                orderBy: [{ currentBuild: { publishedAt: 'desc' } }, { slug: 'asc' }],
            });
            return games.map(toSummary);
        },

        async find(slug: string): Promise<GameDetail | null> {
            const game = await prisma.game.findFirst({
                where: { ...listed, slug },
                include: detailInclude,
            });
            return game && toDetail(game);
        },
    };
}

function toSummary(game: GameWithSummary): GameSummary {
    return {
        slug: game.slug,
        title: bilingual(game.titleEn, game.titlePl),
        inDevelopment: game.inDevelopment,
        thumbnail: game.thumbnail,
        featuredPosition: game.featuredPosition,
        tags: game.tags.map((tag) => ({ id: tag.id, name: bilingual(tag.nameEn, tag.namePl) })),
        currentBuild: toBuildSummary(game.currentBuild!),
    };
}

function toDetail(game: GameWithDetail): GameDetail {
    return {
        ...toSummary(game),
        description: bilingual(game.descriptionEn, game.descriptionPl),
        aspectRatio: { width: game.aspectWidth, height: game.aspectHeight },
        // only the publish endpoint writes them, and it validates against the same list
        controls: game.controls as Control[],
        languages: game.languages,
        builds: game.builds.map(toBuildSummary),
    };
}

function toBuildSummary(build: GameBuildRecord) {
    return {
        id: build.id,
        version: build.version,
        engine: build.engine,
        engineVersion: build.engineVersion,
        publishedAt: build.publishedAt.toISOString(),
    };
}
