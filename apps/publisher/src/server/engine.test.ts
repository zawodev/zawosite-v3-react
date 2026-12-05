import { describe, expect, it } from 'vitest';
import { detectEngine } from './engine.ts';
import { writeBuild } from './test-builds.ts';

describe('detectEngine', () => {
    it('recognises a Unity export by its loader in Build/', async () => {
        const dir = await writeBuild({
            'index.html': '<script src="Build/game.loader.js"></script>',
            'Build/game.loader.js': 'createUnityInstance',
            'Build/game.wasm': 'wasm',
            'Build/game.data': 'data',
        });

        expect(await detectEngine(dir)).toBe('unity');
    });

    it('recognises a Godot export by its pack file', async () => {
        const dir = await writeBuild({
            'index.html': '<script src="index.js"></script>',
            'index.js': 'var Engine',
            'index.wasm': 'wasm',
            'index.pck': 'pack',
        });

        expect(await detectEngine(dir)).toBe('godot');
    });

    it('recognises a Phaser game by the library in one of its scripts', async () => {
        const dir = await writeBuild({
            'index.html': '<script type="module" src="assets/main.js"></script>',
            'assets/main.js': 'class Boot extends Phaser.Scene {}',
        });

        expect(await detectEngine(dir)).toBe('phaser');
    });

    it('reads a folder given with a trailing slash the same way', async () => {
        const dir = await writeBuild({ 'index.html': '', 'Build/game.loader.js': '' });

        expect(await detectEngine(`${dir}/`)).toBe('unity');
    });

    it('answers null for a folder no engine exported', async () => {
        const dir = await writeBuild({ 'index.html': '<p>hello</p>', 'main.js': 'alert(1)' });

        expect(await detectEngine(dir)).toBeNull();
    });
});
