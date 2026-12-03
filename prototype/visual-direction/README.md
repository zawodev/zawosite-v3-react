# Prototype: visual direction (issue #13)

Throwaway. Answers one question: **what should the Hub look like?** It is built on the target stack from ADR-0001: Next.js App Router, Tailwind 4 and shadcn/ui on Base UI (`base-vega`). The prototype is deleted once the choice is made; the decision lands in a spec or ADR.

**Round 2.** Round 1 compared three styles, and **Afterglow** won. Arcade and Folio were rejected as styles, though Arcade's bento catalog was liked. They remain in git history at commit `70d98d8`. This round keeps Afterglow's layout and type, gives it more texture, motion and detail, and compares **four palettes**. Each palette comes in light and dark, on the same two pages:

- **Home (`/`)**: the home page is the Game catalog. A bento on top has one large featured Game (wtz, which the owner can swap) and four smaller tiles. Below it is the full catalog with search, a status filter (In Development or Finished), an engine filter, sorting and a grid/list toggle, so the page still works with many more Games.
- **Game page (`/games/wtz`)**: a header with the Game Build version and last-updated date, comments, Game Build history, play settings and more Games.

This app is standalone and not part of the pnpm workspace: its own `pnpm-workspace.yaml` makes this directory a separate pnpm root with its own lockfile.

## Run

From the repo root (Node 24, pnpm 11):

```sh
pnpm --dir prototype/visual-direction dev
```

The script installs dependencies first, then serves <http://localhost:3013>.

- Use the floating bar at the bottom to switch palettes (or press `←`/`→`), toggle light/dark (or press `t`), and jump between home and the Game page.
- URLs are shareable: `/?style=chartreuse|moss|ember|lagoon&theme=dark|light`. Add `&shot=1` to hide the bar.
- `pnpm --dir prototype/visual-direction build` runs `next build`.

## The four palettes

| Palette | Character |
| ------- | --------- |
| **Chartreuse** | Green-yellow: a crisp lime accent on olive-tinted graphite, with citron highlights. In light mode, buttons stay lime with dark text, and the text accents use a deeper olive so they stay readable. |
| **Moss** | Green-yellow, muted: sage and olive-gold on warm earth tones, with softer contrast. Light mode uses a deep moss button with cream text. |
| **Ember** | Warm amber to tangerine on charcoal and cream, like a lamp-lit room. |
| **Lagoon** | Mint and teal on deep blue-green slate; cool and quiet. |

The variants share everything except colour: background tint, accent, wordmark gradient, glow and button colour.

## What gives Afterglow its character

All of it stays calm, and the background never moves.

- **Texture:** a static dot grid fading out from the top, a soft two-tone accent glow behind the header, and fine film grain over the page.
- **Details:** a gradient hairline under the header and above the footer, corner brackets on the featured tile and the Game page image, mono labels for Game Build versions and dates, a pulsing "live" dot on In Development Games, and a notification dot.
- **Motion:**
  - Tiles rise in once on load, staggered.
  - The featured image drifts very slowly, like a living poster.
  - On hover, a single soft sheen sweeps across a tile, the thumbnail zooms a little and a play button appears.
  - The wordmark gradient slides slowly.
  - Every animation stops under `prefers-reduced-motion`.

## Screenshots

1440 × 900 viewport, taken with Playwright's Chromium. `home` is the first screen (the bento), `home-full` is the whole home page and `game-full` is the whole Game page.

| Palette | Dark | Light |
| ------- | ---- | ----- |
| Chartreuse | [home](screenshots/chartreuse-dark-home.jpg) · [home-full](screenshots/chartreuse-dark-home-full.jpg) · [game-full](screenshots/chartreuse-dark-game-full.jpg) | [home](screenshots/chartreuse-light-home.jpg) · [home-full](screenshots/chartreuse-light-home-full.jpg) · [game-full](screenshots/chartreuse-light-game-full.jpg) |
| Moss | [home](screenshots/moss-dark-home.jpg) · [home-full](screenshots/moss-dark-home-full.jpg) · [game-full](screenshots/moss-dark-game-full.jpg) | [home](screenshots/moss-light-home.jpg) · [home-full](screenshots/moss-light-home-full.jpg) · [game-full](screenshots/moss-light-game-full.jpg) |
| Ember | [home](screenshots/ember-dark-home.jpg) · [home-full](screenshots/ember-dark-home-full.jpg) · [game-full](screenshots/ember-dark-game-full.jpg) | [home](screenshots/ember-light-home.jpg) · [home-full](screenshots/ember-light-home-full.jpg) · [game-full](screenshots/ember-light-game-full.jpg) |
| Lagoon | [home](screenshots/lagoon-dark-home.jpg) · [home-full](screenshots/lagoon-dark-home-full.jpg) · [game-full](screenshots/lagoon-dark-game-full.jpg) | [home](screenshots/lagoon-light-home.jpg) · [home-full](screenshots/lagoon-light-home-full.jpg) · [game-full](screenshots/lagoon-light-game-full.jpg) |

## Free design galleries

Each URL was checked to resolve on 2026-12-03.

| Source | Why it helps a game-catalog Hub |
| ------ | ------------------------------- |
| [shadcn/ui Blocks](https://ui.shadcn.com/blocks) | Ready layouts (dashboards, sidebars, sign-in) in the exact component set the Hub uses, so a picked block drops straight in. |
| [shadcn/ui Create](https://ui.shadcn.com/create) | The official project and theme builder (`/themes` now redirects here): try presets, base colours and fonts against real components. |
| [tweakcn](https://tweakcn.com) | A visual editor for shadcn/ui themes with community presets. It exports the CSS variables, which is the quickest way to fine-tune the chosen palette. |
| [Realtime Colors](https://www.realtimecolors.com) | Previews a palette on a real page layout in light and dark. Useful for mixing palettes, for example Chartreuse's accent on Moss's neutrals. |
| [Game UI Database](https://www.gameuidatabase.com) | Thousands of screenshots of real game menus, HUDs and lobbies, searchable by screen type; good for Game pages and lobby flows. |
| [Interface In Game](https://interfaceingame.com) | Curated game UI screenshots and videos, strong on menus and title screens: shows how games present themselves before you press play. |
| [itch.io: browse games](https://itch.io/games) | The closest real product to the Hub: an indie game catalog with tiles, tags, Game pages, devlogs and comments. |
| [Recent](https://recent.design) | Curated web design inspiration (godly.website now redirects here). Use it for bold hero sections and motion ideas. |
| [Awwwards: Games category](https://www.awwwards.com/websites/games/) | Award-winning game and studio sites; shows how far atmosphere and motion can go on a game landing page. |
| [Mobbin](https://mobbin.com) | Real app screens and flows (free tier with limited browsing); useful for comments, profiles, Friends lists and settings. |
| [Land-book](https://land-book.com) | Large, filterable gallery of landing pages; handy for headers, footers and catalog grids, filtered by colour or style. |

## Layout of this folder

- `app/page.tsx`, `app/games/[slug]/page.tsx`: the two routes; `?style=` picks the palette.
- `components/hub/`: `shell.tsx` (background, header, footer, switcher), `home.tsx` (bento and catalog), `game-page.tsx`, `bits.tsx` (menus, selects, Friends).
- `app/globals.css`: one token block per palette, then the shared Afterglow skin (texture, details, motion).
- `components/ui/`: shadcn/ui components added with the CLI (`base-vega`, as in `apps/web`).
- `lib/data.ts`: sample Hub content (the five Games and their thumbnails from v2, comments, Game Builds, Friends).
- `screenshots/`: the images above.
