# One production compose runs the whole Hub, routing included

`docker-compose.prod.yml` runs everything the Hub needs, so a fresh machine needs one `docker compose up -d`. Its services are:

- `edge`: nginx with ngx_brotli;
- `web`;
- `api`;
- a one-shot `migrate`;
- `postgres`;
- `cloudflared`.

`edge` holds all routing, kept in `infra/nginx/`:

- On the apex, `/` goes to `web` and `/api` to `api`.
- `play.` serves Game Builds with precompressed siblings.
- `servers.<domain>/<game>` proxies WebSockets to the container `<game>-server` on a shared network with a fixed name.
- `www.` redirects to the apex.

The Cloudflare dashboard holds only one rule per hostname, and every rule points to `http://edge:80`. Before this, routing lived in the GUI of Nginx Proxy Manager, where it was not in git, could not be rebuilt on a new machine and could not be tested locally.

`docker-compose.dev.yml` runs the same services except `cloudflared`, and one command starts it. In dev, Next.js and the API run in dev mode with hot reload from a bind mount. `edge` uses the same config on `localhost`, `play.localhost` and `servers.localhost`, so origins, CORS and headers behave as they do in production.

## Considered Options

- **Routing in Nginx Proxy Manager (the previous setup):** the configuration is clicked together in a GUI and lives outside the repository.
- **`cloudflared` as a separate stack:** it would survive `compose down` of the Hub, but a fresh machine would need two steps. The Hub is the only thing the tunnel serves.
- **Dev with only the infrastructure in docker and the apps on the host:** hot reload would be faster, but there would be two things to start. The owner prefers one command.

## Consequences

- Nginx Proxy Manager is retired.
- The previous stack (Nginx Proxy Manager, its `cloudflared` and Clobber) stays in its own folder on the server until Clobber leaves. It uses the same tunnel token as the Hub, so the two stacks never run at once: two connectors of one tunnel would split traffic between them.
- `edge` publishes no host port, so only the tunnel reaches the Hub. The internal API port is published only on `127.0.0.1` ([ADR-0009](0009-internal-api-for-trusted-callers.md)).
- A new Online Game needs no change to the Hub. Its compose joins the shared network `zawosite-games`, names its container `<game>-server` and listens on port 8080; `servers.<domain>/<game>/<path>` reaches it as `/<path>`.
- Every image version is pinned.
- Every container has a healthcheck, `restart: unless-stopped` and `json-file` logs capped at 10 MB × 3 files.
- Every container has a memory limit, based on the [stack footprint research](https://github.com/zawodev/zawosite-v3-react/issues/6):

  | Container | Limit |
  | --- | --- |
  | `web` | 256 MiB |
  | `api` | 256 MiB |
  | `postgres` | 512 MiB |
  | `edge` | 64 MiB |

  That is about 1.1 GiB for the Hub, which leaves about 6 GiB for Game Servers.
- The server runs Fedora with SELinux enforcing, so every bind mount carries `:z`.
- The dev image is based on Debian (`node:24`), not Alpine. That way `node_modules` installed in the container also work on the Fedora host, for IDE types and for tests run by agents.
