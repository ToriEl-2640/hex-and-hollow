# Requirements: Hex & Hollow

A browser puzzle adventure. The player is a new caretaker who restores a dormant magical mansion by solving one puzzle per room. Theme: **Resurrection**.

Requirements use EARS phrasing ("WHEN ... THE SYSTEM SHALL ..."). IDs are referenced from `tasks.md` and tests.

## R1. Title screen and navigation
- R1.1 THE SYSTEM SHALL show a title screen with the title, tagline, an animated night mansion, and buttons: Begin Your Journey, Continue, How to Play, Settings.
- R1.2 WHEN no save exists, THE SYSTEM SHALL disable Continue. WHEN a save with progress exists, it SHALL enable Continue.
- R1.3 WHEN the player presses Begin Your Journey, THE SYSTEM SHALL open the mansion map. If a save exists, it SHALL ask for confirmation before overwriting it.

## R2. Mansion map
- R2.1 THE SYSTEM SHALL show seven rooms: Entrance Hall, Clock Room, Forgotten Library, Potion Room, Mirror Chamber, Forgotten Garden, Heart of Hollow House.
- R2.2 EACH room SHALL display name, lock state, puzzle status, restoration percentage, and an action.
- R2.3 Locked rooms SHALL be visually distinct (padlock, dimmed, text label) and SHALL NOT be enterable. The reason for the lock SHALL be shown.
- R2.4 Restored rooms SHALL render in their restored art state. The map SHALL show an overall energy meter derived from saved state.

## R3. Progression and unlocks
- R3.1 Rooms unlock in order: Entrance (always) -> Clock -> Library -> Potion -> Mirror -> Garden -> Heart.
- R3.2 WHEN a room's puzzle is completed, THE SYSTEM SHALL unlock the next room.
- R3.3 The Heart SHALL additionally require at least 24 total fragments earned.
- R3.4 Completion SHALL only come from solving the puzzle through its real mechanics.

## R4. Puzzles (each has pure logic, tested independently of UI)
- R4.1 Entrance Hall: 12-tile symbol matching with move counter, optional timer, reset, hint, progress.
- R4.2 Clock Room: three rounds of a chime-sequence puzzle with clues. Each round has exactly one valid solution. Wrong answers return feedback (how many chimes are in the right place).
- R4.3 Library: four rounds of a growing sequence memory game. Three retries before the attempt restarts.
- R4.4 Potion Room: three recipes with ordered ingredients. Ingredients can be added, reordered, removed. Each recipe has exactly one valid answer. Feedback is per slot using symbols as well as color.
- R4.5 Mirror Chamber: three grid boards. Mirrors rotate. The beam is simulated. Loops cannot hang the game. Every board is solvable and starts unsolved.
- R4.6 Garden: two grid boards. Movement by buttons, arrow keys, WASD, and swipe/touch pad. Obstacles block movement. Every board is solvable.
- R4.7 Heart: combines Library memory, Mirror beam and Potion recipe stages. Fully solvable.

## R5. Rewards
- R5.1 Stars (1-3) SHALL be computed from performance and hint use by pure functions.
- R5.2 Fragments SHALL be `base + stars`. On replay, only the improvement over the best earlier result SHALL be awarded.
- R5.3 THE SYSTEM SHALL display total fragments, rooms restored, levels completed, stars, and overall restoration.
- R5.4 Fragments SHALL be spendable on optional lore and cosmetic particle themes. Spending SHALL NOT block progression.
- R5.5 Achievements SHALL unlock from real state: First Awakening, Time Keeper, Master of Patterns, Alchemist, Lightkeeper, Garden Guardian, Keeper of Hollow House, Star Collector, Perfectionist, Scholar.

## R6. Hints
- R6.1 EACH puzzle SHALL offer up to 3 progressively stronger hints per attempt.
- R6.2 THE SYSTEM SHALL clearly label hint use ("Hint 2 of 3") and SHALL reduce stars after more than one hint.

## R7. Persistence
- R7.1 THE SYSTEM SHALL save to localStorage: completed rooms, stars, fragments, achievements, lore, cosmetics, settings, and partial puzzle progress (matching, memory round, mirrors, garden).
- R7.2 IF storage is unavailable or corrupted, THEN THE SYSTEM SHALL fall back to a fresh in-memory state and tell the player.
- R7.3 Reset SHALL require explicit confirmation.

## R8. Audio and atmosphere
- R8.1 Audio SHALL be synthesized in-browser (WebAudio). No third-party recordings.
- R8.2 Music volume, effects volume, and mute SHALL be adjustable and persisted.
- R8.3 THE GAME SHALL be fully playable with sound off.

## R9. Accessibility and responsiveness
- R9.1 All puzzles SHALL be operable by keyboard and by touch. Targets are at least 44px.
- R9.2 State SHALL never rely on color alone (icons, text, patterns also used).
- R9.3 THE SYSTEM SHALL honor `prefers-reduced-motion` and offer a manual toggle.
- R9.4 Layout SHALL work from 320px wide phones to desktop.

## R10. Ending
- R10.1 WHEN the Heart is restored, THE SYSTEM SHALL play a mansion-wide restoration animation and show a completion screen naming the player Keeper of Hollow House.

## Out of scope
Accounts, online leaderboards, third-party assets, and backend services.
