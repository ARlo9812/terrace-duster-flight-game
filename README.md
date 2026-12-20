# terrace-duster-flight-game

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/ARlo9812/terrace-duster-flight-game/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/ARlo9812/terrace-duster-flight-game/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**TERRACE DUSTER** — spray 96 rice terraces from a yellow biplane, entry for
the make.fun bounty **"Make the best flight game"**
(`best-flight-game-20261219-1200`).

At sunset, under a smoking volcano, you fly a crop-duster low over flooded
terraced paddies that mirror the sky. The spray plume is the game: it pours
from the boom under your wings, drifts with the crosswind and the living
weather, and coats the field below — fly low and slow, aim upwind, thread
the gold rings strung with lanterns, and stay ahead of the rival dusters
on your wing.

## How to play

- **96 terraced fields in 12 zones** (Ember Steps, Mirror Flats, Volcano
  Apron, River Braid, Palm Shelf, Summit Bowls, Lantern Hollow, Ashen
  Terraces, Monsoon Steps, Copper Channels, Firefly Banks, Last Light
  Crown), eight fields per zone, each with its own crop stage, coverage
  target and medal line. Gold at 92%+, green when the target is met, and
  the results screen maps all 96.
- **24 named crosswinds** push the plane and bend the spray plume; the wind
  changes every zone and the HUD names it so you can compensate.
- **Living weather**: gust fronts, thermal stairs, rain veils, lantern
  calms, crown shear and ember drift roll through on a clock, each one
  pushing, lifting or soaking the plane — and paying score multipliers.
- **12 seasons** recolour the sunset valley and change how fast coverage
  dries and how thick the mist sits. Press **R** to fly the next season.
- **6 modes** with real rule changes: Spray Season, Seed Run, Night
  Lanterns, Storm Chase (double wind, double score), Golden Hour, and
  Free Flight. Keys **1–6** on the title screen.
- **8 hangar biplanes** (Canary, Ember Hawk, Mirror Gull, Palm Runner,
  Volcano Moth, Copper Kite, Lantern Bee, Crown Albatross) with different
  tank, spray width, agility, speed and plume colour. **Q / E** to pick.
- **24 village contracts** rotate every zone — coverage, rings, combo and
  lantern objectives that pay score bonuses and unlock **18 bolt-on
  upgrades** that genuinely widen the boom, deepen the tank, sharpen the
  ailerons or heat the prop.
- **12 rival dusters** fly the same valley on the same clock; the nearest
  one rides your wing spraying their own line, and the live standings
  strip shows your rank of 13.
- **Lanterns** are strung through every gold ring; thread the centre low
  to sweep them up, double at combo x4 and beyond.
- Chase view with the biplane large in frame, its **shadow racing over the
  paddies**, god rays and early stars over the volcano, palm silhouettes
  whipping past, lit instrument gauges for altitude, speed and heading,
  and a contract + weather readout.

Controls: arrow keys or WASD to fly, hold **SPACE** to spray, **SHIFT** to
boost. Mouse and touch work too: press and drag to steer, spraying while
held.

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

- `game/src/data.js` — 96 fields, 12 zones, 24 winds, 12 seasons, 6 modes
- `game/src/hangar.js` — 8 biplanes and 18 upgrades, all stat-real
- `game/src/contracts.js` — 24 contracts and 12 rival dusters
- `game/src/weather.js` — living weather events and gust model
- `game/src/world.js` — flight model, spray coverage, rings, lanterns,
  contracts, levels
- `game/src/render.js` — sunset sky, god rays, volcano, terraces, palms,
  lantern rings, rival, biplane, plume, mist and rain
- `game/src/hud.js` — instruments, contract panel, standings, hangar
  title screen, 96-terrace results map
- `game/src/input.js`, `game/src/audio.js`, `game/src/main.js` — input,
  engine hum, and the game loop with `?shot=` screenshot scenes

Original game, art and names, made for this bounty. MIT licensed.
