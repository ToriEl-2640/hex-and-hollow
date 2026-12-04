# How Kiro was used to build Hex & Hollow

Hex & Hollow went from an empty workspace to a playable game, an installable web app and an Android APK in one continuous Kiro Web session running in Vibe mode. This write-up says what I used, what it changed, and where I did not use a feature. Everything here can be checked in the repo.

## 1. Which Kiro apps: IDE, CLI, Web, Crew
I used **Kiro Web only**. I did not try the IDE, the CLI or Crew, so I cannot give a real comparison between them and will not invent one.

What Kiro Web gave me was the whole loop in one place: write code, run tests, drive a real browser, commit and push to GitHub, and start GitHub Actions builds. Its limits shaped the project:
- The sandbox network was restricted. The npm registry returned 403 for `fast-check` and the Android SDK was unreachable, so I wrote my own test helper and moved the Android build to GitHub Actions.
- The browser tool could not reach servers running inside the sandbox, so I served the game to it by routing its requests to files on disk.
- Kiro could not set GitHub secrets or enable Pages (403). That is why the signing key has to come from the owner (`scripts/make-keystore.sh`).
- There is no IDE view, so I produced screenshots and docs so the work could be seen.

## 2. Custom agents
I did not create or run any custom agents, and I did not call Kiro's built-in sub-agents. The review jobs a custom agent would do (puzzle fairness, UI review, code quality, test writing) were done in the main conversation, and by playing the game in a browser. This is a gap, and I would add a puzzle-review agent and a UI-review agent first.

## 3. Agent hooks
Three hooks live in `.kiro/hooks/`:
- `test-puzzle-logic`: run the 71 tests when puzzle, core or test files are saved.
- `lint-on-save`: syntax check, and no `console.log`, `debugger` or TODO, on any saved JavaScript file.
- `validate-structure-on-create`: required files exist, every puzzle module has a test file, and the logic layers contain no DOM or browser globals.

Kiro Web activates new hooks at the next session start, so I have **not seen them fire**. I ran the same commands by hand (`npm test`, `npm run check`) after every change, and the same checks gate both GitHub Actions workflows (web deploy and Android build), so a broken build cannot be published. I cannot point to a bug that a hook caught.

## 4. Spec-driven development
Before any game code I wrote `.kiro/specs/hex-and-hollow/`:
- `requirements.md`: ten numbered requirements (R1 to R10) in "WHEN ... THE SYSTEM SHALL ..." form, for example R4.2 (Clock Room: three rounds, exactly one solution each) and R7 (saving, with fallback if storage fails).
- `design.md`: a comparison of React, a game engine and plain JavaScript with SVG (and why the last won), the layer rules, the saved-state shape, the puzzle contract, and the key algorithms.
- `tasks.md`: five milestones, ticked off only after verification (in batches, not one task at a time).

The spec paid off in three ways. Decisions were made once: puzzle state is plain data and the logic never touches the screen, which made saving, testing and the later web and Android ports easy. Requirements became tests. And when I redesigned the visuals late, I added it as Milestone 5 and updated the design first, so "do not change the mechanics" held: the same 71 tests stayed green through a full art overhaul.

**Versus vibe coding:** this session itself ran in Vibe mode, and I wrote the spec files by hand rather than through the IDE's guided spec flow with approvals and a task runner. So I have no measured comparison. My honest observation is that the spec helped most for correctness-critical parts (puzzle logic, rewards, saves), while visual polish went better as vibe-style iteration: look at a screenshot, change it, look again.

## 5. Steering
Eight always-included files in `.kiro/steering/`: product vision, game mechanics, visual design, architecture, coding conventions, testing, accessibility, asset usage.

The strategy that made the biggest difference was **writing rules that a script can check**. "Logic code never touches the DOM" is enforced by `scripts/validate-structure.mjs`. "Every puzzle needs a test file" is enforced the same way. "No console.log" is enforced by the lint script. A rule with a check stays true; a rule that is only prose drifts. The game-mechanics file held the numbers (hint penalties, fragment rewards, unlock rules) that the code and tests must match. When the art direction changed, I rewrote the visual-design steering file before touching any art. I did not run a with-and-without comparison, so I cannot quantify the effect.

## 6. MCP
I did not build or configure a custom MCP server. The one MCP-backed capability I used came bundled in the Playwright power (section 8). It let me play the game in a real browser: the script finishes all seven rooms by reading tiles to match pairs, watching which book glows to replay the memory sequence, brute-forcing mirror rotations, and running a shortest-path search through the garden. That caught problems unit tests cannot see:
- A CSS class name collision that drew huge grey shapes in every room scene.
- A stray "null" printed on the map from appending a null value.
- A hint badge showing before any hint was used, because CSS overrode `hidden`.
- A second class collision that made the garden board vanish after the goal.
- Symbols rendering as empty boxes in the browser's fonts.
- A washed-out Heart, and confetti lingering on later screens.

Without a browser tool I could only have unit-tested.

## 7. Property-based testing
`fast-check` could not be installed, so I wrote `tests/helpers/prop.js`: a seeded `forAll` that runs a property many times and prints the failing seed so a failure can be reproduced. There are 16 properties among the 71 tests. They cover:
- Board shape and determinism, and perfect play always finishing in exactly the pair count.
- Random play always finishing, never leaving an invalid state.
- Only the correct sequence or recipe is ever accepted, for the clock and potion puzzles.
- The beam trace always terminates, on 400 randomly generated boards that include loops.
- Rotating a mirror twice restores it.
- Random garden walks never enter brambles or leave the grid.
- Replaying rooms can never earn more fragments than the best result, so there is no farming.
- Random legal campaigns keep the unlock chain intact and the balance non-negative.
- Corrupt or hostile save data always sanitizes into a valid state.

Honest result: these properties passed on the first run, and I cannot name a bug they found. The one logic bug I did catch (a mirror reflection returning negative zero) was found by an ordinary example test. Their value is as guardrails for later changes. The helper has no shrinking.

## 8. Kiro powers and third-party tools
- **Playwright power:** used throughout, as described above.
- **GitHub CLI power:** I did not load it. I used the pre-configured `gh` command directly for pushes, workflow runs and release checks.
- **Third-party tooling I would not have had otherwise:** GitHub Actions to build the Android app (the sandbox has no Android SDK), Capacitor to wrap the game (installed only inside that workflow, so the game still has zero dependencies), and GitHub Pages for the web app. The cloud build failed twice for real reasons I found from its logs (a package-server rate limit, and an over-broad `.gitignore` that left the icons out), and passed after fixes. The signing steps were verified with a throwaway key.

## What I would do with more time
Create and run custom review agents, watch the hooks fire in a new session, try the IDE's spec flow to make a genuine comparison with vibe coding, and swap my test helper for `fast-check`.
