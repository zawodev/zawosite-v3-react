# API modules

How every module in `apps/api` is built ([ADR-0004](../adr/0004-fastify-with-repo-defined-modules.md)). The Games module, `apps/api/src/modules/games/`, is the reference: when this document and that code disagree, fix one of them in the same PR. Write a new module by copying the Games module's layout, not by inventing one.

## What a module is

One domain area from `CONTEXT.md`, such as Games, Users or Friends. Name it after the glossary term, plural and kebab-case: `games`, `users`, `game-tokens`. A module owns its routes, its response schemas and its queries. Tables live in the one `prisma/schema.prisma`, but each model belongs to exactly one module.

## Layout

```text
apps/api/
├── openapi.json                  the committed contract, written by `pnpm api:client`
├── openapi.internal.json         the same for the internal port, which adds the internal routes
├── prisma/
│   ├── schema.prisma             every model; a comment on a model says which module owns it when the name does not
│   ├── migrations/
│   └── seed.ts                   dev sample data, built from module fixtures
├── scripts/openapi.ts            writes both documents from the route schemas
└── src/
    ├── app.ts                    builds the Fastify app: compilers, error handlers, swagger, one register per module
    ├── server.ts                 reads the environment and listens; no other application file reads process.env
    ├── db.ts                     createPrisma
    ├── openapi.ts                OpenAPI document tweaks shared by every route
    ├── shared/                   code two or more modules need, never module logic
    │   ├── bilingual.ts          the Bilingual schema and helper
    │   └── errors.ts             errorSchema
    ├── test/                     test infrastructure only: container, per-file database, startTestApp, startOfflineApp
    └── modules/
        └── games/
            ├── games.routes.ts       the Fastify plugin: one handler per route, nothing else
            ├── games.publishing.routes.ts  the same for the module's internal routes (Publishing)
            ├── games.schemas.ts      Zod schemas of the module's requests and responses
            ├── games.repository.ts   Prisma queries and the mapping from rows to response shapes
            ├── games.fixtures.ts     writes module data for tests and the dev seed
            ├── games.test.ts         the module's HTTP tests
            ├── controls.ts           a fixed list the module defines (an example of a module-specific file)
            └── game-build-files.ts   the build directory on disk (another module-specific file)
```

## File roles

**`<module>.routes.ts`** exports one `FastifyPluginAsyncZod<{ prisma: PrismaClient }>` named `<module>Routes`. It creates the repository from the plugin options and declares each route with a full `schema`:

- `operationId` in camelCase, verb first (`listGames`, `getGame`). It becomes the function name in every generated client.
- `tags: ['<module>']`.
- `params`, `querystring` and `body` as Zod schemas, so Fastify validates them.
- `response` with every status the route sends, each one a Zod schema. A status missing here is a status the generated clients cannot read.

A handler reads the validated request, calls the repository and either returns the result or sends an error with `reply.code(...).send({ code })`. Handlers hold no queries and no mapping.

**Internal routes** ([ADR-0009](../adr/0009-internal-api-for-trusted-callers.md)), for trusted callers such as the publisher and Game Servers, go in their own plugin, `<module>.<area>.routes.ts`, registered by `app.ts` under the `/internal` prefix only in the internal port's app. They never sit in `<module>.routes.ts`, because everything there is served on the public port, and edge routes `/api` to it.

**`<module>.schemas.ts`** holds the Zod schemas of what the module sends and receives. Every object schema gets `.meta({ id: '<PascalName>' })`, which turns it into a named component in `openapi.json` and a named type in each client. Error schemas from `errorSchema` are the one exception: their codes differ per route. Export the inferred type under the same name (`export type GameSummary = z.infer<typeof GameSummary>`). Field names are camelCase English and follow `CONTEXT.md`. Dates are `z.iso.datetime()` strings, never `Date`.

Constraints from [ADR-0003](../adr/0003-rest-openapi-from-zod.md), because the Godot client generator cannot express the alternatives:

- no `z.union`, `z.discriminatedUnion`, `z.intersection` or `.or()`, which become `oneOf`/`anyOf`/`allOf`;
- `.nullable()` only on primitives (strings, numbers, booleans), which become `nullable: true`. A missing object is expressed by leaving it out of the list or by a separate route, not by a nullable object;
- `.extend()` instead of `.and()` to build a bigger schema from a smaller one (`GameDetail = GameSummary.extend(...)`).

**`<module>.repository.ts`** exports `<module>Repository(prisma)`, which returns an object of async functions named after what they answer (`list`, `find`). Each one runs its Prisma query and maps rows into the response types from the schemas file, so a database column never leaks into the contract. Shared `include` and `where` objects are `const` with `satisfies Prisma.<Model>Include`/`WhereInput`, and row types come from `Prisma.<Model>GetPayload`. A function that finds one thing returns `null` when there is none; the route turns that into an error.

**`<module>.fixtures.ts`** exports functions that write module data the way the real write path would, for example `publishGame(prisma, fixture)` with every field optional except the key. Tests arrange data with fixtures and the dev seed reuses them. When a module gains its own write endpoint, its tests arrange data through that endpoint instead, and the fixture stays for the seed and for other modules' tests.

## Conventions every module follows

- **Bilingual fields** ([ADR-0013](../adr/0013-bilingual-hub-with-locale-prefix.md)) are two columns, `<field>En String` and `<field>Pl String?`, and one field in the contract, `Bilingual` from `shared/bilingual.ts`: `{ en, pl }` with `pl` nullable. The API never picks a language; the web tier does, with the English fallback.
- **Errors** have one shape, `{ code }`, where the code is an UPPER_SNAKE_CASE constant that names the noun and what went wrong (`GAME_NOT_FOUND`). A route declares its own codes with `errorSchema('GAME_NOT_FOUND')` in `response`. `app.ts` answers the rest in the same shape, for every route, so routes do not list them: `ROUTE_NOT_FOUND` (404), `VALIDATION_FAILED` (400), `BAD_REQUEST` (any other 4xx Fastify raises) and `INTERNAL_ERROR` (500). An error never carries a sentence, a stack or a database message; clients translate the code.
- **Lists** have a stable order: the order the domain asks for, then the key as a tiebreak.
- **Registration**: `app.ts` registers each module with `{ prefix: '/api', prisma }`, after the error handlers.
- **Imports**: a module imports from its own folder, `shared/`, `db.ts` and the generated Prisma client in `generated/prisma/` (for `Prisma` types and enums). It never imports from another module; when two modules need the same logic, it moves to `shared/`. A lint rule in `.oxlintrc.json` rejects imports between module folders. Relative imports carry the `.ts` extension.
- **Migrations** are created with `pnpm db:migrate` and follow expand/contract ([ADR-0011](../adr/0011-ci-built-images-and-deploys.md)): a migration never drops or renames anything the previous release still reads.

## Tests

One `<module>.test.ts` per module, next to the code. It tests behaviour through HTTP only:

```ts
let hub: TestApp;

beforeAll(async () => {
    hub = await startTestApp();
    await publishGame(hub.prisma, { slug: 'older' /* ... */ });
});

afterAll(async () => {
    await hub?.close();
});

it('answers GAME_NOT_FOUND for a slug no Game has', async () => {
    const response = await hub.app.inject({ method: 'GET', url: '/api/games/nope' });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toEqual({ code: 'GAME_NOT_FOUND' });
});
```

- `startTestApp()` from `src/test/app.ts` gives each test file its own PostgreSQL database, cloned from one migrated Testcontainers database per run, so files run in parallel without seeing each other's rows. `hub.app` is the public port's app, `hub.internal` the internal port's, over the same database, and `hub.gameBuildsDir` a private build directory.
- `hub.prisma` is for arranging data through fixtures. Assertions go through `hub.app.inject`, never through the database.
- `startOfflineApp()` from `src/test/offline-app.ts` builds the app over a database that never answers, for tests that need no rows (the OpenAPI document, app-level errors, a database outage).
- Describe blocks are named after the route (`GET /api/games/:slug`); test names state the behaviour in domain words.
- Every route has a test for its success response and for each error code it declares. The app-level codes are tested once, in `src/errors.test.ts`.
- Expected values are literals written in the test, never recomputed from the fixture.

## The contract and the clients

After adding or changing a route or a schema, run `pnpm api:client` at the repo root. It writes `apps/api/openapi.json` and `openapi.internal.json` from the route schemas and regenerates, with orval, the web client in `apps/web/src/api/generated.ts` from the first and the publisher's in `apps/publisher/src/api/generated.ts` from the second. Commit all four. CI runs the same script and fails when it changes anything, so the committed contract always matches the code.
