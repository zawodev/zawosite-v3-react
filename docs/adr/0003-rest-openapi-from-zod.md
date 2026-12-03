# REST with an OpenAPI contract generated from Zod route schemas

The API is REST. Its OpenAPI document is generated from the Zod schemas declared on each route, so one schema gives request validation, TypeScript types and the published contract. Every client builds on that contract: the web tier through a generated client ([orval](https://github.com/orval-labs/orval): TanStack Query hooks and Zod schemas), Godot through OpenAPI Generator's `gdscript` target, and later native clients through their own generators.

The API is deliberately **not versioned**. Its clients are the owner's own: the web tier in this repo, and Games and Game Servers in repos that are also maintained by the owner. So a breaking change ships together with the matching fix in the affected Game's repo, and the two are deployed together. A `/api/v2` is introduced only if a client the owner cannot update in step ever appears.

## Considered Options

- **GraphQL (the previous v3 code):** the web tooling is mature, but the [REST vs GraphQL research](https://github.com/zawodev/zawosite-v3-react/issues/7) found only small or abandoned GraphQL clients for Godot and Unity, with no typed code generation. GraphQL errors can also arrive with status 200, and POST requests are never cached at the edge.
- **Hybrid (GraphQL or tRPC for the web tier, REST for Games):** each client would get its best tooling, but there would be two API surfaces to keep consistent, test and secure.
- **Hand-written OpenAPI (spec-first):** the contract and the validation would drift apart.

## Consequences

- Schemas must avoid `oneOf`/`anyOf`/`allOf`, because the GDScript generator cannot express them.
- Deploying a breaking API change means coordinating with a new Game Build of every Game that calls the changed endpoint.
