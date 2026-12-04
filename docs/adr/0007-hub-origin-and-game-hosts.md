# The Hub and its API share one origin; Game Builds and Game Servers get their own hosts

The Hub runs on the apex domain with its API under `/api` on the same host. Game Builds are served from `play.<domain>/<game>/<build-id>/` and Game Servers from `servers.<domain>/<game>`, while `www.` redirects to the apex. Every host is derived from one setting, `PUBLIC_DOMAIN`, because the domain changes when it expires.

Game Builds get their own origin because a browser treats code from an origin as that origin's page. A Game Build on the Hub's origin could call the API with the player's session cookie, including as an Admin whenever the owner plays. Every Game is the owner's, but trusting the intent is not the same as trusting the code to be bug-free. Possible causes include a compromised npm dependency in a Phaser Game, an agent's mistake, or a plugin inside an archived Unity build. On `play.`, a Game can never use the Hub's session. A Game that needs the API uses a Game Token instead ([ADR-0008](0008-sessions-and-game-tokens.md)).

## Considered Options

- **The API on an `api.` subdomain (the owner's first idea):** every browser request would be cross-origin, so each one would need CORS, and every write would add a preflight round trip through the Tunnel. The session cookie would also need a `Domain` attribute, which hands it to every subdomain.
- **Game Builds on the Hub's origin:** this is the simplest option and needs no tokens. It was rejected for the reason above.
- **Game Builds on the Hub's origin inside `<iframe sandbox="allow-scripts">`:** the iframe gets an opaque origin, and IndexedDB throws there. That breaks saves, because Godot stores `user://` in IndexedDB and Unity stores `PlayerPrefs` there.
- **A subdomain per Game Server (`wtz.<domain>`):** every Online Game would need its own Tunnel and Nginx Proxy Manager entry, and Game names would mix with the Hub's hosts. Nesting such as `wtz.servers.<domain>` is ruled out as well, because Cloudflare's free Universal SSL covers only first-level subdomains.

## Consequences

- The split is fixed from the first release even though nothing signs in yet. Moving Game Builds to another origin later would lose every player's saves, because IndexedDB is per origin.
- `play.` and the apex are the same site, so `SameSite=Lax` does not stop a Game from sending a cookie-bearing form POST to the API. The API therefore rejects cookie-authenticated writes whose `Origin` is not the Hub's.
- The API allows CORS from `play.` without credentials, for Games sending a Game Token.
- Threaded Game Builds would need `Cross-Origin-Resource-Policy: same-site` on top of the COOP/COEP headers from the [Game Build serving research](https://github.com/zawodev/zawosite-v3-react/issues/4). Today's single-threaded exports need neither.
- Cloudflare Tunnel and Nginx Proxy Manager route three hosts: the apex, `play.` and `servers.`.
