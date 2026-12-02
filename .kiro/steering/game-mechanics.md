---
inclusion: always
---
# Game mechanics
- Rooms unlock linearly: Entrance, Clock, Library, Potion, Mirror, Garden, Heart. Heart also needs 24 fragments earned.
- Stars 1-3 from performance. Hints: 3 per attempt; after the first hint, stars drop (2-3 hints: -1, 4+: -2, minimum 1).
- Fragments = room base + stars. Replays award only the improvement.
- Puzzles must be deterministic and have a verified valid solution. Clue puzzles must have exactly one solution (tests enforce this).
- Difficulty ramps inside a room (rounds/boards) and across rooms.
- Failure is gentle: retry, never permanent loss.
