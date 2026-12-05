import { AsyncLocalStorage } from 'node:async_hooks';

// the orval client's transport; each call goes to the internal port of the target it runs for
const origin = new AsyncLocalStorage<string>();

// runs calls of the generated client against the internal API at apiUrl
export function onHub<T>(apiUrl: string, calls: () => Promise<T>): Promise<T> {
    return origin.run(apiUrl, calls);
}

// a 4xx comes back as data, typed by the codes the route declares; a 5xx or no answer at all throws
export async function hubFetch<T>(path: string, init?: RequestInit): Promise<T> {
    const apiUrl = origin.getStore();
    if (!apiUrl) throw new Error('hubFetch called outside onHub');
    const url = new URL(path, apiUrl);

    const response = await fetch(url, init);
    if (response.status >= 500) {
        throw new Error(`the API answered ${response.status} for ${url.href}`);
    }
    return { data: await response.json(), status: response.status, headers: response.headers } as T;
}
