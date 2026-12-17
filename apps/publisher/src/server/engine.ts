import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { listFiles } from './files.ts';

export type Engine = 'godot' | 'unity' | 'phaser';

// by the files each engine's web export leaves behind; null when none matches, and the owner picks
export async function detectEngine(dir: string): Promise<Engine | null> {
    const files = await listFiles(dir);
    if (files.some((file) => /^Build\/[^/]+\.loader\.js$/.test(file))) return 'unity';
    if (files.some((file) => file.endsWith('.pck'))) return 'godot';

    // Phaser ships inside the game's own bundle, so its name in the code is the only sign
    for (const file of files.filter((name) => name.endsWith('.js'))) {
        if ((await readFile(join(dir, file), 'utf8')).includes('Phaser')) return 'phaser';
    }
    return null;
}
