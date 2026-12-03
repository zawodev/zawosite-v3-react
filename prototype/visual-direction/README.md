# Prototype: visual direction (issue #13)

Throwaway. Answers one question: **what should the Hub look like?** It is built on the target stack from ADR-0001: Next.js App Router, Tailwind 4 and shadcn/ui on Base UI (`base-vega`). The prototype is deleted once the choice is made; the decision lands in a spec or ADR.

**Round 3.**
- **Round 1:** Afterglow won; Arcade and Folio are in git history at commit `70d98d8`.
- **Round 2:** the **Ember** palette won; Chartreuse, Moss and Lagoon are at commit `24dfcaf`.

The owner liked the yellow, red and orange colours (Jagiellonia Białystok's) in both themes, the comment section and the Game Build version block. The page still felt slightly generic and machine-made, though. So this round keeps the palette, nudged towards club yellow and red, and compares **three shape languages**.

The three variants share the layout, content and palette. They differ only in corner radius, button shape, borders, type and the few details each one is allowed.

On the two pages:
- **Home (`/`)**: the Game catalog. A bento has wtz featured on the left and four Games beside it. Below it is the full catalog with search, an In Development/Finished filter, an engine filter, sorting and a grid/list toggle.
- **Game page (`/games/wtz`)**: a header with the Game Build block (version, updated date, engine), comments, Game Build history, play settings and more Games.

This app is standalone and not part of the pnpm workspace: its own `pnpm-workspace.yaml` makes this directory a separate pnpm root with its own lockfile.

## Run

From the repo root (Node 24, pnpm 11):

```sh
pnpm --dir prototype/visual-direction dev
```

The script installs dependencies first, then serves <http://localhost:3013>.

- Use the floating bar at the bottom to switch variants (or press `←`/`→`), toggle light/dark (or press `t`), and jump between home and the Game page.
- URLs are shareable: `/?style=ledger|pennant|terrace&theme=dark|light`. Add `&shot=1` to hide the bar.
- `pnpm --dir prototype/visual-direction build` runs `next build`.

## The three variants

| Variant | Character | Shape language |
| ------- | --------- | -------------- |
| **Ledger** | A printed fixture list: hard edges, flat ink. | Square corners (2 px at most) and crisp 1 px rules. The bento and the catalog are a single ruled grid with hairline gutters. Square buttons, avatars and tags; mono labels. The Game Build block is a ruled table. |
| **Pennant** | Club-sticker shapes. | Square cards with pill buttons, inputs and tabs. The featured tile has two chamfered corners and the small tiles one. Tags are pennants with a notched end, and section heads carry a small red flag. A yellow-and-red scarf stripe sits on top of the header. The Game Build block is a row of pills. |
| **Terrace** | Match-poster typography. | Barlow Condensed in caps for headings, titles, buttons and tags. Numerals are tabular: the Game Build block is a dark scoreboard with yellow figures. 4 px corners, flat colour blocks instead of bordered cards, a red rule under the header and heavy rules over sections. |

**Removed on purpose** in every variant: gradient text, glows and glassy blur, uniform `rounded-2xl` cards, icons on every button and meta row, the slow image drift, the hover sheen and the film grain. What stays is one quiet entrance and a small image zoom on hover, and both stop under `prefers-reduced-motion`. The wordmark is now plain text with a small red mark.

## Screenshots

1440 × 900 viewport, taken with Playwright's Chromium. `home` is the first screen (the bento); `game-full` is the whole Game page.

| Variant | Dark | Light |
| ------- | ---- | ----- |
| Ledger | [home](screenshots/ledger-dark-home.jpg) · [game-full](screenshots/ledger-dark-game-full.jpg) | [home](screenshots/ledger-light-home.jpg) · [game-full](screenshots/ledger-light-game-full.jpg) |
| Pennant | [home](screenshots/pennant-dark-home.jpg) · [game-full](screenshots/pennant-dark-game-full.jpg) | [home](screenshots/pennant-light-home.jpg) · [game-full](screenshots/pennant-light-game-full.jpg) |
| Terrace | [home](screenshots/terrace-dark-home.jpg) · [game-full](screenshots/terrace-dark-game-full.jpg) | [home](screenshots/terrace-light-home.jpg) · [game-full](screenshots/terrace-light-game-full.jpg) |

## Free design galleries

Each URL was checked to resolve on 2026-12-03.

| Source | Why it helps a game-catalog Hub |
| ------ | ------------------------------- |
| [shadcn/ui Blocks](https://ui.shadcn.com/blocks) | Ready layouts (dashboards, sidebars, sign-in) in the exact component set the Hub uses, so a picked block drops straight in. |
| [shadcn/ui Create](https://ui.shadcn.com/create) | The official project and theme builder (`/themes` now redirects here): try presets, base colours and fonts against real components. |
| [tweakcn](https://tweakcn.com) | A visual editor for shadcn/ui themes with community presets (radius, fonts and colours). It exports the CSS variables, so it is the quickest way to tune the chosen variant. |
| [Realtime Colors](https://www.realtimecolors.com) | Previews a palette on a real page layout in light and dark; useful for fine-tuning the Ember yellow, red and orange. |
| [Game UI Database](https://www.gameuidatabase.com) | Thousands of screenshots of real game menus, HUDs and lobbies, searchable by screen type; good for Game pages and lobby flows. |
| [Interface In Game](https://interfaceingame.com) | Curated game UI screenshots and videos, strong on menus and title screens: shows how games present themselves before you press play. |
| [itch.io: browse games](https://itch.io/games) | The closest real product to the Hub: an indie game catalog with tiles, tags, Game pages, devlogs and comments. |
| [Recent](https://recent.design) | Curated web design inspiration (godly.website now redirects here). Use it for bold hero sections and motion ideas. |
| [Awwwards: Games category](https://www.awwwards.com/websites/games/) | Award-winning game and studio sites; shows how far atmosphere and motion can go on a game landing page. |
| [Mobbin](https://mobbin.com) | Real app screens and flows (free tier with limited browsing); useful for comments, profiles, Friends lists and settings. |
| [Land-book](https://land-book.com) | Large, filterable gallery of landing pages; handy for headers, footers and catalog grids, filtered by colour or style. |

## Layout of this folder

- `app/page.tsx`, `app/games/[slug]/page.tsx`: the two routes; `?style=` picks the variant.
- `components/hub/`: `shell.tsx` (header, footer, switcher), `home.tsx` (bento and catalog), `game-page.tsx`, `bits.tsx` (menus, selects, tags, Friends). Components carry `hub-*` classes (`hub-featured`, `hub-tile`, `hub-tag`, `hub-build`…) that the variant skins style.
- `app/globals.css`: the Ember tokens, then one skin per variant (`[data-style='ledger']` and so on). The skins mostly restyle shadcn/ui through `data-slot` and `data-variant`.
- `components/ui/`: shadcn/ui components added with the CLI (`base-vega`, as in `apps/web`).
- `lib/data.ts`: sample Hub content (the five Games and their thumbnails from v2, comments, Game Builds, Friends).
- `screenshots/`: the images above.
