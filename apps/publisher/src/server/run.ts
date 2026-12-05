import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);

// runs a command without a shell; a failure carries the command's own stderr
export async function run(command: string, args: string[]): Promise<void> {
    try {
        await exec(command, args);
    } catch (error) {
        const stderr = (error as { stderr?: string }).stderr?.trim();
        throw new Error(`${command} failed${stderr ? `: ${stderr}` : ''}`, { cause: error });
    }
}
