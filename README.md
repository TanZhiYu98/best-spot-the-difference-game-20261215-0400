# Paper Twins: Twin-Panel Spot the Difference – 36 Scenes, 6 Sets, 342 Differences, 4 Game Modes

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/TanZhiYu98/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/TanZhiYu98/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A pigeon has turned around. A book has slipped off a shelf. Compare two papercut prints and mark each change on either side. Numbered rings and a running ledger track your discoveries. The twin loupe magnifies the same detail on both prints, but the clock runs 50% faster while you look.

![Six finds and four left on the rooftop](screenshots/1-hunt.jpg)

## Play

Run `node serve.ts` with Node 22.18 or later and open [the game](http://127.0.0.1:8080) in desktop Chrome. There is no install or build step. The static files in `game/` contain the artwork, sound synthesis and game logic.

| Control | Action |
|---|---|
| 1–4 or click a mode | Choose Expedition, Time Attack, Zen or Daily Puzzle |
| Arrows and Enter or click a print on the map | Choose a scene |
| Mouse or arrows / WASD | Move the twin crosshairs |
| Click either print, Space or Enter | Mark a difference |
| H | Spend a hint to narrow the search |
| Z or hold Shift | Toggle the 2.2× loupe or use it briefly. Shift also gives finer movement |
| P or Esc | Pause or resume |
| M / F | Toggle sound / fullscreen |
| N or Enter | Continue after a clear or retry after timeout |
| Q | Return to the menu from pause or results |

Each find earns 100 points. Find another within six seconds for double points, then triple points. A miss costs 25 points and five seconds. Three misses within two seconds lock selection for 1.5 seconds. Each timed scene offers three hints at ten seconds and 50 points apiece. The dashed circle lasts four seconds. Hint again after the eight-second cooldown and within 15 seconds for a tighter circle around the same unsolved clue.

## Modes

* **Expedition** awards up to three stars per scene. Finish a scene to open the next. Clear four in a set to open the following set. For three stars, finish with at least 40% of the clock, at most two misses and no hints.
* **Time Attack** starts with 90 seconds. Each find restores four seconds. Time carries forward and difficulty rises every two scenes. Open `/?seed=twins` to replay a particular chain.
* **Zen** opens every scene with unlimited time and free hints.
* **Daily Puzzle** gives everyone the same ten differences for the UTC date.

Campaign stars, fastest clears and mode records stay in local browser storage where available. A link such as `/?set=4&scene=2` opens a specific hunt.

## Collection

| Set | Scenes | Finds per scene | Clock |
|---|---:|---:|---:|
| Tidepool Market | 6 | 7 | 2:30 |
| Glasshouse | 6 | 8 | 2:30 |
| Clockmaker's Bench | 6 | 9 | 2:40 |
| Rooftop Washing Lines | 6 | 10 | 2:50 |
| Night Aquarium | 6 | 11 | 3:00 |
| Snowbound Library | 6 | 12 | 3:10 |

## Verification

Run from the repository root. The browser tools use the Chrome DevTools Protocol. Set `CHROME_PATH` if Chromium is outside the standard locations.

| Command | Purpose |
|---|---|
| `npm test` or `node --test` | Exercise generation, controls, scoring, progression, hint geometry and capture scripts |
| `node tools/balance-probe.mjs` | Check all campaign scenes and 1,200 seeded replays |
| `node tools/run-pixel-audit.mjs` | Compare 48 aligned panel pairs, verify contrast, changed area, hit regions, outside pixels and identical redraws |
| `node tools/capture-shots.mjs` | Replay the four states in `shots.json` and save the browser canvas as JPEG |
| `MAKEFUN_OUTPUT_DIR=out node main.ts` | Package the game, screenshots and deterministic dossier |

The scene builder creates the original print. The planner applies a manifest of edits to a deep copy. Both prints use the same painter and grain seed. In the browser console, `render_game_to_text()` reports the current state and `advanceTime(ms)` steps the simulation at 60 Hz.

Created for the [make.fun spot-the-difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400). Licensed under [MIT](LICENSE).
