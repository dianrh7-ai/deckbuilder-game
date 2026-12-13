[![Make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Make.fun rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/dianrh7-ai/deckbuilder-game/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![Make.fun reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/dianrh7-ai/deckbuilder-game/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

# Mochi's Card Quest — Potions & Poison

A roguelike deckbuilder game built for the Make.fun bounty
["Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
($100 prize pool, 50 paid places, deadline 13 Dec 2026 23:00 WIB).

Mochi the hero cat crosses a haunted toy house: choose your path on a
branching map of 10 rooms — battles, an elite, rest rooms, treasure — and
beat **The Great Vacuum** at the end of the map. One run, one deck, no mercy
from the Dust Bunnies.

## How to play

- **Map:** click a glowing room to enter it. Every path ends at the boss.
- **Battle:** you have **3 Energy** per turn and draw **5 cards**. Click a
  card (or press **1–5**) to play it. The enemy's next move is always shown
  as a big **INTENT** badge — attack, block, buff, or suction.
- **End Turn** (button, **Space**, or **E**): your hand is discarded, the
  enemy acts on its intent, then you draw a fresh hand. Block expires each
  turn; the discard pile reshuffles into the deck when it runs out.
- **Status & combo:** stack **Strength** (Catnip Rush) and **Vulnerable**
  (+50% damage taken, Stink Eye), blunt attacks with **Weak** (Hiss!), and
  chain cards — every **COMBO ×3 refunds 1 Energy**. Big floating numbers
  and status chips show every effect.
- **☠ Poison:** Sardine Stink and rare Rotten Tuna stack Poison on the
  enemy. It ticks for its full stack at the end of every enemy turn, then
  loses 1 stack — a big green **☠ POISON** chip tracks it, and poison can
  finish a fight on its own.
- **⚗ Potions:** a 3-slot belt in the HUD. Click a potion in battle to
  drink it for free (no Energy): Tuna Tonic heals 10, Catnip Flask grants
  +2 Energy, Milk Shield grants +10 Block and draws 1. Elite and Treasure
  rooms drop more potions.
- **Boss phase 2:** below half HP, The Great Vacuum enters
  **⚠ SUCTION OVERDRIVE** — red-hot, glowing eyes, and every attack hits
  for +4. The intent badge always shows the true number.
- **Relics:** Treasure and Elite rooms grant permanent relics (Lucky Bell
  +1 Energy on turn 1, Cardboard Crown 6 starting Block, Fish Charm heal
  after battles, Yarn Heart +10 Max HP), shown as chips on every screen.
- **Win a battle:** add 1 of 3 offered cards to your deck, or skip.
  Elite and treasure rooms offer rarer cards plus a relic.
- **Rest room:** heal 30% of max HP, or upgrade one card (+3 to its numbers).
- **Win the run** by defeating The Great Vacuum. If Mochi's HP hits 0, the
  run ends — press **New Run** and try a different path.
- **M** toggles sound. Everything works with mouse or keyboard.

Starter deck (10 cards): Scratch ×4, Purr Shield ×4, Pounce, Catnap.
Reward pool includes Quick Paw, Yarn Ball, Fish Feast, Sharp Claws,
Cardboard Fort, Zoomies, Hairball, Milk Break, Purrfect Guard,
Double Scratch, Catnip Rush, Stink Eye, Hiss!, Sardine Stink, and rares
Royal Tuna, Thunder Paw, and Rotten Tuna.

Enemies: Dust Bunny, Toy Mouse, Yarn Snake, Sock Gremlin, elite Grumpy
Tabby, and boss The Great Vacuum — each with its own intent pattern.

## Run it

Fully offline, no build step, no external assets (all art is drawn in code,
all sound is synthesized with WebAudio). Open `game/index.html` in a desktop
browser, or serve it:

```
node serve.ts   # then open http://localhost:8080/
```

## Files

- `main.ts` — builds the Make.fun dossier into the output directory
- `serve.ts` — tiny static server for local play (port 8080)
- `shots.json` — screenshot scenes (`?shot=battle|map|reward|end`)
- `game/index.html`, `game/style.css` — page shell and styling
- `game/src/data.js` — cards, enemies, map layout
- `game/src/engine.js` — run and battle rules
- `game/src/render.js` — procedural canvas portraits and card rendering
- `game/src/sound.js` — WebAudio synth effects
- `game/src/main.js` — screens and input
- `game/src/shots.js` — screenshot staging through the real game code
- `screenshots/` — 4 real renders at 1280×720
- `vendor/makefun-game.ts` — vendored Make.fun dossier builder (unmodified)
