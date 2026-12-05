# PostgreSQL with Prisma 7, and no prerelease dependencies in production

The Hub stores its data in PostgreSQL and accesses it through Prisma 7, the current stable release. No production dependency may be a prerelease (alpha, beta or RC). The previous v3 code was built on Prisma 8 RC, which still ships as `8.0.0-rc.N`. The move to Prisma 8 is a separate ticket, taken once it is stable.

One exception: the `migrate` image may hold prereleases that come with the stable Prisma CLI. The image needs the CLI to run `prisma migrate deploy`, and `prisma@7.10.1` depends on Prisma Studio (`@prisma/studio-core`), which pulls `@visx/*` alphas; the CLI does not start without them. The image runs once per deploy, serves nothing and never starts Studio, so that code is never executed. The `api` image leaves the CLI out and stays free of prereleases.

## Considered Options

- **SQLite (WAL mode):** no server process at all, and its single-writer model would fit, because every write goes through the API ([ADR-0002](0002-separate-api-as-single-contract.md)). Rejected because PostgreSQL costs about 20 MiB idle on an 8 GB machine, handles concurrent writes from comments, Friends and future realtime features without queuing, and has GA support in every ORM considered. Prisma's SQLite support is still Early Access.
- **Drizzle:** its schema lives in TypeScript and its queries are close to SQL, but the stable line is 0.x and 1.0 is still in beta: the same churn risk as Prisma 8.
- **Kysely:** a query builder with full control, but more hand-written code than an ORM, and no generated client.
