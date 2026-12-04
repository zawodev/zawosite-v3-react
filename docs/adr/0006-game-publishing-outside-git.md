# Games live in the database, and their Builds live on the server, outside git

The Game catalog lives in PostgreSQL and is its single source of truth: titles and descriptions (each in English with an optional Polish version), Tags, Controls, Game Languages, flags such as In Development, the featured list, and the current Game Build's version and publish date. Game Builds are files on the home server, outside git. They are served by the Hub's own nginx, with `.br`/`.gz` siblings generated at publish time, as validated in the [Unity compression test](https://github.com/zawodev/zawosite-v3-react/issues/14).

The owner publishes with a local-only visual tool, `apps/publisher`. It runs on the owner's machine and is never deployed. It:

1. detects the engine and whether the Game already exists;
2. shows a form with a thumbnail-crop preview, a Tag picker and Control toggles, and suggests the next version;
3. compresses the Game Build locally;
4. copies it over SSH across the LAN into the server's build directory;
5. calls the API, which records the data and switches the Game to the new Game Build.

Agents publish through the same API. Only the current Game Build's files are kept, because a Game's history lives in its own repository; the catalog keeps a record of each earlier Game Build's version and publish date to show that history in the Hub. Each Game Build is served under a path that contains its id, so browsers can cache it permanently and every new Game Build gets a new URL.

## Considered Options

- **Game Builds in this repository, published by PR:** it would fit, because the largest file is 82 MB against GitHub's 100 MiB limit. Rejected because history grows forever: the v2 `.git` is already 427 MB after 17 build commits, and every wtz build would add about 35 MB. Every publish would also need a PR and a redeploy, which ties the Hub's releases to the Games'.
- **A config file in the repository (the v2 way):** hand-editing it was the pain point. Game data would also be split from Roles, which live in the database from v3.2.0.
- **An upload form on the Hub:** it needs sign-in and the Admin role, which v3.0.0 does not have. It also cannot carry 220 MB through Cloudflare's 100 MB request limit without chunking, and unpacking uploaded archives on the server has a known attack surface. Only the owner ever publishes, so this is not a User feature.
- **Cloudflare R2, or a Cloudflare Cache Rule for Game Builds:** R2 effectively requires a payment method with no hard spend cap ([R2 research](https://github.com/zawodev/zawosite-v3-react/issues/22)), and the owner rules out paid services. Edge-caching large files from the origin on the Free plan sits on the wrong side of the CDN terms. Each player's browser cache makes a Game Build download once per player per version, which is enough at this scale.

## Consequences

- The publish endpoint is the only writer of Game Builds. How the publisher authenticates to it before sign-in exists, for example with an Admin token or by being reachable only from the LAN or an SSH tunnel, is decided with authentication.
- Backups must cover the database and the build directory; git does not hold Game content.
- Importing v2 means publishing each Game once with the tool. Unreferenced v2 leftovers, such as the-last-raccoon's v0.1 and v0.2 builds (about 145 MB), are not carried over.
