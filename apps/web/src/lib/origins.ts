// the Hub's own hosts, all derived from PUBLIC_DOMAIN (ADR-0007); read on the server per request rather than
// inlined at build time, so one image runs on localhost in CI and on the real domain in production (ADR-0011)
export interface PublicOrigins {
    hub: string;
    play: string;
}

// edge forwards the scheme the visitor used: https behind the tunnel, http on the dev stack
export function publicOrigins(
    domain: string | undefined,
    forwardedProto: string | null,
): PublicOrigins {
    if (!domain) throw new Error('PUBLIC_DOMAIN is not set');
    const scheme = forwardedProto === 'https' ? 'https' : 'http';
    return { hub: `${scheme}://${domain}`, play: `${scheme}://play.${domain}` };
}
