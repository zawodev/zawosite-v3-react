# Importing the v2 Games

Working sheet for [Import Gier z v2](https://github.com/zawodev/zawosite-v3-react/issues/41): what to type into the publisher for each Game. Everything here is a proposal for the owner to correct in the publisher; nothing is published by it. The branch is throwaway and never merged.

Sources: the v2 config (`zawosite-v2-vue/frontend/config/games.ts`), each Unity build's `index.html` and `.data` (product version, engine version), `wtz-godot` (`CONTEXT.md`, `docs/versions.md`, `project.godot`, `InputConfig`), and each Unity Game started once in a 1232×693 page, the widest the Game page's frame gets.

## Before publishing

1. **Prepare the Unity folders** on the machine that publishes. The v2 folders hold older builds next to the current one (full-life v4, the-last-raccoon v0.1 and v0.2) and Unity's own `.br`/`.gz` files: 740 MB where 321 MB is needed. The script copies only the build each `index.html` loads, and switches Unity's page to its full-window layout, so the canvas fills the Hub's frame instead of sitting at 784×441 above Unity's footer:

   ```sh
   prototype/v2-games-import/prepare.sh <zawosite-v2-vue>/frontend/public/games <out-dir>
   ```

   wtz needs no preparing: publish `wtz-godot/builds/v0.3/` as it is.
2. **Publish in this order**, oldest first: `/games` lists the newest publish first, and the v2 dates are not carried over. The order keeps the v2 order with wtz on top.
3. **Tags** are created in the publisher's Tag picker (English name, then Polish). The list below shares six Tags between the five Games.
4. Every frame is **16:9**. Every Game is offline (no Game Server).

## Tags

| English | Polish | Games |
| --- | --- | --- |
| Arcade | Zręcznościowa | cleaning-time, ping-pong-in-space |
| Adventure | Przygodowa | full-life |
| Tower defense | Tower defense | the-last-raccoon |
| Card game | Karcianka | wtz |
| Local multiplayer | Lokalny multiplayer | ping-pong-in-space, wtz |
| Game jam | Game jam | the-last-raccoon |

## 1. cleaning-time

- **Folder:** `<out-dir>/cleaning-time` · **Thumbnail:** v2 `cleaning-time/thumbnail.jpg` (1920×1080)
- **Title:** EN `Cleaning Time!` · PL empty (same title)
- **Version:** `1.0` (Unity `productVersion`; the menu says "Legacy edition (3.9.25)") · **Engine:** Unity `6000.1`
- **In Development:** no · **Tags:** Arcade
- **Controls:** WASD, Keyboard (the menu: K picks up and throws, L sprints) · **Game Languages:** EN
- **Check in the Game:** whether it moves on WASD or the arrows.

EN:

```markdown
An arcade game about an energetic preschooler with one ambition: to tidy up every toy in the whole kindergarten, alone, while the other kids fight their own battles in search of their lost chromosomes.

Find a toy, pick it up, throw it into its box, and chain same-toy combos against the clock.
```

PL:

```markdown
Gra zręcznościowa o energicznym przedszkolaku, który ma ambicję posprzątać wszystkie zabawki w całym przedszkolu (sam), podczas gdy jego koledzy i koleżanki toczą własne boje w poszukiwaniu swych utraconych chromosomów.

Znajdź zabawkę, podnieś ją, wrzuć do pudła i łap combosy z takich samych zabawek na czas.
```

## 2. the-last-raccoon

- **Folder:** `<out-dir>/the-last-raccoon` (v0.3 only; v0.1 and v0.2 do not come back) · **Thumbnail:** v2 `the-last-raccoon/thumbnail.jpg`
- **Title:** EN `The Last Raccoon` · PL empty
- **Version:** `0.3` · **Engine:** Unity `6000.1`
- **In Development:** no · **Tags:** Tower defense, Game jam (the menu carries the Ludum Dare 46 badge)
- **Controls:** Mouse · **Game Languages:** EN

EN:

```markdown
The last surviving raccoon in a world without dirt. Defend the electric car of the one who saved you: build turrets and keep them from starving when the power runs out.

A tower defense set in the grime of far too clean cities, made for Ludum Dare 46.
```

PL:

```markdown
Ostatni ocalały szop w świecie pozbawionym brudu. Obroń elektryczny samochód swojego wybawiciela: stawiaj wieżyczki i pilnuj, żeby nie padły z głodu, gdy zabraknie prądu.

Tower defense w brudnym klimacie zbyt czystych miast, zrobiony na Ludum Dare 46.
```

## 3. ping-pong-in-space

- **Folder:** `<out-dir>/ping-pong-in-space` · **Thumbnail:** v2 `ping-pong-in-space/thumbnail.jpg`
- **Title:** EN `Ping Pong in SPACE!` · PL empty
- **Version:** `1.1` · **Engine:** Unity `6000.1`
- **In Development:** no · **Tags:** Arcade, Local multiplayer
- **Controls:** WASD, Arrows, Space (the title screen: "Press SPACE to Start"; v2: up/down arrows or W/S) · **Game Languages:** EN
- **Check in the Game:** whether it is two players on one keyboard only, or also against the computer.

EN:

```markdown
Pong with a cosmic twist, on an arcade cabinet in space. One player on W/S, the other on the arrows; Space starts the match.
```

PL:

```markdown
Pong w kosmicznym klimacie, na automacie w kosmosie. Jeden gracz na W/S, drugi na strzałkach, a spacja zaczyna mecz.
```

## 4. full-life

- **Folder:** `<out-dir>/full-life` (web_v5) · **Thumbnail:** v2 `full-life/thumbnail.jpg`
- **Title:** EN `Full Life: Steal Piwo` · PL empty (the Polish pun is the title)
- **Version:** `0.5.2` (Unity `productVersion`) · **Engine:** Unity `6000.3`
- **In Development:** no · **Tags:** Adventure
- **Controls:** to check in the Game's "Sterowanie" screen; a 3D adventure, so most likely WASD, Mouse and Space · **Game Languages:** PL (the menu reads "Graj, Sterowanie, Wyjdź")
- The menu credits zawodev and Rockey: worth a line in the description.

EN:

```markdown
The evil warlock RaV has stolen your whole beer supply for the May long weekend! Set out on an adventure to win back what is yours and save the holiday.

Made by zawodev and Rockey. The game is in Polish.
```

PL:

```markdown
Zły czarnoksiężnik RaV ukradł całe twoje zapasy piwa na majówkę! Wyrusz w pełną przygód podróż, aby odzyskać, co twoje, i uratować majówkę.

Zrobione przez zawodeva i Rockeya.
```

## 5. wtz

- **Folder:** `wtz-godot/builds/v0.3/` · **Thumbnail:** none fits yet. The v2 `wtz/thumbnail.jpg` shows an older build and the splash logo is square (720×720), so take a 16:9 screenshot of v0.3.
- **Title:** EN `Wielki Turniej Zawodowców` · PL empty (a proper name, kept in both languages)
- **Version:** `0.3` · **Engine:** Godot `4.7` (detected from the `.pck`)
- **In Development:** yes (v1.0 is due 2026-12-18) · **Tags:** Card game, Local multiplayer
- **Controls:** WASD, Arrows, Space, Mouse (player 1 on WASD and Space, player 2 on the arrows and the numpad; the city is clicked) · **Game Languages:** PL
- v2 listed it as online; this build is offline (hotseat and a bot), as #41 says.

EN:

```markdown
A turn-based 1v1 card game inspired by the old flash game Royal Thumble. Two characters fight by secretly laying out sequences of element cards, which then play out along a shared timeline, instead of picking rock, paper or scissors.

Each character plays differently through its own deck, perks and element mastery. Play against a friend at one keyboard, or against a bot. The game is in Polish.
```

PL:

```markdown
Turowa karcianka 1v1 inspirowana starą flashówką Royal Thumble. Dwie postacie walczą, układając w sekrecie sekwencje kart żywiołów, które rozgrywają się na wspólnej osi czasu, zamiast wybierać kamień, papier albo nożyce.

Każda postać gra inaczej dzięki własnej talii, perkom i mistrzostwu żywiołów. Zagraj ze znajomym przy jednej klawiaturze albo z botem.
```

## Featured Games

A proposal, first first: wtz, full-life, the-last-raccoon, cleaning-time, ping-pong-in-space.

## Noticed along the way

- cleaning-time and full-life stay on Unity's splash until the first click inside the frame: the browser holds their sound until then (the Game page brief expects this). Worth a check that the first click on the Game page's frame starts them.
- The Unity Games' own fullscreen button goes with the footer; the Game page has its own.
