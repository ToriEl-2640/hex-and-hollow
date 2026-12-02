---
inclusion: always
---
# Testing
- Runner: `node --test "tests/*.test.js"` (built in). Property tests use `tests/helpers/prop.js` (seeded, reproducible; `fast-check` is unavailable in this sandbox).
- Every file in `src/puzzles/` needs a matching `tests/<name>.test.js` (validated by `scripts/validate-structure.mjs`).
- Required coverage: matching, sequence validation, recipe validation, mirror path simulation, garden movement, level completion, rewards, progress saving, unlock conditions.
- Clue puzzles: brute-force assert exactly one solution. Boards: assert solvable and not solved initially.
- A hook runs the suite when core/puzzle logic is saved.
