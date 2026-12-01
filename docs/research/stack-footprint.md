# Stack resource footprint and monorepo tooling

Research for [#6](https://github.com/zawodev/zawosite-v3-react/issues/6), part of the map [#2](https://github.com/zawodev/zawosite-v3-react/issues/2). Written 2026-12-01.

**Question.** What do candidate stacks cost in RAM and CPU on the home server (i5-6400, 4 cores / 4 threads, 8 GB RAM, shared with Game Servers)? Covers the web tier (Next.js standalone vs static export vs a Vite React SPA or Astro), the API tier (NestJS vs Fastify / Hono vs non-Node), the database (PostgreSQL vs SQLite in WAL mode) and monorepo tooling (Turborepo vs plain pnpm workspaces vs Nx vs a single app).

**Short answer.** Every candidate fits in 8 GB with a lot of room left, and at Hub traffic levels CPU is not the constraint. Memory varies by about 100x, from about 1 MiB (a Go binary) to about 170 MiB idle (the current NestJS + Apollo + Prisma API). The current three-container stack idles at roughly 235 MiB of charged memory. Uncapped, it peaks around 0.8–0.9 GB under a synthetic burst, because V8 grows its heap when memory is available. Capped at 256 MiB per Node container, each container stayed under 125 MiB and served every request, at 15–45% lower throughput. Turborepo costs little at runtime: it is a dev and build tool. In this repo it buys a task graph, local caching and `turbo prune` for the Dockerfiles. pnpm 11.25+ now covers the task graph natively but has no output caching.

## Method and caveats

Numbers marked **measured** come from this session. All other numbers are cited from their owner.

- **Machine.** The measurements ran on the owner's workstation (AMD Ryzen 7 5800X, Docker on Fedora 45), not on the server. Each server container got `--cpus=1`. **Memory figures carry over to the server. Throughput figures do not:** an i5-6400 core is slower than a 5800X core, so treat req/s as a ranking, not a capacity. A load test on the real box is already listed under "Not yet specified" on the map.
- **Load.** [autocannon](https://github.com/mcollina/autocannon) 9.0.0, 50 connections, 20 s, no pipelining, running in a separate unconstrained container on the same Docker network. Each figure comes from one run, not an average. For the three fastest servers (node:http, Bun, Go) the single-threaded load generator may be the bottleneck.
- **Memory columns.**
  - *cgroup* is `docker stats` MemUsage: the container's charged memory without inactive page cache. It is close to the memory that is unique to the container.
  - *RSS* is `VmRSS` of the server process, and *peak RSS* is `VmHWM`. RSS also counts the mapped runtime binary, which is shared page cache when several containers use the same image. For Node, roughly the first 50 MiB of RSS is that binary.
  - *Peak cgroup* is the highest `docker stats` sample during the load.
- **Minimal servers.** Each one answers `GET /` with `{"hello":"world"}`. Versions: Node 24.23.0, Fastify 5.12.8, Hono 4.13.23 with @hono/node-server 2.1.11, Express 5.3.0, NestJS 12.6.3 (each adapter), Bun 1.4.5, Go 1.25.
- **Real images.** Built from this repo's `apps/web/Dockerfile` and `apps/api/Dockerfile` on `main` (59a0e3d) with no code changes, and run against `postgres:16-alpine` (16.16) with stock settings. The API was loaded with the GraphQL query `{ allTierlists { id } }` (Prisma 8 RC, one database round trip, empty table). The web image was loaded on `/`, a prerendered page, and on `/user/someone`, a server-rendered page that does not call the API.
- **Not measured:** Astro, a Vite build, SQLite under load, Game Server processes, and build-time memory.

## Summary table

Memory is in MiB. All numbers are **measured**, one CPU per container.

| What | Idle cgroup | Idle RSS | Peak cgroup under load | Peak RSS | req/s (1 core, 5800X) | p99 latency |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| node:http (no framework) | 16.9 | 66.0 | 29.4 | 81.6 | 61,471 | 1 ms |
| Fastify 5 | 23.6 | 78.4 | 31.9 | 98.5 | 50,602 | 1 ms |
| Hono 4 on Node | 21.6 | 71.0 | 34.8 | 88.6 | 51,030 | 1 ms |
| Express 5 | 19.9 | 73.5 | 38.4 | 93.0 | 24,231 | 3 ms |
| NestJS 12, Express adapter (default) | 42.1 | 103.4 | 60.1 | 119.0 | 19,618 | 5 ms |
| NestJS 12, Fastify adapter | 46.3 | 107.4 | 65.6 | 129.3 | 39,334 | 2 ms |
| NestJS 12, NodeAdapter | 44.7 | 105.8 | 63.9 | 126.9 | 43,425 | 2 ms |
| Bun 1.4 `Bun.serve` | 2.7 | 28.9 | 15.0 | 44.2 | 66,297 | 1 ms |
| Go `net/http` (static binary) | 1.2 | 5.6 | 10.8 | 12.2 | 52,742 | 3 ms |
| **Current API image** (Nest 12 + Apollo 5 + Prisma 8 RC), uncapped | 167.8 | 220.2 | 421 | 471.2 | 3,853 | 55 ms |
| Current API image, `--memory=256m` | 89.5 | 150.4 | 123 | 190.9 | 2,118 | 89 ms |
| **Current web image** (Next 16.3 standalone), prerendered `/`, uncapped | 45.9 | 100.3 | 282 | 332.9 | 3,130 | 59 ms |
| Current web image, prerendered `/`, `--memory=256m` | 37.5 | 92.9 | 66 | 130.6 | 2,599 | 63 ms |
| Current web image, SSR page, uncapped | 52.3 | 107.5 | 344 | 402.4 | 400 | 302 ms |
| Current web image, SSR page, `--memory=256m` | 43.8 | 99.3 | 94 | 155.3 | 258 | 384 ms |
| nginx 1.29 serving the same prerendered HTML (14.7 KB) | 12.8 | – | 17.0 | – | 13,600 | 26 ms |
| PostgreSQL 16, stock config, idle | 20.3 | – | 25.4 after API load | – | – | – |

The same runs with `--memory=192m` gave numbers within noise of the 256 MiB runs, and no request failed.

## Web tier

### Next.js standalone (current)

- `output: 'standalone'` copies only the traced files plus a minimal `server.js`. It does not copy `public` or `.next/static` by default, "as these should ideally be handled by a CDN" ([Next.js `output`](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)). The current runtime image adds 42.6 MiB of app files to `node:24-alpine`, for 302 MB in total (**measured**).
- At startup the server preloads every page's JavaScript into memory. `experimental.preloadEntriesOnStart: false` turns that off, but Next.js "doesn't unload these JavaScript modules", so the footprint converges anyway once all pages are hit ([Next.js memory usage](https://nextjs.org/docs/app/guides/memory-usage)).
- By default, generated cache assets are held "in memory (defaults to 50mb) and on disk" ([Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)).
- Self-hosting guidance recommends a reverse proxy such as nginx in front of the Next.js server rather than exposing it directly ([Next.js self-hosting](https://nextjs.org/docs/app/guides/self-hosting)). Nginx Proxy Manager already fills that role here.
- **Measured:** about 46–52 MiB idle cgroup (about 100 MiB RSS). Under 50 concurrent connections and uncapped, it grew to 282–344 MiB. Capped at 256 MiB or 192 MiB, it peaked at 66–95 MiB, served every request, and lost 15–36% throughput. Even a prerendered page goes through the Node server: 3,130 req/s on one core, against 13,600 req/s for nginx serving the same file. The SSR page managed 400 req/s.

### Next.js static export

- `output: 'export'` writes HTML/CSS/JS into `out/`, which "can be deployed and hosted on any web server that can serve HTML/CSS/JS static assets" ([Next.js static exports](https://nextjs.org/docs/app/guides/static-exports)).
- Unsupported features include: dynamic routes without `generateStaticParams()` or with `dynamicParams: true`, Route Handlers that rely on Request, cookies, rewrites, redirects, headers, Proxy, ISR, image optimization with the default loader, Draft Mode, Server Actions and intercepting routes ([same page](https://nextjs.org/docs/app/guides/static-exports)). For the Hub, two of these matter. A Game page per slug must either be generated at build time, so adding a Game means a rebuild, or fetch its data client-side. And sign-in state cannot be read on the server.
- Runtime cost: no Node process. The files go behind any static server; nginx used 12.8 MiB idle (**measured**).

### Vite React SPA

- `vite build` writes static files to `dist` by default ([Vite static deploy](https://vite.dev/guide/static-deploy)). `vite preview` "is not meant as a production server" (same page), so production needs a static file server. The runtime cost then equals the nginx row above.
- No server rendering: all data, including the Game catalog and sign-in state, comes from the API at runtime.

### Astro

- "By default, Astro pages, routes, and API endpoints will be pre-rendered at build time as static pages", and on-demand rendering needs an adapter, such as the Node adapter ([Astro on-demand rendering](https://docs.astro.build/en/guides/on-demand-rendering/)).
- By default Astro renders every UI component "to just HTML & CSS", stripping client-side JavaScript. A `client:*` directive turns a component into an interactive island ([Astro islands](https://docs.astro.build/en/concepts/islands/)).
- Runtime cost: static mode equals the nginx row. With the Node adapter it is a Node process; its memory was not measured here.

### Common to all options

Game Builds are static files: Godot, Unity and Phaser exports served to an iframe, as in v2 (map #2 Notes). They need a static file server or a route that serves files, whatever the web tier is.

## API tier

- **NestJS 12.** Uses the `ExpressAdapter` when no adapter is passed. NestJS v12.3 introduced a `NodeAdapter` (`@nestjs/platform-node`), which "will become the default" in v13. The NestJS docs report the NodeAdapter at about 50% more req/s than Express and about 5% more than Fastify (wrk, 100 connections, Node 24) ([NestJS performance](https://docs.nestjs.com/techniques/performance)). **Measured** here on one core: Express 19.6k, Fastify 39.3k, NodeAdapter 43.4k req/s. Each NestJS variant costs about 20–25 MiB more idle cgroup memory, and about 30–35 MiB more RSS, than the same app on bare Fastify, Hono or Express.
- **NestJS needs a compile step.** It relies on TypeScript decorators. Node's built-in type stripping, stable since v24.12.0 / v25.2.0, does not transform decorators: they "will result in a parser error". It also refuses TypeScript files under `node_modules` and ignores `tsconfig` `paths` ([Node.js TypeScript](https://nodejs.org/api/typescript.html)). A Fastify or Hono API written without decorators, enums or parameter properties can run its `.ts` directly on Node 24.
- **The current API image is far heavier than a bare NestJS app.** It idles at 168 MiB cgroup memory, against 42 MiB for bare NestJS (**measured**). The difference comes from Apollo Server, GraphQL, Prisma 8 RC and the app modules. The image is 1.85 GB, because the runner stage copies the whole pruned workspace with dev dependencies (770 packages in `node_modules/.pnpm`), and it runs `prisma db migrate` on every start, which takes about 7 s to become ready (**measured**).
- **Fastify and Hono.** In Fastify's published benchmark, Fastify 5.12.8 leads Hono 4.13 and Express 5.3.0: 96,901 vs 89,594 vs 61,370 req/s for GET on 4 vCPUs, with `autocannon -c 100 -d 40 -p 10`, run 2026-12-01 ([fastify/benchmarks](https://github.com/fastify/benchmarks)). The Fastify site shows a similar ordering and calls the figures "illustrative" ([fastify.dev/benchmarks](https://fastify.dev/benchmarks/)). These benchmarks come from the Fastify maintainers. Hono "has zero dependencies and uses only the Web Standards", runs on Bun, Deno and Workers, and runs on Node through an adapter ([Hono docs](https://hono.dev/docs/)).
- **Type sharing with Hono.** Hono RPC exports `typeof app` (`AppType`) and the `hc` client infers request and response types from it. In a monorepo, both sides need `"strict": true` and the same Hono version, and the Hono docs recommend TypeScript project references ([Hono RPC](https://hono.dev/docs/guides/rpc)). The current repo shares types through GraphQL codegen instead (`apps/web` runs `graphql-codegen` and has a dev dependency on `api`).
- **Non-Node options.** **Measured:** a Go `net/http` binary idles at 1.2 MiB cgroup memory (5.6 MiB RSS), and Bun's `Bun.serve` at 2.7 MiB (28.9 MiB RSS), against 17–24 MiB cgroup memory for Node servers. Go cannot share TypeScript types with the web tier, so it needs a language-neutral contract such as OpenAPI or a GraphQL schema. Bun runs TypeScript and Hono natively ([Hono docs](https://hono.dev/docs/)).
- **Game Servers cannot import TypeScript types either way.** The wtz Game Server is headless Godot (map #2 Notes), so anything it shares with the Hub needs a language-neutral schema, whatever the API is written in.

## Database

### PostgreSQL 16 (current)

- **Measured:** 20.3 MiB idle cgroup memory with stock settings, 0.01% CPU, and 25.4 MiB after the API load test.
- Stock settings: `shared_buffers` 128 MB (the docs suggest 25% of RAM on a *dedicated* server), `work_mem` 4 MB per sort or hash operation, `maintenance_work_mem` 64 MB ([PostgreSQL 16 resource settings](https://www.postgresql.org/docs/16/runtime-config-resource.html)). Shared buffers only count against the container once pages are touched, so memory grows with the working set up to that cap.
- The server forks "a new process for each connection" ([PostgreSQL architecture](https://www.postgresql.org/docs/16/tutorial-arch.html)), so every Game Server or API instance that holds a connection adds a backend process.
- Prisma 8: PostgreSQL is the one database that becomes Generally Available at 8.0. Every Prisma 8 library is still an `8.0.0-rc.N` release candidate ([Prisma supported databases](https://www.prisma.io/docs/orm/supported-databases), [Prisma release status](https://www.prisma.io/docs/prisma-orm/release-status)). The repo pins `prisma` and `@prisma/orm-postgres` to `latest`.

### SQLite in WAL mode

- No server process: SQLite runs inside the API process. Its default page cache is limited to 2,048,000 bytes ([SQLite pragma `cache_size`](https://www.sqlite.org/pragma.html)).
- Concurrency: "readers do not block writers and a writer does not block readers", but "there can only be one writer at a time". Some cases still return `SQLITE_BUSY`, so "applications should be prepared" ([SQLite WAL](https://www.sqlite.org/wal.html)). `busy_timeout` sets how long a connection waits for a lock ([SQLite pragma](https://www.sqlite.org/pragma.html)).
- Locality: "All processes using a database must be on the same host computer; WAL does not work over a network filesystem" ([SQLite WAL](https://www.sqlite.org/wal.html)).
- Scale: "any site that gets fewer than 100K hits/day should work fine with SQLite", but if "many threads and/or processes need to write the database at the same instant (and they cannot queue up and take turns)", use a client/server engine ([SQLite: when to use](https://www.sqlite.org/whentouse.html)).
- Occasional concurrent writes from Game Servers fit this model if the writes queue up, for example when every write goes through the Hub API. A Game Server opening the database file directly is limited to the same host and to the single-writer rule.
- Tooling status: Prisma 8's SQLite library (`@prisma/orm-sqlite`) is at Early Access, not GA ([Prisma supported databases](https://www.prisma.io/docs/orm/supported-databases)). Node's built-in `node:sqlite` is at Stability 1.2, release candidate, from v25.7.0 according to its history table ([Node.js sqlite](https://nodejs.org/api/sqlite.html)); the repo targets Node 24.

## Monorepo tooling

| | Plain pnpm workspaces | Turborepo (current) | Nx | Single app |
| --- | --- | --- | --- | --- |
| Task ordering across packages | Yes: recursive runs use "a dependency-aware task graph", configured with `tasks` / `dependsOn` in `pnpm-workspace.yaml` (pnpm 11.25+) ([pnpm run](https://pnpm.io/cli/run), [pnpm task orchestration](https://pnpm.io/workspace-task-orchestration)) | Yes, `dependsOn` in `turbo.json` | Yes | n/a |
| Output caching | Not described in the pnpm docs; `--resume-from` only skips tasks that passed in a recorded previous run ([pnpm run](https://pnpm.io/cli/run)) | Local by default; remote is optional: free on Vercel, or self-hosted against an open API spec ([Turborepo remote caching](https://turborepo.dev/docs/core-concepts/remote-caching)) | Local; remote through Nx Cloud ([Nx intro](https://nx.dev/docs/getting-started/intro)) | Build tool's own cache |
| Docker pruning | `pnpm deploy` builds a portable package with an isolated `node_modules`. Before pnpm v12.2.0 it requires injected workspace packages, and the repo pins pnpm 11.25.0 ([pnpm deploy](https://pnpm.io/cli/deploy)) | `turbo prune --docker` writes `out/json`, `out/full` and a pruned lockfile while keeping the monorepo layout ([turbo prune](https://turborepo.dev/docs/reference/prune)); both Dockerfiles use it | Not covered here | Not needed |
| Extras | – | – | Generators, module-boundary rules, plugins that infer tasks ([Nx intro](https://nx.dev/docs/getting-started/intro)) | – |
| Background process | None | None | Nx Daemon, on by default on local machines and off in CI and containers ([Nx daemon](https://nx.dev/docs/concepts/nx-daemon)) | None |
| Install size (npm registry, unpacked) | Already installed | `turbo` 2.11.13 is 0.8 MB, plus the `@turbo/linux-64` native binary at 62.0 MB | `nx` 24.1.0 is 22.1 MB, plus `@nx/nx-linux-x64-*` at 28.7 MB, plus dependencies | – |
| Telemetry | – | Collected unless disabled (`turbo telemetry disable`, `TURBO_TELEMETRY_DISABLED=1` or `DO_NOT_TRACK=1`) ([Turborepo telemetry](https://turborepo.dev/docs/telemetry)) | Not checked | – |

Facts about Turborepo:

- Turborepo is "built on top of Workspaces", so it adds to pnpm workspaces rather than replacing them ([Turborepo repository structure](https://turborepo.dev/docs/crafting-your-repository/structuring-a-repository)). Dropping it leaves the pnpm workspace intact.
- Runtime cost is zero: none of the measured images run `turbo`. The cost is a 62 MB dev binary, one `turbo.json`, telemetry that is on unless disabled, and one more tool to keep updated (`turbo` ^2.10.13 in the root `package.json`, while `eslint-plugin-turbo` is pinned at 2.10.12).
- Just-in-Time internal packages, which ship TypeScript source without a build step, as `@repo/database` does today, "can only be used when the package is going to be used in tooling that uses a bundler". Turborepo "cannot cache a build" for them, and they cannot use `compilerOptions.paths` ([Turborepo internal packages](https://turborepo.dev/docs/core-concepts/internal-packages)).
- The benefit grows with the number of packages and with CI. The current repo has two apps and three packages, and no CI workflow is checked in.

A single app removes the workspace question: for example, one Next.js app with Route Handlers, or one Hono or Fastify server that also serves a built SPA. Web and API types are then shared within one project. Godot Game Servers still need the language-neutral contract described under "API tier".

## Rough budget on the server (estimate)

The figures are derived from the measurements above, not measured on the i5-6400.

- **Current stack, idle:** web about 46 MiB, API about 168 MiB and Postgres about 20 MiB, roughly 235 MiB of charged memory. Each Node process also maps about 50 MiB of shared runtime binary, so the total is roughly 260–330 MiB.
- **Current stack under an unrealistic synthetic burst, uncapped:** about 420 + 340 + 25, roughly 0.8–0.9 GB. With 256 MiB `mem_limit` on the two Node containers, measured peaks were about 125 + 95 MiB.
- **Lightest measured combination:** nginx serving a static web build, a Go or Bun API, and SQLite inside the API process. Idle cgroup memory is roughly 15–20 MiB.
- The remaining ~7 GB is shared with the OS, Docker, Cloudflare Tunnel, Nginx Proxy Manager and the Game Servers, whose footprint was not measured.

## Implications for the decision

These are facts for the owner's grilling ticket. No option is chosen here.

1. **Memory is not the deciding factor at this scale. Process count and memory caps matter more than the framework.** Every option, including the current stack, uses well under 1 GB, against 8 GB. The biggest measured lever was a container `mem_limit`: with 256 MiB, Node peaks dropped from 282–421 MiB to 66–123 MiB, at a cost of 15–45% throughput on synthetic load. The current `docker-compose.prod.yml` sets no limits.
2. **Next.js standalone vs a static web tier.**
   - *Standalone* keeps SSR, cookies on the server, Proxy and Server Actions. It costs one Node process (about 46 MiB idle, about 100 MiB RSS) and serves even prerendered pages about 4x slower than nginx.
   - *Static export, a Vite SPA or static Astro* removes that process but gives up server-side cookies and request-time routes. Per-Game pages then come from a rebuild or a client-side fetch.
   - All options still need a static file server for Game Builds.
3. **NestJS vs Fastify / Hono.**
   - *NestJS* costs about 20–25 MiB more idle memory and a mandatory compile step (decorators). It brings DI, modules and the GraphQL integration already in use. Switching to `@nestjs/platform-node` or the Fastify adapter roughly doubles throughput over the default Express adapter at the same memory.
   - *Fastify or Hono* are lighter and can run TypeScript directly on Node 24. *Hono* adds RPC type sharing, under its strict-mode and same-version constraints.
   - *Go and Bun* are lighter still. *Go* gives up TypeScript type sharing. *Bun* is a second runtime next to Node.
4. **The current API's weight is mostly its stack, not NestJS.** Most of the 168 MiB idle comes from Apollo, Prisma 8 RC and the app modules: bare NestJS idles at 42 MiB. The 1.85 GB image and the migrate-on-start step come from the Dockerfile and can be changed with any framework.
5. **PostgreSQL vs SQLite.**
   - *PostgreSQL* costs about 20 MiB idle plus one process per connection. It accepts network clients (Game Servers in other containers or hosts) and is Prisma 8's only GA target.
   - *SQLite* costs nearly nothing and removes a container and its volume. It allows one writer at a time on the same host, and its Prisma 8 support is Early Access.
   - The Game Server write pattern decides most of this: writes that go through the Hub API fit SQLite's queued single-writer model, while direct writes from several processes favour PostgreSQL.
6. **Monorepo tooling.**
   - *Turborepo* has no runtime cost. It costs a 62 MB dev binary, default-on telemetry and a config file. It buys output caching and `turbo prune`.
   - *Plain pnpm 11.25+* already gives dependency-aware task ordering, but no output caching. `pnpm deploy` replaces `turbo prune`, but it requires injected workspace packages before pnpm v12.2.
   - *Nx* adds generators, boundary rules and a local daemon, and its install is somewhat smaller than Turborepo's native binary (about 51 MB vs 62 MB, plus dependencies).
   - *A single app* avoids workspace tooling entirely.
   - Whichever is chosen, sharing with Godot Game Servers needs a language-neutral contract, so TypeScript-only type sharing does not settle the question.
7. **Open measurement:** throughput and Game Server coexistence on the real i5-6400. This is already listed under "Not yet specified" on the map (load test over SSH).
