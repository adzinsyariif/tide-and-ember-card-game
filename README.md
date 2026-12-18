# Tide & Ember

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/adzinsyariif/tide-and-ember-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/adzinsyariif/tide-and-ember-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original duelling card game that runs offline in desktop Chrome from
static files — no build step, no network requests, no external assets.

You face **the Warden** across a felt table. Both duellists start at 30 life
with a 40-card deck drawn from 20 original cards across four suits, each
told apart by colour and shape: **≈ Tide** (blue), **▲ Ember** (orange),
**✿ Thorn** (green) and **ϟ Storm** (gold).

## How it plays

- Spend **aether** (3 per turn, growing to 6) on cards: damage, piercing
  strikes, shields, heals, drains, burns, card draw and aether surges.
- **Resonance:** playing a second card of the same suit in one turn gives
  it +2 power. **Counter:** a suit that beats the Warden's last suit
  (Tide → Ember → Thorn → Storm → Tide) also gains +2. Cards show their
  live bonus before you commit.
- **The Warden telegraphs its intent** every turn, so each hand is a real
  decision: shield the incoming hit, heal through it, or race it down.
- Shield halves each turn, burn ticks twice, unspent aether is wasted.

Mouse: click a card, click End Turn. Keyboard: `1`–`8` play a card,
`E` ends the turn, `R` restarts, `Enter` starts. Sounds are synthesized
with WebAudio — there are no audio files.

## Layout

- `game/index.html` + `game/styles.css` — the table and card look.
- `game/src/cards.js` — suits and the card pool.
- `game/src/engine.js` — duel rules, resonance/counter bonuses, Warden AI.
- `game/src/render.js` — title, table, win and loss screens.
- `game/src/audio.js` — WebAudio sound effects.
- `game/src/main.js` — boot and input (`?scene=duel|title|win|loss` opens
  a staged moment, used for the entry screenshots).
- `main.ts` — copies `game/` and `screenshots/` to the output directory
  and writes `dossier.json` via `vendor/makefun-game.ts`.

Serve `game/` with any static server and open it in Chrome to play.
