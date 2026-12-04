import type { SwaggerTransformObject } from '@fastify/swagger';
import { jsonSchemaTransformObject } from 'fastify-type-provider-zod';

interface OpenApiShape {
    paths?: unknown;
    components?: { schemas?: Record<string, unknown> };
}

// the type provider adds an input copy of every named schema; generated clients would carry both
export const transformObject: SwaggerTransformObject = (input) => {
    const document = jsonSchemaTransformObject(input);
    const { paths, components } = document as OpenApiShape;
    const schemas = components?.schemas;
    if (!schemas) return document;

    const used = new Set<string>();
    const pending = referencedSchemas(paths);
    while (pending.length > 0) {
        const name = pending.pop()!;
        if (used.has(name)) continue;
        used.add(name);
        pending.push(...referencedSchemas(schemas[name]));
    }

    return {
        ...document,
        components: {
            ...components,
            schemas: Object.fromEntries(Object.entries(schemas).filter(([name]) => used.has(name))),
        },
    } as typeof document;
};

function referencedSchemas(value: unknown): string[] {
    const json = JSON.stringify(value ?? null);
    return [...json.matchAll(/"#\/components\/schemas\/([^"]+)"/g)].map((match) => match[1]!);
}
