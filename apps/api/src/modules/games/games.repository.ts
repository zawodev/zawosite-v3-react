import type { PrismaClient } from '../../db.ts';
import type { Prisma } from '../../generated/prisma/client.ts';
import { bilingual } from '../../shared/bilingual.ts';
import type { GameSummary } from './games.schemas.ts';

const summaryInclude = {
    currentBuild: true,
    tags: { orderBy: { nameEn: 'asc' } },
} satisfies Prisma.GameInclude;

type GameWithSummary = Prisma.GameGetPayload<{ include: typeof summaryInclude }>;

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
    };
}

function toSummary(game: GameWithSummary): GameSummary {
    const build = game.currentBuild!;
    return {
        slug: game.slug,
        title: bilingual(game.titleEn, game.titlePl),
        inDevelopment: game.inDevelopment,
        thumbnail: game.thumbnail,
        featuredPosition: game.featuredPosition,
        tags: game.tags.map((tag) => ({ id: tag.id, name: bilingual(tag.nameEn, tag.namePl) })),
        currentBuild: {
            id: build.id,
            version: build.version,
            engine: build.engine,
            engineVersion: build.engineVersion,
            publishedAt: build.publishedAt.toISOString(),
        },
    };
}
