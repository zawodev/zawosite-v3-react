// sample Games for the dev stack; run by the dev compose's migrate service, never in production
import { z } from 'zod';
import { createPrisma } from '../src/db.ts';
import { type GameFixture, publishGame } from '../src/modules/games/games.fixtures.ts';

const samples: GameFixture[] = [
    {
        slug: 'star-courier',
        titleEn: 'Star Courier',
        titlePl: 'Gwiezdny Kurier',
        descriptionEn: 'Deliver parcels across a **tiny galaxy** before the post office closes.',
        descriptionPl: 'Dowieź paczki przez **małą galaktykę**, zanim zamkną pocztę.',
        inDevelopment: true,
        featuredPosition: 1,
        controls: ['wasd', 'mouse'],
        languages: ['en', 'pl'],
        tags: [{ en: 'Arcade', pl: 'Zręcznościowa' }],
        builds: [
            { version: '0.1.0', publishedAt: '2026-09-02T18:00:00Z', engineVersion: '4.5' },
            { version: '0.2.0', publishedAt: '2026-11-20T18:00:00Z', engineVersion: '4.5' },
        ],
    },
    {
        slug: 'moss-and-mortar',
        titleEn: 'Moss & Mortar',
        descriptionEn: 'Rebuild a ruined castle one stone at a time.',
        controls: ['mouse'],
        languages: ['en'],
        tags: [{ en: 'Puzzle', pl: 'Łamigłówka' }],
        builds: [
            {
                version: '1.0.0',
                publishedAt: '2026-06-14T12:00:00Z',
                engine: 'unity',
                engineVersion: '2022.3',
            },
        ],
    },
    {
        slug: 'tiny-tactics',
        titleEn: 'Tiny Tactics',
        titlePl: 'Małe Taktyki',
        descriptionEn: 'A card battler played on a chessboard.',
        descriptionPl: 'Karcianka rozgrywana na szachownicy.',
        controls: ['mouse', 'touch'],
        languages: ['en', 'pl'],
        tags: [
            { en: 'Card game', pl: 'Karcianka' },
            { en: 'Strategy', pl: 'Strategia' },
        ],
        builds: [{ version: '1.2.0', publishedAt: '2026-10-05T09:30:00Z', engine: 'phaser' }],
    },
    {
        slug: 'night-shift',
        titleEn: 'Night Shift',
        titlePl: 'Nocna Zmiana',
        descriptionEn: 'Keep a haunted hotel running until sunrise.',
        aspectRatio: { width: 4, height: 3 },
        controls: ['arrows', 'space'],
        languages: [],
        tags: [{ en: 'Arcade', pl: 'Zręcznościowa' }],
        builds: [
            {
                version: '1.0.0',
                publishedAt: '2025-12-24T20:00:00Z',
                engine: 'unity',
                engineVersion: '2022.3',
            },
        ],
    },
    {
        slug: 'paper-planes',
        titleEn: 'Paper Planes',
        descriptionEn: 'Fold, throw, repeat.',
        controls: ['space'],
        languages: [],
        builds: [{ version: '0.3.0', publishedAt: '2026-08-08T08:00:00Z', engineVersion: '4.4' }],
    },
    {
        // the one sample that plays: its Game Build is the e2e fixture the migrate service copies to play.
        slug: 'fixture',
        titleEn: 'Fixture',
        descriptionEn: 'A tiny Game Build that only says it loaded. The e2e suite plays it.',
        aspectRatio: { width: 4, height: 3 },
        controls: ['mouse'],
        languages: ['en'],
        builds: [
            {
                id: '3a7e5b1c-9d2f-4e8a-b6c0-5f1d2e3a4b32',
                version: '1.0.0',
                publishedAt: '2025-06-01T12:00:00Z',
            },
        ],
    },
];

const env = z.object({ DATABASE_URL: z.url() }).parse(process.env);
const prisma = createPrisma(env.DATABASE_URL);

try {
    for (const sample of samples) {
        // leaves Games published through the publisher alone, and makes every stack start a no-op after the first
        const exists = await prisma.game.findUnique({ where: { slug: sample.slug } });
        if (!exists) await publishGame(prisma, sample);
    }
} finally {
    await prisma.$disconnect();
}
