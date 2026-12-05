import { access, rm } from 'node:fs/promises';
import { join } from 'node:path';

// the build directory edge serves play.<domain> from: <slug>/<build id>/ for every Game Build whose files are kept
export function gameBuildFiles(gameBuildsDir: string) {
    const dirOf = (slug: string, id: string) => join(gameBuildsDir, slug, id);

    return {
        // the publisher copies the files before it calls the API, so a Game Build never goes live without them
        async exist(slug: string, id: string): Promise<boolean> {
            try {
                await access(join(dirOf(slug, id), 'index.html'));
                return true;
            } catch {
                return false;
            }
        },

        async remove(slug: string, id: string): Promise<void> {
            await rm(dirOf(slug, id), { recursive: true, force: true });
        },
    };
}
