# Fastify, with module structure defined by the repo instead of the framework

The API runs on Fastify with the Zod type provider. Fastify was chosen for being mature and widely documented, and because a route with a Zod schema gives validation, types and OpenAPI in one place ([ADR-0003](0003-rest-openapi-from-zod.md)). It also suits TDD: `app.inject()` sends a real HTTP request through the whole stack without opening a socket. WebSockets, kept open as an option (for example, for a live chat), come from the official `@fastify/websocket` plugin.

Fastify does not impose a structure, so the repo does. A module is one domain area (for example, Games or Users). Its folder layout, file roles, naming and tests are written down in `docs/agents/`, alongside one reference module in the code. Every agent follows that document instead of inventing a layout, and lint rules on import boundaries enforce it where they can. The first ticket that builds the API writes the document together with the reference module.

## Considered Options

- **NestJS (the previous v3 code):** the framework enforces the structure (modules, DI, decorators), which agents follow reliably. Rejected because every endpoint costs several files plus module registration, the DI indirection makes the code harder for the owner to read, and OpenAPI built from decorators drifts from validation unless an extra Zod bridge is added. A small API of about 6–8 modules does not need framework-enforced structure.
- **Hono:** has the neatest Zod/OpenAPI integration, but its server-side ecosystem on Node (sessions, WebSockets) is younger than Fastify's.
- **ASP.NET Core:** the owner knows it from work, and it has OpenAPI, EF Core and SignalR built in. Rejected because it would add a second ecosystem to the repo: two toolchains, test runners and linters, and no Zod schemas shared with the web tier.
- **Spring Boot:** a heavier runtime, with no advantage over ASP.NET Core here.
