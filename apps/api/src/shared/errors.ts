import { z } from 'zod';

// every error the API sends has this shape; clients translate the code, so there is never a sentence (ADR-0013)
export function errorSchema<const Code extends string>(...codes: [Code, ...Code[]]) {
    return z.object({ code: z.enum(codes) });
}
