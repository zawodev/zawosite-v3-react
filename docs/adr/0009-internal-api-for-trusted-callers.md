# Trusted callers use an internal API port that the internet cannot reach

The API listens on a second port for trusted callers: the publisher and Game Servers. This port is published only on the server's loopback (`127.0.0.1`) and inside the docker network. Nginx Proxy Manager has no route to it.

Trust comes from where the caller sits on the network, not from a secret:

- **Publisher.** It copies Game Build files with `rsync` over SSH, then reaches the internal port through an SSH tunnel (`ssh -L`). Both steps use the owner's SSH key.
- **Game Servers.** They run in docker on the same server and call the port over a shared docker network.

The endpoints that publish Game Builds, verify Game Tokens or record match results exist only on this port, so no request from the internet can reach them. This settles how the publisher authenticates, a question left open in [ADR-0006](0006-game-publishing-outside-git.md).

## Considered Options

- **An Admin token on a public endpoint:** a leaked secret would give anyone on the internet write access to the catalog. Publishing is never meant to be a public feature.
- **A separate publishing service:** this would add a second process with database access, plus a second copy of what a Game is and of the schema.
- **Game Servers calling the public API with a service secret:** the write endpoints would be public, guarded only by the secret, and every call would make a round trip through Cloudflare. The only gain is reaching Game Servers that run off the home server, and those are out of scope.

## Consequences

- Anything running on the server can call the internal port, so the server is trusted as a whole.
- The compose project of a Game Server must join a docker network it shares with the API.
- The internal endpoints live in `apps/api`. They use the same Zod schemas and the same tests as the public ones.
