import { readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

// every file under dir, as paths relative to it with forward slashes
export async function listFiles(dir: string): Promise<string[]> {
    const entries = await readdir(dir, { recursive: true, withFileTypes: true });
    return entries
        .filter((entry) => entry.isFile())
        .map((entry) => relative(dir, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
        .toSorted();
}
