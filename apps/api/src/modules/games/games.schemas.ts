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

export type Tag = z.infer<typeof Tag>;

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

// edge serves a Game Build only under a slug of this shape (infra/nginx/templates/hub.conf.template)
export const Slug = z
    .string()
    .max(64)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

// what a client sends: English must say something, and a Polish version is null rather than blank;
// a check rather than a trim, because a transform splits the schema into an input and an output component
const Text = z.string().regex(/\S/);

export const BilingualText = z
    .object({
        en: Text,
        pl: Text.nullable(),
    })
    .meta({ id: 'BilingualText' });

export const NewGameBuild = z
    .object({
        // the directory the publisher copied the files into, under the Game's slug; edge matches it in lowercase
        id: z.uuid().regex(/^[0-9a-f-]+$/),
        version: z.string().max(32).regex(/^\S+$/),
        engine: Engine,
        engineVersion: z.string().max(32).regex(/^\S+$/).nullable(),
    })
    .meta({ id: 'NewGameBuild' });

export type NewGameBuild = z.infer<typeof NewGameBuild>;

// everything about a Game the owner can change after publishing it: all but the slug and the Game Builds
export const EditableGame = z
    .object({
        title: BilingualText,
        description: BilingualText,
        inDevelopment: z.boolean(),
        aspectRatio: AspectRatio,
        tagIds: z.array(z.int()),
        controls: z.array(Control),
        languages: z.array(GameLanguage),
    })
    .meta({ id: 'EditableGame' });

export type EditableGame = z.infer<typeof EditableGame>;

export const NewGame = EditableGame.extend({
    slug: Slug,
    build: NewGameBuild,
}).meta({ id: 'NewGame' });

export type NewGame = z.infer<typeof NewGame>;

export const NewTag = z.object({ name: BilingualText }).meta({ id: 'NewTag' });

export type NewTag = z.infer<typeof NewTag>;

// named by the SHA-256 of its content, so a new thumbnail gets a new URL and caches never show the old one
export const ThumbnailFile = z.string().regex(/^[0-9a-f]{64}\.webp$/);

export const NewThumbnail = z.object({ file: ThumbnailFile }).meta({ id: 'NewThumbnail' });

// the Featured Games, first first; every Game left out is not featured
export const FeaturedGames = z
    .object({
        slugs: z.array(Slug).refine((slugs) => new Set(slugs).size === slugs.length, {
            message: 'a Game is listed twice',
        }),
    })
    .meta({ id: 'FeaturedGames' });
