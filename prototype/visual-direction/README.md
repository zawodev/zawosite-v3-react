# Prototype: visual direction (issue #13)

Throwaway. Answers one question: **what should the Hub look like?** One page shows the same kitchen-sink scene (top navigation, Game catalog with Game tiles, a Game page header with Game Build version and last-updated date, a comment thread, buttons, inputs, select, dropdown menus, tabs, badges, switches, footer and a background treatment) in three visual styles, each in light and dark. Everything is built on the target stack from ADR-0001: Next.js App Router, Tailwind 4 and shadcn/ui on Base UI (`base-vega`). The prototype is deleted once a style is chosen; the decision lands in a spec or ADR.

This app is standalone. It is not part of the pnpm workspace: its own `pnpm-workspace.yaml` makes this directory a separate pnpm root with its own lockfile.

## Run

From the repo root (Node 24, pnpm 11):

```sh
pnpm --dir prototype/visual-direction dev
```

The script installs dependencies first, then serves <http://localhost:3013>.

- Switch styles with the floating bar at the bottom, or with the `←` and `→` keys; `t` toggles light and dark.
- URLs are shareable: `/?style=afterglow|arcade|folio&theme=dark|light`. Add `&shot=1` to hide the bar.
- `pnpm --dir prototype/visual-direction build` runs `next build`.

## The three styles

| | Style | Character |
| - | ----- | --------- |
| A | **Afterglow** | The current v3 header, refined: calm glass surfaces, the violet-to-blue gradient wordmark, Geist and Geist Mono, soft radii (12 px), a static dot grid under a soft glow. Motion is smooth and short (200 ms lifts and glows). |
| B | **Arcade** | A loud neo-brutalist game cabinet: thick ink borders, hard offset shadows, square corners, Silkscreen pixel type over Space Grotesk, yellow, pink and cyan on cream or deep purple, graph-paper background with scanlines in dark. Motion is snappy and stepped: buttons press into their shadow, a news ticker scrolls. |
| C | **Folio** | A quiet editorial index: Instrument Serif display over Instrument Sans, IBM Plex Mono for metadata, hairline rules, near-square corners, warm paper and ink with one vermilion accent, film grain. The catalog is a numbered list rather than a grid. Motion is slow (400–700 ms fades, underline sweeps, thumbnails going from greyscale to colour). |

The styles differ in layout as well as in tokens. Afterglow uses a card grid and a sidebar on the Game page, Arcade a bento grid and a stat-screen Game page, and Folio an index list and a magazine spread. The shadcn/ui primitives are shared; each style changes them only through CSS variables and a small `data-slot` skin in `app/globals.css`.

## Screenshots

1440 px wide, full page, taken with Playwright's Chromium. The `-menu` shots show the first viewport with the user menu open.

| Style | Dark | Light |
| ----- | ---- | ----- |
| Afterglow | [full](screenshots/afterglow-dark.jpg) · [menu](screenshots/afterglow-dark-menu.jpg) | [full](screenshots/afterglow-light.jpg) · [menu](screenshots/afterglow-light-menu.jpg) |
| Arcade | [full](screenshots/arcade-dark.jpg) · [menu](screenshots/arcade-dark-menu.jpg) | [full](screenshots/arcade-light.jpg) · [menu](screenshots/arcade-light-menu.jpg) |
| Folio | [full](screenshots/folio-dark.jpg) · [menu](screenshots/folio-dark-menu.jpg) | [full](screenshots/folio-light.jpg) · [menu](screenshots/folio-light-menu.jpg) |

## Free design galleries

Each URL was checked to resolve on 2026-12-03.

| Source | Why it helps a game-catalog Hub |
| ------ | ------------------------------- |
| [shadcn/ui Blocks](https://ui.shadcn.com/blocks) | Ready layouts (dashboards, sidebars, sign-in) in the exact component set the Hub uses, so a picked block drops straight in. |
| [shadcn/ui Create](https://ui.shadcn.com/create) | The official project and theme builder (`/themes` now redirects here): try presets, base colours and fonts against real components. |
| [tweakcn](https://tweakcn.com) | Visual editor for shadcn/ui themes with community presets; exports the CSS variables a chosen style would need. |
| [neobrutalism.dev](https://www.neobrutalism.dev) | shadcn-compatible neo-brutalist components; the reference to mine if the Arcade direction wins. |
| [Game UI Database](https://www.gameuidatabase.com) | Thousands of screenshots of real game menus, HUDs and lobbies, searchable by screen type; good for Game pages and lobby flows. |
| [Interface In Game](https://interfaceingame.com) | Curated game UI screenshots and videos, strong on menus and title screens: shows how games present themselves before you press play. |
| [itch.io: browse games](https://itch.io/games) | The closest real product to the Hub: an indie game catalog with tiles, tags, Game pages, devlogs and comments. |
| [Recent](https://recent.design) | Curated web design inspiration; godly.website now redirects here. Use it for bold hero sections and motion ideas. |
| [Awwwards: Games category](https://www.awwwards.com/websites/games/) | Award-winning game and studio sites; shows how far atmosphere and motion can go on a game landing page. |
| [Mobbin](https://mobbin.com) | Real app screens and flows (free tier with limited browsing); useful for comments, profiles, Friends lists and settings. |
| [Land-book](https://land-book.com) | Large, filterable gallery of landing pages; handy for headers, footers and catalog grids, filtered by colour or style. |
| [Fonts In Use](https://fontsinuse.com) | Typography in real projects; the three styles differ most in type, so this helps pick or swap a typeface pairing. |

## Layout of this folder

- `app/page.tsx`: the route; picks a style from `?style=` and mounts the switcher.
- `variants/`: one file per style (`afterglow.tsx`, `arcade.tsx`, `folio.tsx`), each free to lay out the page its own way.
- `components/sampler.tsx`: shared kitchen-sink pieces (buttons, fields, menus, tabs, badges).
- `components/ui/`: shadcn/ui components added with the CLI (`base-vega`, as in `apps/web`).
- `lib/data.ts`: sample Hub content (the five Games and their thumbnails from v2, comments, Friends).
- `screenshots/`: the images above.
