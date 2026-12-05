import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { prepareBuild } from './compression.ts';
import { listFiles } from './files.ts';
import { writeBuild } from './test-builds.ts';

const script = 'console.log("hello");\n'.repeat(50);

describe('prepareBuild', () => {
    it('copies the build and adds .br and .gz siblings that decode to the original', async () => {
        const source = await writeBuild({ 'index.html': '<p>game</p>', 'Build/game.js': script });
        const out = await mkdtemp(join(tmpdir(), 'publisher-out-'));

        await prepareBuild(source, out);

        expect(await listFiles(out)).toEqual([
            'Build/game.js',
            'Build/game.js.br',
            'Build/game.js.gz',
            'index.html',
            'index.html.br',
            'index.html.gz',
        ]);
        expect(brotliDecompressSync(await readFile(join(out, 'Build/game.js.br'))).toString()).toBe(
            script,
        );
        expect(gunzipSync(await readFile(join(out, 'Build/game.js.gz'))).toString()).toBe(script);
    });

    it('leaves already compressed media without siblings', async () => {
        const source = await writeBuild({ 'icon.png': 'png', 'music.ogg': 'ogg' });
        const out = await mkdtemp(join(tmpdir(), 'publisher-out-'));

        await prepareBuild(source, out);

        expect(await listFiles(out)).toEqual(['icon.png', 'music.ogg']);
    });

    it('makes its own siblings instead of trusting ones the folder already has', async () => {
        const source = await writeBuild({ 'index.pck': 'new pack', 'index.pck.br': 'stale' });
        const out = await mkdtemp(join(tmpdir(), 'publisher-out-'));

        await prepareBuild(source, out);

        expect(await listFiles(out)).toEqual(['index.pck', 'index.pck.br', 'index.pck.gz']);
        expect(brotliDecompressSync(await readFile(join(out, 'index.pck.br'))).toString()).toBe(
            'new pack',
        );
    });
});
