import { rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { run } from './run.ts';
import { sshTunnel } from './tunnel.ts';

export interface Target {
    name: string;
    label: string;
    // where a published Game shows up, for the links after publishing
    hubOrigin: string;
    playOrigin: string;
    apiUrl(): Promise<string>;
    // puts a prepared build into the build directory as <slug>/<id>/
    copy(prepared: string, slug: string, id: string): Promise<void>;
    // undoes copy when the API refuses the Game Build
    remove(slug: string, id: string): Promise<void>;
}

export interface TargetSettings {
    repoRoot: string;
    // as the dev stack's compose reads it, relative to the repo
    gameBuildsDir?: string;
    // an SSH destination such as a host alias from ~/.ssh/config; without it there is no server target
    sshHost?: string;
    // the server's build directory, relative to the SSH user's home unless absolute
    remoteDir?: string;
    serverDomain?: string;
}

const internalPort = 4001;

// the build directory is served as is, so files must be readable by edge whatever the source folder allowed
const rsyncArgs = ['--recursive', '--times', '--mkpath', '--chmod=D755,F644'];

export function targetsFrom(settings: TargetSettings): Target[] {
    const targets = [devTarget(settings)];
    if (settings.sshHost) targets.push(serverTarget(settings.sshHost, settings));
    return targets;
}

function devTarget({ repoRoot, gameBuildsDir = 'game-builds' }: TargetSettings): Target {
    const buildsDir = resolve(repoRoot, gameBuildsDir);
    return {
        name: 'dev',
        label: 'dev stack (localhost)',
        hubOrigin: 'http://localhost',
        playOrigin: 'http://play.localhost',
        apiUrl: async () => `http://127.0.0.1:${internalPort}`,
        copy: (prepared, slug, id) =>
            run('rsync', [...rsyncArgs, `${prepared}/`, `${join(buildsDir, slug, id)}/`]),
        remove: (slug, id) => rm(join(buildsDir, slug, id), { recursive: true, force: true }),
    };
}

function serverTarget(host: string, settings: TargetSettings): Target {
    const remoteDir = settings.remoteDir ?? 'projects/zawosite-v3/game-builds';
    const domain = settings.serverDomain ?? host;
    const tunnel = sshTunnel(host, internalPort);
    return {
        name: 'server',
        label: `server (${host})`,
        hubOrigin: `https://${domain}`,
        playOrigin: `https://play.${domain}`,
        apiUrl: async () => `http://127.0.0.1:${await tunnel.port()}`,
        copy: (prepared, slug, id) =>
            run('rsync', [
                ...rsyncArgs,
                '--rsh=ssh',
                `${prepared}/`,
                `${host}:${remoteDir}/${slug}/${id}/`,
            ]),
        // slug and id are checked before anything is copied, so neither can reach outside the directory
        remove: (slug, id) => run('ssh', [host, 'rm', '-rf', '--', `'${remoteDir}/${slug}/${id}'`]),
    };
}
