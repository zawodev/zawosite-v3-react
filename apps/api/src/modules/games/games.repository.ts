import type { PrismaClient } from '../../db.ts';
import type { Prisma } from '../../generated/prisma/client.ts';
import { isControl } from './controls.ts';
import type {
    GameDetail,
    EditableGame,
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

// Home's large tile and four small ones (CONTEXT.md, Featured Games)
const featuredTiles = 5;

const newestFirst = [
    { currentBuild: { publishedAt: 'desc' } },
    { slug: 'asc' },
] satisfies Prisma.GameOrderByWithRelationInput[];

export function gamesRepository(prisma: PrismaClient) {
    return {
        async list(): Promise<GameSummary[]> {
            const games = await prisma.game.findMany({
                where: listed,
                include: summaryInclude,
                orderBy: newestFirst,
            });
            return games.map(toSummary);
        },

        // Home never shows an empty tile while there are Games to fill it (CONTEXT.md, Featured Games)
        async listFeatured(): Promise<GameSummary[]> {
            const featured = await prisma.game.findMany({
                where: { ...listed, featuredPosition: { not: null } },
                include: summaryInclude,
                orderBy: [{ featuredPosition: 'asc' }, { slug: 'asc' }],
                take: featuredTiles,
            });
            if (featured.length === featuredTiles) return featured.map(toSummary);
            const newest = await prisma.game.findMany({
                where: { ...listed, featuredPosition: null },
                include: summaryInclude,
                orderBy: newestFirst,
                take: featuredTiles - featured.length,
            });
            return [...featured, ...newest].map(toSummary);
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

        // two names that differ only in letter case would read as one Tag on a tile; a Tag being renamed may
        // keep its own name
        async tagNamed(nameEn: string, except?: number): Promise<boolean> {
            const count = await prisma.tag.count({
                where: {
                    nameEn: { equals: nameEn.trim(), mode: 'insensitive' },
                    ...(except === undefined ? {} : { id: { not: except } }),
                },
            });
            return count > 0;
        },

        async renameTag(id: number, name: NewTag['name']): Promise<Tag | null> {
            if ((await prisma.tag.count({ where: { id } })) === 0) return null;
            const renamed = await prisma.tag.update({
                where: { id },
                data: { nameEn: name.en.trim(), namePl: name.pl?.trim() ?? null },
            });
            return toTag(renamed);
        },

        async updateDetails(slug: string, details: EditableGame): Promise<GameDetail> {
            await prisma.game.update({ where: { slug }, data: detailsData(details) });
            return (await this.find(slug))!;
        },

        async allExist(slugs: string[]): Promise<boolean> {
            return (await prisma.game.count({ where: { slug: { in: slugs } } })) === slugs.length;
        },

        // positions are unique, so every old one is cleared before the new order is written
        async setFeatured(slugs: string[]): Promise<void> {
            await prisma.$transaction(async (tx) => {
                await tx.game.updateMany({
                    where: { featuredPosition: { not: null } },
                    data: { featuredPosition: null },
                });
                for (const [index, slug] of slugs.entries()) {
                    await tx.game.update({
                        where: { slug },
                        data: { featuredPosition: index + 1 },
                    });
                }
            });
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
                        ...detailsData(game),
                        slug: game.slug,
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

function detailsData(details: EditableGame) {
    return {
        titleEn: details.title.en,
        titlePl: details.title.pl,
        descriptionEn: details.description.en,
        descriptionPl: details.description.pl,
        inDevelopment: details.inDevelopment,
        aspectWidth: details.aspectRatio.width,
        aspectHeight: details.aspectRatio.height,
        controls: details.controls,
        languages: details.languages,
        // replaces the Game's Tags rather than adding to them
        tags: { set: details.tagIds.map((id) => ({ id })) },
    };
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
