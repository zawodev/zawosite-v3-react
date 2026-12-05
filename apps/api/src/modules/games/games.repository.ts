import type { PrismaClient } from '../../db.ts';
import type { Prisma } from '../../generated/prisma/client.ts';
import { isControl } from './controls.ts';
import type {
    GameDetail,
    GameSummary,
    NewGame,
    NewGameBuild,
    NewTag,
    Tag,
} from './games.schemas.ts';

const summaryInclude = {
    currentBuild: true,
    tags: { orderBy: { nameEn: 'asc' } },
} satisfies Prisma.GameInclude;

const detailInclude = {
    ...summaryInclude,
    builds: { orderBy: [{ publishedAt: 'desc' }, { id: 'asc' }] },
} satisfies Prisma.GameInclude;

type GameSummaryRow = Prisma.GameGetPayload<{ include: typeof summaryInclude }>;
type GameDetailRow = Prisma.GameGetPayload<{ include: typeof detailInclude }>;
type GameBuildRecord = GameDetailRow['builds'][number];
type TagRow = GameSummaryRow['tags'][number];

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

        async listTags(): Promise<Tag[]> {
            const tags = await prisma.tag.findMany({ orderBy: [{ nameEn: 'asc' }, { id: 'asc' }] });
            return tags.map(toTag);
        },

        // two names that differ only in letter case would read as one Tag on a tile
        async tagNamed(nameEn: string): Promise<boolean> {
            const count = await prisma.tag.count({
                where: { nameEn: { equals: nameEn.trim(), mode: 'insensitive' } },
            });
            return count > 0;
        },

        async createTag(tag: NewTag): Promise<Tag> {
            const created = await prisma.tag.create({
                data: { nameEn: tag.name.en.trim(), namePl: tag.name.pl?.trim() ?? null },
            });
            return toTag(created);
        },

        async exists(slug: string): Promise<boolean> {
            return (await prisma.game.count({ where: { slug } })) > 0;
        },

        async tagsExist(ids: number[]): Promise<boolean> {
            const unique = [...new Set(ids)];
            return (await prisma.tag.count({ where: { id: { in: unique } } })) === unique.length;
        },

        // a Game is listed only once it has a current Game Build, so both are written in one transaction
        async create(game: NewGame): Promise<GameDetail> {
            await prisma.$transaction(async (tx) => {
                await tx.game.create({
                    data: {
                        slug: game.slug,
                        titleEn: game.title.en,
                        titlePl: game.title.pl,
                        descriptionEn: game.description.en,
                        descriptionPl: game.description.pl,
                        inDevelopment: game.inDevelopment,
                        aspectWidth: game.aspectRatio.width,
                        aspectHeight: game.aspectRatio.height,
                        controls: game.controls,
                        languages: game.languages,
                        tags: { connect: game.tagIds.map((id) => ({ id })) },
                        builds: { create: buildData(game.build) },
                    },
                });
                await tx.game.update({
                    where: { slug: game.slug },
                    data: { currentBuildId: game.build.id },
                });
            });
            return (await this.find(game.slug))!;
        },

        async buildIdTaken(id: string): Promise<boolean> {
            return (await prisma.gameBuild.count({ where: { id } })) > 0;
        },

        // returns the file of the thumbnail it replaced, if any
        async setThumbnail(slug: string, file: string): Promise<string | null> {
            return prisma.$transaction(async (tx) => {
                const { thumbnail } = await tx.game.findUniqueOrThrow({ where: { slug } });
                await tx.game.update({ where: { slug }, data: { thumbnail: file } });
                return thumbnail;
            });
        },

        async versionTaken(slug: string, version: string): Promise<boolean> {
            return (await prisma.gameBuild.count({ where: { gameSlug: slug, version } })) > 0;
        },

        // returns the id of the Game Build it replaced, whose files are no longer served
        async publishBuild(slug: string, build: NewGameBuild): Promise<string | null> {
            return prisma.$transaction(async (tx) => {
                const { currentBuildId } = await tx.game.findUniqueOrThrow({ where: { slug } });
                await tx.game.update({
                    where: { slug },
                    data: { builds: { create: buildData(build) } },
                });
                // set only to a Game Build created for this Game: the schema cannot tie the two together
                await tx.game.update({ where: { slug }, data: { currentBuildId: build.id } });
                return currentBuildId;
            });
        },
    };
}

function toTag(tag: TagRow): Tag {
    return { id: tag.id, name: { en: tag.nameEn, pl: tag.namePl } };
}

function buildData(build: NewGameBuild) {
    return {
        id: build.id,
        version: build.version,
        engine: build.engine,
        engineVersion: build.engineVersion,
    };
}

function toSummary(game: GameSummaryRow): GameSummary {
    return {
        slug: game.slug,
        title: { en: game.titleEn, pl: game.titlePl },
        inDevelopment: game.inDevelopment,
        thumbnail: game.thumbnail && `/thumbnails/${game.slug}/${game.thumbnail}`,
        featuredPosition: game.featuredPosition,
        tags: game.tags.map(toTag),
        currentBuild: toBuildSummary(game.currentBuild!),
    };
}

function toDetail(game: GameDetailRow): GameDetail {
    return {
        ...toSummary(game),
        description: { en: game.descriptionEn, pl: game.descriptionPl },
        aspectRatio: { width: game.aspectWidth, height: game.aspectHeight },
        // the column is plain text, so a value the list no longer holds is dropped rather than failing the response
        controls: game.controls.filter(isControl),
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
