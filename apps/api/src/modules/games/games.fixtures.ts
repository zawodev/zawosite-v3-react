import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PrismaClient } from '../../db.ts';
import type { Engine } from '../../generated/prisma/enums.ts';
import type { Control } from './controls.ts';

export interface GameFixture {
    slug: string;
    titleEn?: string;
    titlePl?: string;
    descriptionEn?: string;
    descriptionPl?: string;
    inDevelopment?: boolean;
    aspectRatio?: { width: number; height: number };
    thumbnail?: string;
    featuredPosition?: number;
    controls?: Control[];
    languages?: string[];
    tags?: { en: string; pl?: string }[];
    // oldest first; the last one becomes current, as Publishing does
    builds?: {
        // a fixed build id, for a Game Build whose files exist under it; a new one otherwise
        id?: string;
        version: string;
        publishedAt: string;
        engine?: Engine;
        engineVersion?: string;
    }[];
}

// writes a Game the way Publishing does; used by tests and the dev seed
export async function publishGame(prisma: PrismaClient, fixture: GameFixture) {
    const builds = fixture.builds ?? [{ version: '1.0.0', publishedAt: '2026-01-01T00:00:00Z' }];

    await prisma.game.create({
        data: {
            slug: fixture.slug,
            titleEn: fixture.titleEn ?? fixture.slug,
            titlePl: fixture.titlePl,
            descriptionEn: fixture.descriptionEn ?? `About ${fixture.slug}.`,
            descriptionPl: fixture.descriptionPl,
            inDevelopment: fixture.inDevelopment,
            aspectWidth: fixture.aspectRatio?.width,
            aspectHeight: fixture.aspectRatio?.height,
            thumbnail: fixture.thumbnail,
            featuredPosition: fixture.featuredPosition,
            controls: fixture.controls ?? [],
            languages: fixture.languages ?? [],
            tags: {
                connectOrCreate: (fixture.tags ?? []).map((tag) => ({
                    where: { nameEn: tag.en },
                    create: { nameEn: tag.en, namePl: tag.pl },
                })),
            },
            builds: {
                create: builds.map((build) => ({
                    id: build.id,
                    version: build.version,
                    publishedAt: new Date(build.publishedAt),
                    engine: build.engine ?? 'godot',
                    engineVersion: build.engineVersion,
                })),
            },
        },
    });

    const current = builds.at(-1)!;
    await prisma.game.update({
        where: { slug: fixture.slug },
        data: {
            currentBuild: {
                connect: {
                    gameSlug_version: { gameSlug: fixture.slug, version: current.version },
                },
            },
        },
    });
}

// puts a Game Build's files where the publisher copies them, under a new build id, and returns that id
export async function placeGameBuildFiles(gameBuildsDir: string, slug: string) {
    const id = randomUUID();
    const dir = join(gameBuildsDir, slug, id);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), `<title>${slug}</title>\n`);
    return id;
}

// puts a thumbnail where the publisher copies it, named the way it names one, and returns the file name;
// the digit fills the name so each test can tell its files apart
export async function placeThumbnailFile(gameBuildsDir: string, slug: string, digit: string) {
    const file = `${digit.repeat(64)}.webp`;
    const dir = join(gameBuildsDir, slug, 'thumbnails');
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, file), 'webp');
    return file;
}
