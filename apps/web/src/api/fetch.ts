// the orval client's transport; server-only, because the API's address is internal to the docker network

export class ApiUnavailableError extends Error {
    constructor(url: string, status: number) {
        super(`API answered ${status} for ${url}`);
        this.name = 'ApiUnavailableError';
    }
}

// read per request rather than inlined at build time, so one image runs anywhere (ADR-0011)
function apiOrigin(): string {
    const origin = process.env['API_URL'];
    if (!origin) throw new Error('API_URL is not set');
    return origin;
}

// statuses a route declares come back typed; anything the contract does not describe throws to the error page
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
    const url = new URL(path, apiOrigin());
    const response = await fetch(url, { cache: 'no-store', ...init });
    if (response.status >= 500) throw new ApiUnavailableError(url.href, response.status);

    return {
        data: await response.json(),
        status: response.status,
        headers: response.headers,
    } as T;
}
