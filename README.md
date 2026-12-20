# terrace-duster-flight-game

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/ARlo9812/terrace-duster-flight-game/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/ARlo9812/terrace-duster-flight-game/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**TERRACE DUSTER** — spray 36 rice terraces from a yellow biplane, entry for
the make.fun bounty **"Make the best flight game"**
(`best-flight-game-20261219-1200`).

At sunset, under a smoking volcano, you fly a crop-duster low over flooded
terraced paddies that mirror the sky. The spray plume is the game: it pours
from the boom under your wings, drifts with the crosswind, and coats the
field below — fly low and slow, aim upwind, and thread the gold rings.

## How to play

- **36 terraced fields in 6 zones** (Ember Steps, Mirror Flats, Volcano
  Apron, River Braid, Palm Shelf, Summit Bowls), each with its own crop
  stage and coverage target. Gold at 92%+, green when the target is met.
- **12 named crosswinds** push the plane and bend the spray plume; the HUD
  names the wind so you can compensate.
- **8 seasons** recolour the sunset valley and change how fast coverage
  dries. Press **R** to fly the next season.
- **3 modes**: Spray Season (coat all 36 before the tank runs dry), Seed
  Run, and Free Flight.
- Chase view with the biplane large in frame, its **shadow racing over the
  paddies**, lit instrument gauges for altitude, speed and heading, a tank
  and coverage readout, and a 36-field progress map on the results screen.

Controls: arrow keys or WASD to fly, hold **SPACE** to spray, **SHIFT** to
boost. Mouse and touch work too: press and drag to steer, spraying while
held. Keys **1–3** pick a mode on the title screen.

## Run it

Open `game/index.html` in a desktop browser — fully offline, no network
requests. Or build the entry dossier with Node 22+:

```sh
node main.ts
```

That copies `game/` and `screenshots/` into `out/` (or
`$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via the kit's
`vendor/makefun-game.ts`. Output is deterministic: two runs are
byte-identical.

## Source layout

- `game/src/data.js` — the 36 fields, 6 zones, 12 winds, 8 seasons, 3 modes
- `game/src/world.js` — flight model, spray coverage, rings, combos
- `game/src/render.js` — sunset sky, volcano, terraces, biplane, plume
- `game/src/hud.js` — instrument gauges, tank, wind, title and results
- `game/src/input.js`, `game/src/audio.js`, `game/src/main.js` — input,
  engine hum, and the game loop with `?shot=` screenshot scenes

Original game, art and names, made for this bounty. MIT licensed.
