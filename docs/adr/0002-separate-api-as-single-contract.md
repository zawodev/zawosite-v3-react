# A separate API is the single contract for every client

The Hub's backend is a separate application from the web tier, and its API is the one contract for every client: the web tier, Games running in the browser, Game Servers and future native clients. This repository holds only the Hub (`apps/web`, `apps/api` and shared packages). Games and their Game Servers live in their own repositories, or have no source at all (archived Game Builds imported from v2), and they reach the Hub only through this API.

## Considered Options

- **Next.js full stack (Route Handlers as the backend):** one process, no CORS, and types shared directly. Rejected for three reasons:
  - The web tier is only one of several clients. Godot and Unity clients need an OpenAPI contract to get typed clients ([REST vs GraphQL research](https://github.com/zawodev/zawosite-v3-react/issues/7)), and in Next.js OpenAPI has to be bolted on.
  - Self-hosted Route Handlers cannot accept WebSockets. The owner wants that option kept open, for example for a live chat.
  - The API that Games depend on would change on the web framework's release cycle.

## Consequences

- The cost is a second Node process (tens of MiB) and a server-side hop from SSR to the API over the Docker network.
- Web and API share types through code generated from the API contract, not by importing each other.
- The owner prefers to expose the API on the Hub's own origin under `/api`, which avoids CORS and cross-site cookies. The domain and authentication decision settles this.
