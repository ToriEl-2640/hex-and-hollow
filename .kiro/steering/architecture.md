---
inclusion: always
---
# Architecture
- Vanilla ES modules, no build step, no runtime dependencies.
- `src/core` and `src/puzzles` are pure (no DOM, no globals, injected storage). `src/ui` holds DOM code.
- Puzzle logic is immutable-update, seeded-RNG, serializable state so it can be saved and tested.
- Views follow `mount(container, ctx) -> { destroy }`.
- Persistence goes through `core/store`. Never write `localStorage` from views.
- Run `npm run check` (structure + lint) and `npm test` before finishing a change.
