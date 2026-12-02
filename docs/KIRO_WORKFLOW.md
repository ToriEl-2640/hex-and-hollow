# How Kiro was used

Only things that actually happened are listed here.

## Specs
`.kiro/specs/hex-and-hollow/` holds `requirements.md` (EARS-style, numbered R1-R10), `design.md` (stack comparison, layers, state shape, algorithms) and `tasks.md` (four milestones). They were written before any game code, and tasks were ticked once verified.

## Steering
Eight files in `.kiro/steering/` (always included): product vision, game mechanics, visual design, architecture, coding conventions, testing, accessibility, asset usage. They set concrete rules that the code follows, for example pure `core`/`puzzles` layers, `h()` instead of `innerHTML`, 44px targets, and "clue puzzles must have exactly one solution".

## Hooks
`.kiro/hooks/` has three command hooks:
- `test-puzzle-logic`: runs the test suite when `src/core`, `src/puzzles` or `tests` JS is saved.
- `lint-on-save`: syntax check and no `console.log`, `debugger` or TODO on any saved JS file.
- `validate-structure-on-create`: required files, a test file per puzzle module, and no DOM globals in the pure layers.

Kiro reports hooks become active at the next session start, so they have not been observed firing. The commands they run (`npm test`, `scripts/lint.mjs`, `scripts/validate-structure.mjs`) were run by hand throughout.

## Powers / MCP
The Playwright power drove a headless browser to play the game end to end, capture screenshots and find real bugs: a CSS class collision that drew giant grey beams in every room scene, a stray "null" from a native `append(null)`, a `hidden` attribute overridden by CSS, a grid class that collided with an SVG animation, and glyphs that did not render. Pages were served through request routing because the browser could not reach the sandbox's local ports.

## Visual revision
The palette, art direction and depth approach were written into `.kiro/steering/visual-design.md`, `design.md` and a new milestone 5 in `tasks.md` before the art was redrawn. The browser tool was used to compare faded and restored rooms and to catch problems such as a washed-out heart and confetti lingering across screens.

## Not used
No custom agents or MCP servers were created. The `fast-check` package was blocked by the sandbox registry, so property-style tests use a small seeded helper (`tests/helpers/prop.js`).

## Demo script (under 3 minutes)
1. 0:00 Title screen and story intro.
2. 0:15 Mansion map: locked rooms and their reasons, energy meter.
3. 0:35 Entrance Hall matching, using a hint once.
4. 1:15 Victory: room brightens, fragments, Clock Room unlocks.
5. 1:55 Mirror Chamber beam puzzle.
6. 2:20 `.kiro` specs, steering, hooks and `npm test`.
7. 2:40 Final map fully restored.
