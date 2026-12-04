# Hex & Hollow

A cozy, whimsical-gothic puzzle adventure for the browser. You are the new caretaker of a dormant magical mansion. Solve one puzzle per room to restore Hollow House.

> A forgotten house. Lost magic. Puzzles waiting to be awakened.

![Hex & Hollow overview](docs/screenshots/00-overview.png)

More pictures: [docs/SCREENSHOTS.md](docs/SCREENSHOTS.md). The project story is in [docs/ABOUT.md](docs/ABOUT.md).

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

## Web app (installable PWA)
Live at https://toriel-2640.github.io/hex-and-hollow/ (deployed by `.github/workflows/pages.yml` on every push to `main`; in repo Settings > Pages the source must be "GitHub Actions"). Open it in Chrome or Edge and use **Install app** on the title screen (or the browser's install option). On iPhone, use Share > Add to Home Screen. After the first visit it works offline (`sw.js`).

## Android
Download from the [android-latest release](https://github.com/ToriEl-2640/hex-and-hollow/releases/tag/android-latest) and open it on your phone (Android will ask you to allow installs from your browser).

- **Without signing secrets** the release holds a debug-signed `hex-and-hollow.apk`. Good for trying the game.
- **With signing secrets** the workflow publishes a signed release `hex-and-hollow.apk` plus `hex-and-hollow.aab` (the file the Google Play Console wants).

To get the signed build, run once on your own machine: `./scripts/make-keystore.sh`. It creates your signing key in `signing/` (git-ignored; **back it up**, losing it means you cannot update the app under the same key) and stores it as the four repo secrets the workflow reads. Then run **Actions > Build Android APK > Run workflow**. A signed build cannot be installed over a debug one: uninstall the old app first.

The build runs on GitHub: tests, copy the game into a Capacitor WebView shell, Gradle build, zipalign, apksigner, verify. Capacitor is installed only inside the workflow; the game itself has no dependencies. App icons come from `scripts/make-icons.py` (Python standard library only).

## Development
```
npm test         # 70+ logic tests (node:test), property-style tests with a seeded helper
npm run check    # structure validation + lint
```
- `src/core`, `src/puzzles`: pure logic, no DOM. `src/ui`: DOM and SVG art. See `.kiro/specs/hex-and-hollow/design.md`.
- All art is inline SVG/CSS. All audio is synthesized with WebAudio. No third-party assets (see `docs/ASSETS.md`).
- Saves to `localStorage` under `hexhollow.save.v1`.

## Built with Kiro
See [docs/KIRO_USAGE.md](docs/KIRO_USAGE.md) for the full write-up of how Kiro was used, and `docs/KIRO_WORKFLOW.md` for the short version.

## License
MIT. See [LICENSE](LICENSE). Copyright (c) 2026 Victoria Eloho.
