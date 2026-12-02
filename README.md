# Hex & Hollow

A cozy, whimsical-gothic puzzle adventure for the browser. You are the new caretaker of a dormant magical mansion. Solve one puzzle per room to restore Hollow House.

> A forgotten house. Lost magic. Puzzles waiting to be awakened.

## Play
```
npm start        # serves on http://localhost:8080 (no build step, no dependencies)
```
Any static file server works. Open `index.html` through a server (ES modules need http, not file://).

## The seven rooms
| # | Room | Puzzle |
|---|------|--------|
| 1 | Entrance Hall | Symbol matching (12 tiles) |
| 2 | Clock Room | Chime sequence from clues (3 rounds, one solution each) |
| 3 | Forgotten Library | Rune memory (4 rounds, 3 retries) |
| 4 | Potion Room | Ordered recipes from clues (3 recipes) |
| 5 | Mirror Chamber | Rotate mirrors to guide a light beam (3 boards) |
| 6 | Forgotten Garden | Pathfinding with keys, swipe or pad (2 gardens) |
| 7 | Heart of Hollow House | Three seals combining memory, mirror and potion mechanics |

Rooms unlock in order. The Heart also needs 24 fragments earned. Stars (1-3) come from performance; hints (3 per attempt) lower stars after the first. Fragments = room base + stars, and replays only pay for improvement.

## Android APK
Download `hex-and-hollow.apk` from the [android-latest release](https://github.com/ToriEl-2640/hex-and-hollow/releases/tag/android-latest) and open it on your phone. Android will ask you to allow installs from your browser (sideloading). It is a debug-signed build, not a Play Store release.

The APK is built on GitHub, not on a dev machine: **Actions > Build Android APK > Run workflow** (`.github/workflows/android.yml`). It runs the tests, copies the game into a Capacitor WebView shell, builds with Gradle, and uploads the APK to that release. The game itself stays dependency-free; Capacitor is installed only inside the workflow.

## Development
```
npm test         # 70+ logic tests (node:test), property-style tests with a seeded helper
npm run check    # structure validation + lint
```
- `src/core`, `src/puzzles`: pure logic, no DOM. `src/ui`: DOM and SVG art. See `.kiro/specs/hex-and-hollow/design.md`.
- All art is inline SVG/CSS. All audio is synthesized with WebAudio. No third-party assets (see `docs/ASSETS.md`).
- Saves to `localStorage` under `hexhollow.save.v1`.

## Built with Kiro
See `docs/KIRO_WORKFLOW.md` for how specs, steering, and hooks were used.
