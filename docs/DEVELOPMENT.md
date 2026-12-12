# Developer guide

## Start a checkout

Use Node.js 24 to match CI, npm and Git. Run these commands from the repository root. The release audit expects a Git checkout.

```sh
npm ci
npm run dev -- --port 5173 --strictPort
```

Open [the public edition locally](http://localhost:5173/). The game runs entirely in the browser. Audio starts after a user gesture.

On the configured personal Mac, run `npm run dev:private -- --port 5174 --strictPort` and open [the local edition](http://localhost:5174/). This mode needs the existing external image configured in [vite.config.ts](../vite.config.ts). If it is missing, use the public edition. Keep the two ports separate because browser storage belongs to the origin.

## Follow a round through the code

| Change | Start here | Check alongside it |
| --- | --- | --- |
| Spawn, move, chase, score | [Round](../src/sim.ts) | [Simulation tests](../sim.test.ts) (`drainFX`, `dailyChallenge`, `clubBills`) |
| Doors, props and routes | `layout`, `interior`, `path` in the simulation | `Club.mount` draws zone floors and collision props |
| Input, transitions, sound, HUD | [start, Club.update and finish](../src/main.ts) | [Responsive styles](../src/style.css), receipt PNG export and [browser tests](../browser.spec.ts) |
| Characters, pickups, lobby and furniture | [SVG and canvas art](../src/art.ts) | Texture loading, `pickupArt`, panic frames and hero selection |
| Packaging | [Vite](../vite.config.ts) and [audit](../audit.mjs) | [Pages workflow](../.github/workflows/pages.yml) |

[Web Audio](../src/audio.ts) schedules a 16-bar theme and effects after user input. [Dialogue](../src/dialogue.ts) draws from per-context shuffle bags independently of seeded movement and AI.

The lobby selects a hero and optionally a club or the daily seeded challenge (**Bill Hôm Nay**). The intro starts a round on the chosen (or random) map. Phaser passes movement and elapsed time to `Round.step` in small increments and drains `Round.drainFX()` for world-space popups, speech bubbles, particles, shockwaves, camera shake and hitstop. The HUD reads that state. When a round ends, `finish` records results, offers a thermal receipt PNG export (`exportReceipt`) and shows the replay screen.

## Avoid breaking existing content

- Hero IDs 0–2, NPCs 3–8, pursuers 9–11 and pickups 12–17 share numeric lookups. Check names, art, spawns, effects and UI together before changing an ID.
- Map cells use `y * W + x` on a 25 × 85 grid. Keep collision and pathfinding in cell units. Convert to pixels in rendering. Test the start, exit, all spawns and staff doors after placing furniture.
- The `ktv_v2` localStorage object holds scores, winning hero IDs, badge indices, capture count and mute preference. Version 2 stores independent musicVolume and effectsVolume values from 0 to 1. On loading unversioned scores, keep them as legacy and begin an empty scoreVersion 2 board. Persist on the next save. Preserve existing indices. If the shape changes, test migration from an existing save, an empty save and invalid JSON.
- For repeatable simulation tests, instantiate `new Round(hero, map, seed)`, set the event queue and relevant actors explicitly, then advance at 1/60 second per step. Choosing a map alone does not fix randomized NPCs or events.

## Debug locally

During a development round, inspect `window.debugKTV.round` and `window.debugKTV.fps` in DevTools. Calling `window.debugKTV.start(0, 1)` restarts the selected hero on the first map. The debug object is development-only.

Record the hero, map, NPC and event order, timer, inputs and observed result in [the tracker](TRACKER.md). Use [QA and release checks](QA.md) before shipping.
