import { z } from 'zod';

// English is required and Polish optional; the web tier picks one and falls back to English (ADR-0013)
export const Bilingual = z
    .object({
        en: z.string(),
        pl: z.string().nullable(),
    })
    .meta({ id: 'Bilingual' });

export type Bilingual = z.infer<typeof Bilingual>;

export function bilingual(en: string, pl: string | null): Bilingual {
    return { en, pl };
}
