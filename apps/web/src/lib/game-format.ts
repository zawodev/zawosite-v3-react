import type { GameBuildSummary } from '@/api/generated';

const engineNames: Record<GameBuildSummary['engine'], string> = {
    godot: 'Godot',
    unity: 'Unity',
    phaser: 'Phaser',
};

// "Godot 4.5", or the engine alone when the publisher could not tell its version
export function engineLabel(build: GameBuildSummary): string {
    return [engineNames[build.engine], build.engineVersion].filter(Boolean).join(' ');
}
