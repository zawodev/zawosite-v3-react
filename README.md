# zawosite

The Hub: the owner's Games, played in the browser, in English and Polish. Design and decisions live in [CONTEXT.md](CONTEXT.md) and [docs/adr/](docs/adr/).

## Stack

- `apps/web`: Next.js 16 (App Router, Turbopack) with next-intl, every page under `/en` or `/pl`
- `apps/api`: Fastify with Zod route schemas and an OpenAPI document at `/api/openapi.json`; PostgreSQL through Prisma 7
- `apps/publisher`: the local tool that publishes Game Builds (Vite + React); runs on the owner's machine only
- `infra/nginx`: `edge`, nginx with ngx_brotli, routing every host derived from `PUBLIC_DOMAIN`
- `docker-compose.prod.yml`, `deploy.sh`, `scripts/`, `infra/systemd`: the server
- `e2e`: Playwright smoke tests against the running stack

## Development

Needs Node 26 with corepack (`npm install --global corepack && corepack enable`, since Node no longer ships it) and Docker.

```sh
pnpm dev
```

This installs dependencies on the host, then starts `postgres`, `migrate`, `api`, `web` and `edge` with hot reload. `migrate` also seeds a few sample Games. The Hub answers on http://localhost, the API on http://localhost/api/health, and PostgreSQL on `127.0.0.1:5432` (`hub` / `hub`). Game Builds are served on http://play.localhost/<game>/<build-id>/ from the build directory, `game-builds/` unless `GAME_BUILDS_DIR` points elsewhere; `migrate` copies the e2e fixture Game Build into it. The internal API port, for the publisher, is `127.0.0.1:4001`.

Without Node on the host, `mkdir -p game-builds && docker compose -f docker-compose.dev.yml up --build` works too: its `deps` service installs dependencies when `node_modules` is missing. Create `game-builds/` yourself first, or Docker creates it owned by root and `migrate` cannot copy the fixture into it.

The dev containers run as uid 1000 and write into the repo (`node_modules`, `.next`, generated code), so the host user needs uid 1000 too.

| Command | Does |
| --- | --- |
| `pnpm test` | unit and API tests (Vitest; API tests start PostgreSQL in Testcontainers) |
| `pnpm test:e2e` | Playwright tests through `edge`; the stack must be up, and `pnpm --filter e2e exec playwright install chromium` must have run once. CI runs them on the production stack |
| `pnpm typecheck` | TypeScript across the workspace |
| `pnpm lint` | oxlint |
| `pnpm format` / `pnpm format:check` | Prettier |
| `pnpm db:migrate` | creates and applies a migration from `apps/api/prisma/schema.prisma` inside the running `api` container |
| `pnpm api:client` | writes `apps/api/openapi.json` and `openapi.internal.json` from the route schemas and regenerates the web and publisher clients; commit all four |
| `pnpm publisher` | opens the publisher on http://127.0.0.1:4100 |

UI copy lives in `apps/web/messages/en.json` and `pl.json`; every string goes into both.

### Publishing a Game

`pnpm publisher` opens a form in the browser. Give it the full path of an engine's web export folder: it detects the engine and suggests a slug, tells whether the Hub knows the Game, and asks for the details of a new one or only the version of a new Game Build. **Publikuj** compresses the files locally, copies them with `rsync` into the target's build directory under a new build id, and calls the internal API, which makes that Game Build current and removes the previous one's files.

The target is the dev stack, or the server once `PUBLISHER_SSH_HOST` is set in `.env` (see `.env.example`). The server is reached over SSH with your key: `rsync` for the files and an `ssh -L` tunnel for the internal API, which listens on the server's loopback only. Needs `rsync` and `ssh` on your machine. API modules follow [docs/agents/api-modules.md](docs/agents/api-modules.md).

## The server

The server runs `docker-compose.prod.yml` behind Cloudflare Tunnel ([ADR-0010](docs/adr/0010-one-compose-runs-the-hub.md)). CI publishes images for every merge into `dev` ([ADR-0011](docs/adr/0011-ci-built-images-and-deploys.md)), so the server only pulls them.

**Deploy only with `./deploy.sh`.** It dumps the database before anything changes; running the compose by hand skips that backup.

### First setup

Needs Docker with compose and a user in the `docker` group.

```sh
git clone https://github.com/zawodev/zawosite-v3-react.git ~/projects/zawosite-v3 && cd ~/projects/zawosite-v3
cp .env.example .env   # then uncomment and fill in the server block
mkdir game-builds
```

In the Cloudflare dashboard, give the tunnel one public hostname each for the apex, `www.`, `play.` and `servers.`, all with the service `http://edge:80`; routing past that lives in `infra/nginx/`. The images on GHCR are public, so the server pulls them without logging in.

Daily database dumps run from a systemd user timer:

```sh
systemctl --user link ~/projects/zawosite-v3/infra/systemd/zawosite-backup.service
systemctl --user enable --now ~/projects/zawosite-v3/infra/systemd/zawosite-backup.timer
loginctl enable-linger "$USER"   # so the timer runs while nobody is logged in
```

### Deploying

```sh
cd ~/projects/zawosite-v3 && git pull
./deploy.sh 3.0.9           # any tag, released or not
```

- **A branch in progress:** in GitHub, Actions → Publish → Run workflow on the branch, then `./deploy.sh sha-<first 7 characters of its commit>`. Until the first release, a branch whose migration changes before its merge may leave the database out of step; reset it then (`docker compose down` and remove the `zawosite_postgres` volume). After the first release, deploy tags only.
- **Rollback:** deploy the previous version. If the compose file changed since, check out that version first (`git checkout v3.0.8 && ./deploy.sh 3.0.8`), then `git checkout dev` before the next deploy.
- `git pull` keeps the compose file and scripts current; the images come from the version.

### The previous stack

Nginx Proxy Manager, its tunnel connector and Clobber live in `~/projects/clobber-temp`, outside this repository, until Clobber leaves. They use the same tunnel token as the Hub, and two connectors of one tunnel would split the traffic, so only one stack runs at a time:

```sh
cd ~/projects/zawosite-v3 && docker compose down                          # to the previous stack
cd ~/projects/clobber-temp && docker compose up -d
cd ~/projects/clobber-temp && docker compose down                         # back to the Hub
cd ~/projects/zawosite-v3 && ./deploy.sh "$(grep -oP '(?<=^HUB_VERSION=).*' .env)"
```

Its proxy answers on the service name `edge` too, so the tunnel's hostnames need no change either way. Clobber also needs `api.` pointed at `http://edge:80`; the Hub's `edge` drops requests for it.

### Where things are

- Database dumps: `backups/deploy` (the last 3, one before each deploy) and `backups/daily` (the last 7). Restore one with `docker compose exec -T postgres pg_restore --clean --if-exists -U hub -d hub < backups/daily/<file>.dump`.
- Logs: `docker compose logs <service>`, kept at 3 × 10 MB per container.
- Game Builds: `game-builds/<slug>/<build id>/`, and each Game's thumbnail in `game-builds/<slug>/thumbnails/`, both written by the publisher.
- Game Servers: each one's own compose joins the network `zawosite-games`, names its container `<game>-server` and listens on port 8080.
