# Tasks: Hex & Hollow

Status is updated as work lands. `[x]` means implemented and verified.

## Milestone 0: Foundation
- [x] 0.1 Spec, steering, hooks (R-all)
- [x] 0.2 Project scaffold, scripts (`test`, `check`, `start`), prop-test helper

## Milestone 1: Playable foundation (R1, R2, R3, R4.1, R5, R7)
- [x] 1.1 `core/rng`, `core/rooms`, `core/rewards`, `core/progress`, `core/save`, `core/store`, `core/hints`
- [x] 1.2 `puzzles/matching` + tests
- [x] 1.3 UI kit: dom helper, router, modal, toast, CSS tokens
- [x] 1.4 Title screen, mansion map, room screen, Entrance Hall view
- [x] 1.5 Victory overlay, restoration animation, unlock of Clock Room, save/continue

## Milestone 2: Core game (R4.2-R4.4, R5.5)
- [x] 2.1 Clock puzzle logic, tests, view
- [x] 2.2 Memory puzzle logic, tests, view
- [x] 2.3 Potion puzzle logic, tests, view
- [x] 2.4 Achievements, journal (lore, cosmetics)

## Milestone 3: Signature mechanics (R4.5-R4.7, R10)
- [x] 3.1 Mirror logic, tests, view
- [x] 3.2 Garden logic, tests, view
- [x] 3.3 Heart (combined stages) and ending screen

## Milestone 4: Polish (R6, R8, R9)
- [x] 4.1 Progressive hints in every puzzle
- [x] 4.2 WebAudio ambience and SFX, settings screen
- [x] 4.3 Particles, reduced motion, keyboard and touch review
- [x] 4.4 Browser verification at phone and desktop sizes, bug fixes
- [x] 4.5 README and Kiro workflow document

## Verification notes
- Logic: `npm test` (71 tests). Structure and lint: `npm run check`.
- UI: a scripted browser run (Playwright power) played all seven rooms through the real interface at 390x844, with no console errors. Persistence, reset, lore, cosmetics, settings, locked-room feedback and reduced motion were checked at 1280x800.
- Visual revision verified in a browser at 390x844 and 1100x900: all seven rooms in faded and restored states, title, map, puzzles, dialogs and ending. "3D" is CSS depth (parallax layers, tilt, thick tiles), not a rendering engine.
- Not verified: audio was synthesized but could not be heard in the headless sandbox. Hooks were created but only take effect in a new Kiro session.

## Milestone 5: Visual revision (colourful enchanted storybook)
- [x] 5.1 New palette, light UI, glossy bevelled buttons, layered cards
- [x] 5.2 Seven redrawn room scenes in parallax layers with faded/restored states
- [x] 5.3 Colourful title mansion, map facade with 3D tilt, room colour identities
- [x] 5.4 Coloured symbols, books, ingredients, mirror and garden tiles (shape + colour)
- [x] 5.5 Restoration burst, confetti, colourful particles; all motion honours reduced-motion
- [x] 5.6 New app icon, manifest colours, rebuilt web app and Android app
