# Design: Hex & Hollow

## Stack decision
| Option | Pros | Cons | Verdict |
|---|---|---|---|
| React/Vite | Components, HMR | Build step, deps, bundle size | No |
| Phaser/canvas engine | Rich animation | Heavy; poor a11y for grid/text puzzles | No |
| **Vanilla ES modules + SVG + CSS** | Zero deps, no build, DOM gives free a11y and keyboard/touch, easy tests | Hand-rolled rendering helpers | **Chosen** |

`fast-check` could not be installed (registry blocked in this sandbox), so property-based tests use an in-repo seeded helper (`tests/helpers/prop.js`).

## Layers
```
src/core/    pure, no DOM  : rng, rooms (data), rewards, progress (unlocks, achievements),
                              save (sanitize/migrate), store (state + storage), hints
src/puzzles/ pure, no DOM  : matching, clock, memory, potion, mirrors, garden
src/ui/      DOM           : app (router), dom helper, art (SVG), screens, puzzle views, audio, particles
tests/       node:test     : one file per logic module + helpers
```
Rule: `src/core` and `src/puzzles` never touch `document`, `window`, or `localStorage` directly. Storage is injected. `scripts/validate-structure.mjs` enforces this.

## State shape (saved as JSON, key `hexhollow.save.v1`)
```
{ version, started, rooms:{[id]:{completed,stars,bestMoves,partial}}, fragments:{earned,spent},
  achievements:{[id]:ts}, lore:[ids], cosmetics:{owned:[],active}, progress:{[roomId]:snapshot},
  stats:{hints,completions}, settings:{music,sfx,muted,reducedMotion,particles,timer} }
```
Restoration percent of a room = 100 when completed, else the `partial` percent reported by its puzzle. Mansion restoration = mean over seven rooms.

## Puzzle contract
Logic modules export plain functions over plain objects (immutable updates, seeded RNG). Views implement `mount(container, ctx) -> { destroy }`, where `ctx = { saved, save(snapshot, percent), complete({stars,stats}), sfx, settings, hints }`. The Heart view mounts the Memory, Mirror and Potion views in sequence with different configs.

## Key algorithms
- **Matching**: seeded Fisher-Yates over duplicated symbol ids. Flip -> pending pair -> match or mismatch resolved by a timer in the view (`resolve()` is pure).
- **Clock / Potion**: clues are predicates over a sequence. A brute-force solver enumerates candidates; tests assert exactly one solution per round.
- **Memory**: sequence generated from a seed, `press()` validates the next index. Wrong press costs a retry; zero retries restarts from round 1 with a new seed.
- **Mirrors**: beam trace with direction vectors; `/` maps `(dx,dy)->(-dy,-dx)`, `\` maps `(dx,dy)->(dy,dx)`. A visited set of `(x,y,dir)` ends loops; step cap `w*h*4`.
- **Garden**: BFS gives shortest path, reachability tests, and next-step hints.

## Visuals
Each room scene is one SVG with paired `.broken` / `.fixed` elements and `.dust` / `.sparkle` layers. A single `.restored` class on an ancestor swaps them with CSS transitions, so the restoration animation is driven by real state. Palette is defined as CSS variables.

## Error handling
Storage wrapped in try/catch with in-memory fallback. Save data passes through `sanitize()` (type-checks, clamps, drops unknown ids). Audio failures are swallowed so the game stays playable.

## Testing strategy
Unit and property tests for every puzzle module, rewards, unlocks, achievements, and save/load. UI is verified in a real browser pass.

## Visual revision
Depth uses CSS 3D rather than a rendering engine: scenes are three SVG layers (`.lb`, `.lm`, `.lf`) shifted by `--px/--py` custom properties that `ui/tilt.js` updates from the pointer or device tilt; tiles use `preserve-3d` flips with stacked shadows; the map facade has a gentle perspective tilt. Faded vs restored is a single `.restored` class that animates an SVG `filter` plus the broken/fixed swap, so the transformation is always driven by saved state.
