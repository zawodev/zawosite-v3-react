import { z } from 'zod';
import { Engine as Engines } from '../../generated/prisma/enums.ts';
import { Bilingual } from '../../shared/bilingual.ts';
import { controls } from './controls.ts';

export const Engine = z.enum(Engines).meta({ id: 'Engine' });

export const Control = z.enum(controls).meta({ id: 'Control' });

export const GameBuildSummary = z
    .object({
        // the build id in the Game Build's URL under play.<domain>
        id: z.uuid(),
        version: z.string(),
        engine: Engine,
        engineVersion: z.string().nullable(),
        publishedAt: z.iso.datetime(),
    })
    .meta({ id: 'GameBuildSummary' });

export const Tag = z
    .object({
        id: z.int(),
        name: Bilingual,
    })
    .meta({ id: 'Tag' });

export const GameSummary = z
    .object({
        slug: z.string(),
        title: Bilingual,
        inDevelopment: z.boolean(),
        thumbnail: z.string().nullable(),
        // position in the Featured Games, lowest first
        featuredPosition: z.int().nullable(),
        tags: z.array(Tag),
        currentBuild: GameBuildSummary,
    })
    .meta({ id: 'GameSummary' });

export type GameSummary = z.infer<typeof GameSummary>;

export const AspectRatio = z
    .object({ width: z.int().positive(), height: z.int().positive() })
    .meta({ id: 'AspectRatio' });

// ISO 639-1
export const GameLanguage = z.string().regex(/^[a-z]{2}$/);

export const GameDetail = GameSummary.extend({
    description: Bilingual,
    aspectRatio: AspectRatio,
    controls: z.array(Control),
    // empty for a Game without text
    languages: z.array(GameLanguage),
    // newest first, the current Game Build included
    builds: z.array(GameBuildSummary),
}).meta({ id: 'GameDetail' });

export type GameDetail = z.infer<typeof GameDetail>;
