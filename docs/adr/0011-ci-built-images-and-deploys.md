# CI builds the images, the server pulls any version, and every GitHub Release is deployed

GitHub Actions builds the `web` and `api` images on every PR, as a check. For every merge into `dev` it also tags the version ([ADR-0012](0012-dev-and-main-branches.md)) and publishes the images to GHCR as `ghcr.io/zawodev/zawosite-<app>:<version>`. A branch that is not merged yet gets images only when the owner runs the workflow by hand, tagged `sha-<short commit>`. The server pulls the version named by `HUB_VERSION` and builds nothing. This has three benefits:

- What runs is exactly the image CI tested.
- The server's four cores are not spent on builds while Game Servers are running.
- A rollback is a change of `HUB_VERSION`.

Each service also keeps its `build:` section. If GitHub Actions or GHCR ever becomes unavailable or paid, `docker compose up -d --build` builds on the server instead.

Images carry no domain. Hostnames come from `PUBLIC_DOMAIN` in the server's `.env` at runtime. The web tier reads the `play.` and `servers.` origins on the server and passes them to client components, instead of inlining `NEXT_PUBLIC_*` values at build time. So the same image runs on `localhost` in CI and on the real domain in production.

## Deploying

A deploy is one script, `deploy.sh <version>`. It dumps the database, pulls the images and runs `up -d`. In compose, `migrate` runs before `api` starts.

Any version can be deployed by hand: a release, any tag from `dev`, or a `sha-` image of a branch in progress. The server is where changes meet Cloudflare Tunnel and https, which no local stack reproduces, so trying a change there is part of normal work. `main` still holds only releases ([ADR-0012](0012-dev-and-main-branches.md)); the server simply is not limited to `main`.

Until the first release, nothing on the server is worth keeping. A branch whose migration later changes before its merge leaves the database out of step with every tag; the fix is to reset the database. After the first release, only tags go to the server, because their migrations are final.

Automatic deploy comes later. It will be a systemd timer on the server that notices a new GitHub Release and runs the same script, so nothing outside connects to the server. Every GitHub Release deploys with no human gate, because only finished releases and hotfixes get one ([ADR-0012](0012-dev-and-main-branches.md)).

## Backups

Backups are `pg_dump` only and stay on the server:

- a dump before every deploy, keeping the last 3;
- a daily dump, keeping the last 7.

The owner chose to keep them on the same disk. They protect against mistakes, such as a bad migration or a bug that deletes rows, but not against the disk failing. Losing the server outright is an accepted risk.

Game Build files are not backed up, because the owner keeps every build and its source on their own PC.

## Migrations

A migration never drops or renames anything the previous release still uses. A removal ships one release later (expand/contract). This keeps rolling the image back one version safe: rows written by the new version, such as new comments, stay. The pre-deploy dump is the last resort.

## Considered Options

- **Building on the server (the v2 and old v3 way):** the simplest option. It is kept as the fallback.
- **Deploying only releases from `main` (this ADR's first version):** every check on the real server would have waited for a release, and a release would have been cut just to test something.
- **Push deploys through a self-hosted runner on the server:** GitHub advises against self-hosted runners on public repositories, because a PR from a fork could run code on the server.
- **Push deploys over SSH from GitHub Actions:** SSH would have to be exposed through the tunnel, and a key to the server would sit in GitHub secrets.
- **Off-site backups (Google Drive through `rclone`, or the owner's PC):** declined by the owner.
- **Copying the Postgres volume instead of `pg_dump`:** the files of a running database can be inconsistent.

## Consequences

- GitHub Actions and GHCR are free only because the repository is public. Making it private would bring minute limits.
- The migration rule is part of the definition of done for any ticket that adds a migration.
