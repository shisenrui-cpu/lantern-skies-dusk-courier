# Lantern Skies — Dusk Courier

A complete, original flight game for the browser: thread six lantern
rings over a dusk archipelago, drop lanterns on three village pads,
then land on the home runway before dark.

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/shisenrui-cpu/lantern-skies-dusk-courier/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/shisenrui-cpu/lantern-skies-dusk-courier/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

## The sortie

1. **Thread 6 sky rings** — centre hits and unbroken combos pay extra;
   a missed ring costs hull.
2. **Drop lanterns on 3 glowing pads** (Fisher's Dock, Temple Steps,
   Night Market) — Space releases one of five lanterns; lead the pad,
   because a falling lantern keeps your forward speed.
3. **Land on the home runway** — slow (under 92 kt), gentle and on the
   strip, or the sea gets a vote.

Fuel burns with throttle, the sea breeze pushes you east, and flying
too slowly stalls the wing. Striped fuel balloons refill fuel and hull.
Score rewards rings, pads, combos, a gentle touchdown and whatever
fuel and hull you bring home, graded D to S.

## Controls

- ← → or A/D bank · ↑ ↓ pitch · Shift/Ctrl or W/S throttle
- Mouse-drag steers, mouse wheel trims throttle
- Space drop lantern · P pause · R restart · Enter take off

## Run it

Static files, no build step, no network requests, no assets: open
`game/index.html` in a desktop browser, or serve the folder with any
static HTTP server. `?shot=play|title|drops|landing|win|crash` stages
the showcase moments used for the screenshots.

## Layout

- `game/index.html` + `game/style.css` — the stage
- `game/src/config.js` — tuning constants
- `game/src/world.js` — archipelago course and chase-view projection
- `game/src/plane.js` — flight model: throttle, bank, stall, wind
- `game/src/missions.js` — rings, lantern drops, landing verdict
- `game/src/render.js` — dusk sky, sea, islands, rings, runway, plane
- `game/src/hud.js` — compass tape, instruments, chart, warnings
- `game/src/screens.js` — title, pause, victory and crash screens
- `game/src/input.js` — keyboard and mouse steering
- `game/src/sound.js` — synthesized engine, wind and chimes
- `game/src/shots.js` — deterministic screenshot states
- `main.ts` — hands `game/` and `screenshots/` to the output directory
