import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, join } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';
import { listFiles } from './files.ts';

const brotli = promisify(brotliCompress);
const gz = promisify(gzip);

// what edge sends compressed: text and the engines' binaries; images and audio are compressed already
const compressible = new Set([
    '.html',
    '.js',
    '.mjs',
    '.css',
    '.json',
    '.svg',
    '.txt',
    '.xml',
    '.wasm',
    '.pck',
    '.data',
]);

// copies a build into out with the .br and .gz siblings edge serves in its place (ADR-0006); siblings the
// folder already holds may be stale, so they are made again
export async function prepareBuild(source: string, out: string): Promise<void> {
    const files = (await listFiles(source)).filter((file) => !/\.(br|gz)$/.test(file));

    for (const file of files) {
        const target = join(out, file);
        await mkdir(dirname(target), { recursive: true });
        await copyFile(join(source, file), target);

        const extension = extname(file).toLowerCase();
        if (!compressible.has(extension)) continue;
        const content = await readFile(target);
        await writeFile(
            `${target}.br`,
            await brotli(content, {
                params: {
                    [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
                    [constants.BROTLI_PARAM_SIZE_HINT]: content.length,
                },
            }),
        );
        await writeFile(`${target}.gz`, await gz(content, { level: 9 }));
    }
}
