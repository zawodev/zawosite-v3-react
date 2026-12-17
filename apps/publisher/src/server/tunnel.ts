import { spawn, type ChildProcess } from 'node:child_process';
import { connect, createServer } from 'node:net';

// the internal API listens on the server's loopback only, so it is reached through `ssh -L` (ADR-0009)
export function sshTunnel(host: string, remotePort: number) {
    let open: Promise<number> | undefined;
    let child: ChildProcess | undefined;

    async function start(): Promise<number> {
        const port = await freePort();
        child = spawn(
            'ssh',
            [
                '-N',
                '-o',
                'BatchMode=yes',
                '-o',
                'ExitOnForwardFailure=yes',
                '-L',
                `${port}:127.0.0.1:${remotePort}`,
                host,
            ],
            { stdio: ['ignore', 'ignore', 'pipe'] },
        );
        let stderr = '';
        child.stderr?.on('data', (chunk: Buffer) => (stderr += chunk.toString()));
        const exited = new Promise<never>((_, reject) =>
            child!.once('exit', () => reject(new Error(`ssh to ${host} closed: ${stderr.trim()}`))),
        );
        process.once('exit', () => child?.kill());

        try {
            await Promise.race([waitForPort(port), exited]);
        } catch (error) {
            child.kill();
            throw error;
        }
        exited.catch(() => (open = undefined));
        return port;
    }

    return {
        // the local port the tunnel listens on, opening it on first use and again after it dropped
        port(): Promise<number> {
            open ??= start().catch((error: unknown) => {
                open = undefined;
                throw error;
            });
            return open;
        },
    };
}

function freePort(): Promise<number> {
    return new Promise((resolve, reject) => {
        const server = createServer();
        server.once('error', reject);
        server.listen(0, '127.0.0.1', () => {
            const { port } = server.address() as { port: number };
            server.close(() => resolve(port));
        });
    });
}

async function waitForPort(port: number): Promise<void> {
    const deadline = Date.now() + 15_000;
    while (Date.now() < deadline) {
        const reachable = await new Promise<boolean>((resolve) => {
            const socket = connect(port, '127.0.0.1');
            socket.once('connect', () => {
                socket.destroy();
                resolve(true);
            });
            socket.once('error', () => resolve(false));
        });
        if (reachable) return;
        await new Promise((resolve) => setTimeout(resolve, 200));
    }
    throw new Error(`the tunnel did not open port ${port} within 15 s`);
}
