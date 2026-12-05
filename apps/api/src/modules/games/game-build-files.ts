import { access, rm } from 'node:fs/promises';
import { join } from 'node:path';

// the build directory edge serves from: <slug>/<build id>/ on play.<domain> for every Game Build whose files are
// kept, and <slug>/thumbnails/<file> on the apex for the Game's thumbnail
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

        async thumbnailExists(slug: string, file: string): Promise<boolean> {
            return access(join(gameBuildsDir, slug, 'thumbnails', file)).then(
                () => true,
                () => false,
            );
        },

        async removeThumbnail(slug: string, file: string): Promise<void> {
            await rm(join(gameBuildsDir, slug, 'thumbnails', file), { force: true });
        },
    };
}
