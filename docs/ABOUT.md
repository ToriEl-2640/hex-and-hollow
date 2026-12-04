# About the project

## Inspiration

The theme was Resurrection, and I wanted to interpret it literally and gently: not as a horror story about the dead, but as a cozy story about a house that has gone quiet and can be awakened.

I have always been drawn to the flair of magical worlds—their wonder, mystery, and the feeling that something extraordinary might be hiding behind an ordinary door. That inspired me to imagine Hollow House, a magical mansion that has forgotten its magic. You are its new caretaker, and each room is a puzzle waiting to be awakened.

I also wanted solving the puzzles to be what brings the house back to life. Nothing in Hex & Hollow is just decoration that changes when you press a button. The colour returns to a room, the windows light up, and the flowers bloom because the saved game state records that the puzzle has been solved.

For me, resurrection became more than bringing something back. It became the joy of restoring wonder, one room at a time.

## What it does
Hex & Hollow is a colourful puzzle adventure for phones and browsers with seven rooms:

| Room | Puzzle |
|---|---|
| Entrance Hall | Match pairs of magical symbols |
| Clock Room | Deduce the order of chimes from clues |
| Forgotten Library | Repeat a growing pattern of glowing books |
| Potion Room | Put ingredients in the right order from a scrambled recipe |
| Mirror Chamber | Rotate mirrors to steer a beam of light |
| Forgotten Garden | Find a path through brambles |
| Heart of Hollow House | Three seals that combine the earlier mechanics |

You earn 1 to 3 stars per room, with three progressively stronger hints. Stars become magic fragments, which unlock lore and particle themes, and the Heart opens only after the rest of the house is restored. It is installable as a web app, works offline, and ships as an Android APK.

## The look: why it belongs in the Costume Contest
I entered Hex & Hollow in the **Costume Contest** because the interface is the heart of it. Every screen is hand-drawn inline SVG and CSS in a colourful enchanted-storybook style, using lavender, teal, coral, butter yellow, mint, sky blue and berry purple on warm cream, with deep indigo for text you can read.

- **Seven rooms, seven colour identities.** The Entrance Hall is coral, teal and gold. The Clock Room is sky blue and lavender. The Library is berry purple and turquoise. The Potion Room is mint and coral. The Mirror Chamber is aqua and lilac. The Garden is green, pink and yellow. The Heart glows in every colour at once.
- **A transformation you cause.** Rooms begin faded and dusty. Solving a puzzle returns the colour, lights the windows, blooms the flowers, floats the books into place and sets off a burst of sparkles and confetti.
- **Depth without an engine.** Each room is three parallax layers that follow your pointer or phone tilt. Tiles flip with real thickness, buttons are glossy and bevelled, and the mansion map tilts in perspective.
- **Beautiful for everyone.** Every symbol also has its own shape and label, targets are large, and all motion can be switched off.

## How I built it
The game is plain JavaScript modules with no runtime dependencies and no build step. All art is hand-written inline SVG and CSS, and all sound is synthesized in the browser with WebAudio. There is one rule that shaped everything: **puzzle logic is pure and separate from the screen.** Every puzzle is plain data plus functions, so it can be tested, saved and loaded without a browser.

I used Kiro Web to work spec-first: requirements, a design document and a task list before the first line of game code, then eight steering files for rules like the colour palette and "logic never touches the DOM". A few of the ideas are small enough to show as maths.

**Rewards.** A room's fragments are its base plus its stars, and replaying only pays for improvement, so farming is impossible:

$$F(r,s) = b_r + s, \qquad \text{award} = \max\bigl(0,\; F(r,s_{\text{new}}) - F(r,s_{\text{best}})\bigr)$$

**Mirrors.** A beam travelling in direction $(dx, dy)$ that hits a `/` mirror leaves in direction $(-dy,\,-dx)$, and on a `\` mirror in direction $(dy,\,dx)$. To stop light from looping forever, the trace remembers every state $(x, y, dx, dy)$ it has visited, so it ends within at most $4wh$ steps on a $w \times h$ board.

**Fair puzzles.** The clock and potion puzzles are written as clues, and a test brute-forces every candidate answer to prove each round has exactly one solution. The hardest clock round searches $12\cdot 11\cdot 10\cdot 9 = 11{,}880$ sequences, and the hardest potion round $7\cdot 6\cdot 5\cdot 4\cdot 3 = 2{,}520$ orderings. Each finds exactly one answer.

**Mirror boards.** A board with $n$ rotatable mirrors has $2^n$ arrangements, small enough to check every one to prove each board is solvable and does not start solved.

## What I learned
- **Rules that a script can check stay true.** Steering written as prose drifts. Steering backed by a check (a structure validator, a lint script, tests) held the whole way through.
- **Unit tests are not enough for a game.** Playing it in a real browser found bugs no test would have: a CSS name clash that drew giant shapes in every room, a board that vanished after the goal, and symbols that rendered as empty boxes.
- **Deterministic puzzles are a design tool.** Making every puzzle solvable and checkable up front removed a whole class of "is this fair?" worries.
- **Accessibility shapes the art.** Because colour can't be the only signal, every symbol also has its own shape, label or pattern, and that made the game clearer for everyone.

## Challenges
- **A big change of direction.** The first version was a dark, moody gothic look, which did not match the cozy, wondrous feeling I wanted. Partway through I redesigned the entire game as a colourful storybook world. Because the logic was separate from the screen and covered by tests, I could redraw every room, button and screen without changing a single puzzle rule, and all 71 tests stayed green.
- **"3D" without an engine.** I could not install a 3D library, and it would have been heavy for a puzzle game anyway. Depth comes from CSS 3D: room scenes in three parallax layers that follow your pointer or phone tilt, thick flipping tiles, bevelled buttons, and a tilted mansion. It all switches off for reduced motion.
- **A restricted sandbox.** The package registry and the Android SDK were blocked, and the browser could not reach local servers. I wrote my own seeded property-test helper, served the game to the browser by routing requests to files on disk, and built the Android app on GitHub Actions instead. That build failed twice for real reasons (a rate limit, and a `.gitignore` that was too broad), and I fixed both from the logs.
- **Being honest about what is untested.** I could not hear the audio, install the APK on a phone, or watch the Kiro hooks fire. The repo says so plainly instead of claiming otherwise.

## What's next
A signed Google Play release, custom Kiro agents for puzzle and UI review, more rooms and puzzle types, and testing on real phones.

## Try it
- Play: https://toriel-2640.github.io/hex-and-hollow/
- Android APK: https://github.com/ToriEl-2640/hex-and-hollow/releases/tag/android-latest
- Code: https://github.com/ToriEl-2640/hex-and-hollow
- Full Kiro write-up: https://github.com/ToriEl-2640/hex-and-hollow/blob/main/docs/KIRO_USAGE.md
