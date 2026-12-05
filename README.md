# zawosite

The Hub: the owner's Games, played in the browser, in English and Polish. Design and decisions live in [CONTEXT.md](CONTEXT.md) and [docs/adr/](docs/adr/).

## Stack

- `apps/web`: Next.js 16 (App Router, Turbopack) with next-intl, every page under `/en` or `/pl`
- `apps/api`: Fastify with Zod route schemas and an OpenAPI document at `/api/openapi.json`; PostgreSQL through Prisma 7
- `infra/nginx`: `edge`, nginx with ngx_brotli, routing every host derived from `PUBLIC_DOMAIN`
- `docker-compose.prod.yml`, `deploy.sh`, `scripts/`, `infra/systemd`: the server
- `e2e`: Playwright smoke tests against the running stack

## Development

Needs Node 24 with corepack (`corepack enable`) and Docker.

```sh
pnpm dev
```

This installs dependencies on the host, then starts `postgres`, `migrate`, `api`, `web` and `edge` with hot reload. `migrate` also seeds a few sample Games. The Hub answers on http://localhost, the API on http://localhost/api/health, and PostgreSQL on `127.0.0.1:5432` (`hub` / `hub`). Game Builds are served on http://play.localhost/<game>/<build-id>/ from the build directory, which in dev is the e2e fixture in `e2e/fixtures/game-builds` unless `GAME_BUILDS_DIR` points elsewhere.

Without Node on the host, `docker compose -f docker-compose.dev.yml up --build` works too: its `deps` service installs dependencies when `node_modules` is missing.

The dev containers run as uid 1000 and write into the repo (`node_modules`, `.next`, generated code), so the host user needs uid 1000 too.

| Command | Does |
| --- | --- |
| `pnpm test` | unit and API tests (Vitest; API tests start PostgreSQL in Testcontainers) |
| `pnpm test:e2e` | Playwright tests through `edge`; the stack must be up, and `pnpm --filter e2e exec playwright install chromium` must have run once. CI runs them on the production stack |
| `pnpm typecheck` | TypeScript across the workspace |
| `pnpm lint` | oxlint |
| `pnpm format` / `pnpm format:check` | Prettier |
| `pnpm db:migrate` | creates and applies a migration from `apps/api/prisma/schema.prisma` inside the running `api` container |
| `pnpm api:client` | writes `apps/api/openapi.json` from the route schemas and regenerates the web client; commit both |

UI copy lives in `apps/web/messages/en.json` and `pl.json`; every string goes into both. API modules follow [docs/agents/api-modules.md](docs/agents/api-modules.md).

## The server

The server runs `docker-compose.prod.yml` behind Cloudflare Tunnel ([ADR-0010](docs/adr/0010-one-compose-runs-the-hub.md)). CI publishes images for every merge into `dev` ([ADR-0011](docs/adr/0011-ci-built-images-and-deploys.md)), so the server only pulls them.

**Deploy only with `./deploy.sh`.** It dumps the database before anything changes; running the compose by hand skips that backup.

### First setup

Needs Docker with compose and a user in the `docker` group.

```sh
git clone https://github.com/zawodev/zawosite-v3-react.git ~/zawosite && cd ~/zawosite
cp .env.example .env   # then uncomment and fill in the server block
mkdir game-builds
```

In the Cloudflare dashboard, point the apex, `www.`, `play.` and `servers.` of the tunnel at `http://edge:80`. If GHCR refuses a pull, make the `zawosite-*` packages public in their package settings on GitHub, or `docker login ghcr.io` once on the server.

Daily database dumps run from a systemd user timer:

```sh
systemctl --user link ~/zawosite/infra/systemd/zawosite-backup.service
systemctl --user enable --now ~/zawosite/infra/systemd/zawosite-backup.timer
loginctl enable-linger "$USER"   # so the timer runs while nobody is logged in
```

### Deploying

```sh
cd ~/zawosite && git pull
./deploy.sh 3.0.9           # any tag, released or not
```

- **A branch in progress:** in GitHub, Actions → Publish → Run workflow on the branch, then `./deploy.sh sha-<first 7 characters of its commit>`. Until the first release, a branch whose migration changes before its merge may leave the database out of step; reset it then (`docker compose down` and remove the `zawosite_postgres` volume). After the first release, deploy tags only.
- **Rollback:** deploy the previous version. If the compose file changed since, check out that version first (`git checkout v3.0.8 && ./deploy.sh 3.0.8`), then `git checkout dev` before the next deploy.
- `git pull` keeps the compose file and scripts current; the images come from the version.

### Where things are

- Database dumps: `backups/deploy` (the last 3, one before each deploy) and `backups/daily` (the last 7). Restore one with `docker compose exec -T postgres pg_restore --clean --if-exists -U hub -d hub < backups/daily/<file>.dump`.
- Logs: `docker compose logs <service>`, kept at 3 × 10 MB per container.
- Game Builds: `game-builds/`, written by the publisher.
- Game Servers: each one's own compose joins the network `zawosite-games`, names its container `<game>-server` and listens on port 8080.
