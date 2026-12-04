# zawosite

The Hub: the owner's Games, played in the browser, in English and Polish. Design and decisions live in [CONTEXT.md](CONTEXT.md) and [docs/adr/](docs/adr/).

## Stack

- `apps/web`: Next.js 16 (App Router, Turbopack) with next-intl, every page under `/en` or `/pl`
- `apps/api`: Fastify with Zod route schemas and an OpenAPI document at `/api/openapi.json`; PostgreSQL through Prisma 7
- `infra/nginx`: `edge`, nginx with ngx_brotli, routing every host derived from `PUBLIC_DOMAIN`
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
| `pnpm test:e2e` | Playwright smoke tests through `edge`; the stack must be up, and `pnpm --filter e2e exec playwright install chromium` must have run once |
| `pnpm typecheck` | TypeScript across the workspace |
| `pnpm lint` | oxlint |
| `pnpm format` / `pnpm format:check` | Prettier |
| `pnpm db:migrate` | creates and applies a migration from `apps/api/prisma/schema.prisma` inside the running `api` container |
| `pnpm api:client` | writes `apps/api/openapi.json` from the route schemas and regenerates the web client; commit both |

UI copy lives in `apps/web/messages/en.json` and `pl.json`; every string goes into both. API modules follow [docs/agents/api-modules.md](docs/agents/api-modules.md).
