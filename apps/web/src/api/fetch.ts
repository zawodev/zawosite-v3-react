// the orval client's transport; server-only, because the API's address is internal to the docker network

// the API is down or broken, which no page can recover from, so it goes to the error page
export class ApiUnavailableError extends Error {
    constructor(message: string, options?: ErrorOptions) {
        super(message, options);
        this.name = 'ApiUnavailableError';
    }
}

// read per request rather than inlined at build time, so one image runs anywhere (ADR-0011)
function apiOrigin(): string {
    const origin = process.env['API_URL'];
    if (!origin) throw new Error('API_URL is not set');
    return origin;
}

// a 4xx comes back as data, typed by the codes the route declares; a 5xx or no answer at all throws
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
    const url = new URL(path, apiOrigin());

    let response: Response;
    try {
        response = await fetch(url, { cache: 'no-store', ...init });
    } catch (error) {
        throw new ApiUnavailableError(`API could not be reached at ${url.href}`, { cause: error });
    }
    if (response.status >= 500) {
        throw new ApiUnavailableError(`API answered ${response.status} for ${url.href}`);
    }

    return {
        data: await response.json(),
        status: response.status,
        headers: response.headers,
    } as T;
}
