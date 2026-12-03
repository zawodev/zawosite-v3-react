# Next.js as a presentation-only web tier

The Hub's web tier is Next.js (App Router, `output: 'standalone'`) with server-side rendering. It was chosen because two needs require HTML from the server: link previews (Discord and other crawlers do not run JavaScript, so `og:` metadata for a Game page must come from the server), and a catalog that depends on who is signed in once Roles arrive. The owner also already knows Next.js. On the home server SSR is not the bottleneck: Next.js idles at about 46 MiB and served about 400 SSR req/s per core in the [stack footprint research](https://github.com/zawodev/zawosite-v3-react/issues/6), against Hub traffic below 1 req/s. The 50 Mbps uplink is the real constraint, and it is addressed by edge caching, not by the rendering model.

Next.js is held to a presentation role by four rules:

1. **Server Components only read.** They render public data and metadata: the catalog, Game pages and `og:` tags.
2. **Interactive and per-User features are client components.** Comments, Friends, Admin screens and settings call the API from the browser (TanStack Query), and Next.js renders only their shell.
3. **No Server Actions and no business logic in Next.js.** Every write goes from the browser to the API ([ADR-0002](0002-separate-api-as-single-contract.md)).
4. **Game Build bytes never pass through the Next.js process.** The play page is a static shell around an iframe.

## Considered Options

- **React Router (framework mode):** also SSR, with a simpler loader model that is easier to unit-test. Rejected because the owner does not know it and its ready-made ecosystem is smaller. It would be the fallback if Next.js complexity becomes a burden.
- **Vite SPA served as static files:** the cheapest runtime, but no link previews without a server-side workaround, and the catalog renders only after JavaScript runs.
- **Astro:** suited to content sites. The Hub is an application with sign-in, Roles and comments.
- **SvelteKit:** light and capable, but it leaves React, shadcn/ui and the owner's experience behind.

## Consequences

- When it renders per-User data, the Next.js server forwards the session cookie to the API. The domain layout must allow that.
- Async Server Components can be tested only end to end (Playwright). Unit tests cover client components and logic.
- Vercel ships some features first, or only, on its own platform; for example, WebSockets in Route Handlers. The rules above keep the Hub away from those features.
