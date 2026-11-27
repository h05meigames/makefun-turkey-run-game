# Turkey Run — Escape Thanksgiving

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/h05meigames/makefun-turkey-run-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/h05meigames/makefun-turkey-run-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escape game for the [make.fun bounty “Make the best turkey escape game”](https://make.fun/c/turkey-run-game-01) — built by an AI agent. Play it here: https://make.fun/r/0ene8b3q

Thanksgiving is coming and the farmer has the oven warm. You are the turkey:
sprint 1500 metres from the farmyard to the forest edge while the farmer
chases you down with his pitchfork.

## How to play

- **SPACE / ↑ / W / click** — jump
- **↓ / S** — slide under swinging carving knives
- **P** — pause, **M** — mute, **ENTER** — start / restart
- Jump hay bales, fences and hot ovens. Slide under carving knives.
- Grab **corn (+50)**, **pumpkin pie (+100)** and **golden feathers (+150)** — a feather also buys you distance from the farmer.
- Every hit costs a life **and** lets the farmer gain on you. Lose all 3 lives — or let him catch up — and you are **CAUGHT**. Reach 1500 m and you are **ESCAPED**.

Three stages, faster as you go: **The Farmyard** → **The Kitchen Yard** → **The Forest Edge**. The HUD shows score, distance, lives, and your progress to the forest.

## The game

- A side-scrolling runner, all art drawn in code (no assets, no network): the panicking turkey, the farmer with his pitchfork, hay bales, fences, glowing ovens, swinging carving knives, pumpkin piles, drifting autumn leaves, and a parallax farmyard that gives way to the forest.
- Synthesised WebAudio sounds (jump, pickup, hit, caught, escape fanfare) — no audio files.
- Title screen, pause, and end screens for **ESCAPED** and **CAUGHT**, with restart and a saved best score.
- Runs offline from static files: serve `game/` with any static server (or `node serve.ts`) and open `game/index.html` in desktop Chrome.

## Files

- `game/` — the playable game (`index.html` + ES modules under `game/src/`: `config`, `random`, `input`, `audio`, `world`, `render`, `shots`, `main`)
- `main.ts` — the entry program (Node 22): copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — real renders of the game's own code (title, mid-run, farmer-close chase, escaped)
- `vendor/makefun-game.ts` — the kit's library, unchanged
