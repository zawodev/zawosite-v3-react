import { z } from 'zod';
import { Bilingual } from '../../shared/bilingual.ts';

export const Engine = z.enum(['godot', 'unity', 'phaser']).meta({ id: 'Engine' });

export const GameBuildSummary = z
    .object({
        // also the build id in the Game Build's URL on play.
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
