# Database sessions through Better Auth for people, Game Tokens for Games

When sign-in arrives, people sign in through [Better Auth](https://www.better-auth.com/), pinned to an exact version. Sessions live in PostgreSQL, and the browser holds them in an HttpOnly, Secure, `SameSite=Lax` cookie scoped to the Hub's host only. Sessions are kept in the database because revoking access has to take effect at once, for example when signing out everywhere, banning someone or taking the Admin role away. Because the API shares the Hub's origin ([ADR-0007](0007-hub-origin-and-game-hosts.md)), Next.js SSR can forward this cookie to the API ([ADR-0001](0001-nextjs-as-presentation-layer.md)).

## Games and Game Servers

Games and Game Servers never see the session. When a Game needs to call the API as the User, it asks the Hub's play page through `postMessage`. Today the only such Game is wtz: first for its Friends ranking, later for online play. The play page requests a Game Token from the API using its own session and posts the token back, addressed to the `play.` origin only. A Game Token has these properties:

- It is opaque, stored hashed, and lives for minutes.
- It is bound to one User and one Game.
- The Game sends it as `Authorization: Bearer`, and the API accepts it only on that Game's endpoints.
- The Game sends the same Game Token as its first message to a Game Server, through Godot's `SceneMultiplayer` authentication. The Game Server checks it through the internal API ([ADR-0009](0009-internal-api-for-trusted-callers.md)).

The token is checked only when a player joins, and after that the connection itself carries the player's identity. So a match can last longer than the token. When the token expires or the connection drops, the Game silently asks the play page for a new one. A Game that never asks never gets a token, so the catalog does not need to mark which Games use the API.

Future native clients, meaning Games downloaded and run outside the browser, will sign in with the device authorization flow (RFC 8628). The Game shows a code, and the User approves it on the Hub in a browser where they are already signed in. After that, the native Game obtains Game Tokens the same way. The details are left to their own design.

## Cookie prefix

The cookie should use the `__Host-` prefix, which stops any subdomain, `play.` included, from planting a cookie under the same name. Better Auth 1.7 emits only `__Secure-` ([issue #10806](https://github.com/better-auth/better-auth/issues/10806)). The implementation therefore tries `__Host-` with a test on the `Set-Cookie` header. If the test fails, it falls back to `__Secure-`, which is still host-only. The fallback leaves one gap: a broken Game Build could sign the player into someone else's account, but it still cannot steal the player's session.

## Considered Options

- **JWT sessions:** a JWT cannot be revoked before it expires unless a denylist is kept in the database, and keeping one is a database session again.
- **JWT Game Tokens (RS256, since Godot cannot verify Better Auth's default EdDSA):** every verifier can reach the API on the same server, so offline verification gains nothing. It would cost about 40 lines of signature code in every Game's repository and lose instant revocation.
- **Better Auth's `bearer` or `oneTimeToken` plugins for Games:** both hand the Game the full session, which defeats the separate origin.
- **Hand-written authentication:** Lucia (2025) and Arctic (2026-07) are deprecated. OAuth state and PKCE, account linking, CSRF protection and rate limiting would all be custom code with nobody else reviewing it.
- **`@fastify/oauth2`:** it covers only the OAuth exchange, so everything else would be hand-written.
- **A self-hosted identity provider:** Keycloak needs about 1.25 GB of memory, Authentik at least 2 GB and Zitadel about 512 MB. Each would be a separate system to run on the 8 GB server.
- **Loopback redirect for native clients:** it needs more code in every Game, and a one-time code entry is acceptable.
- **The v2 approach:** v2 kept the full token in `localStorage` and posted it to the Game with target origin `'*'`, so any script or frame could read it.

## Consequences

- Better Auth ships breaking changes in minor releases and frequent security patches. Every minor upgrade gets its own PR, made after reading the upgrade guide.
- Cookie-authenticated writes are accepted only when `Origin` is the Hub's. Better Auth enforces this on its own endpoints (`trustedOrigins`), and a Fastify hook enforces it on ours.
- Better Auth's endpoints (`/api/auth/*`) sit outside the Zod-generated OpenAPI contract. Only the Hub's own pages call them.
- Better Auth's Prisma adapter supports Prisma 5 to 7, not 8 ([ADR-0005](0005-postgresql-prisma-no-prereleases.md)).
