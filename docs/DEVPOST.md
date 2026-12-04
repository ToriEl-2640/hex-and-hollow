# Devpost submission draft (edit before pasting)

Everything below is true of the repository today. Items in [brackets] need your decision or your own link.

## Name
Hex & Hollow

## Tagline
A forgotten house. Lost magic. Puzzles waiting to be awakened.

## Category
Costume Contest. [Confirm the 2026 wording on the Devpost page before submitting.]

## What it is
Hex & Hollow is a colourful, cozy puzzle adventure for phones and browsers. You are the new caretaker of Hollow House, a magical mansion whose magic has faded. Each of seven rooms hides a real puzzle. Solving it brings the room back to life: colour returns, lights switch on, flowers bloom, books float into place.

The seven puzzles: symbol matching, a clue-based clock sequence, a growing rune memory, ordered potion recipes, mirror-and-light-beam reflection, a garden path, and a final room that combines memory, mirror and potion mechanics. Stars (1 to 3) come from how well you play, hints get stronger in three steps, and a journal holds achievements, lore and cosmetic themes bought with the magic fragments you earn. Progress saves on the device.

## Try it
- Play in the browser (installable, works offline): https://toriel-2640.github.io/hex-and-hollow/
- Android APK: https://github.com/ToriEl-2640/hex-and-hollow/releases/tag/android-latest
- Code: https://github.com/ToriEl-2640/hex-and-hollow
- [Demo video link]

## The look (why Costume Contest)
Hex & Hollow is built around its interface. Every screen is hand-drawn inline SVG and CSS in a colourful enchanted-storybook style: lavender, teal, coral, butter yellow, mint, sky blue and berry purple on warm cream, with deep indigo for readable text.
- **Seven rooms, seven colour identities.** Entrance Hall in coral, teal and gold; Clock Room in sky blue and lavender; Library in berry purple and turquoise; Potion Room in mint and coral; Mirror Chamber in aqua and lilac; Garden in green, pink and yellow; the Heart in a prismatic glow.
- **A transformation you cause.** Rooms start faded and dusty. Solving the puzzle returns the colour, lights the windows, blooms the flowers, floats the books into place and sets off a burst of sparkles and confetti. It is driven by saved game state, not by a button.
- **Depth without an engine.** Room scenes are three parallax layers that follow your pointer or phone tilt, tiles flip with real thickness, buttons are glossy and bevelled, and the mansion map tilts in perspective. All of it switches off for reduced motion.
- **Readable for everyone.** Symbols, books and ingredients each have their own shape and label as well as colour, targets are at least 44 px, and text is indigo on light surfaces.

## How I used Kiro
**Specs.** Before any game code, I wrote `.kiro/specs/hex-and-hollow/`: `requirements.md` (numbered requirements R1 to R10), `design.md` (stack comparison, layers, state shape, algorithms) and `tasks.md` (milestones I ticked off as things were verified). The requirements drove the tests and the order of work, and the design document records decisions such as choosing vanilla JavaScript and SVG over a game engine.

**Steering.** Eight always-on files in `.kiro/steering/` set the rules Kiro follows on every task: product vision, game mechanics, visual design, architecture, coding conventions, testing, accessibility and asset usage. Examples: logic code must not touch the DOM, every puzzle needs a matching test file, clue puzzles must have exactly one solution, and the colour palette. When I changed the art direction to a colourful style, I updated the visual-design steering file and the design document first, then redrew the art.

**Hooks.** Three hooks in `.kiro/hooks/` run the test suite when puzzle or core logic is saved, lint JavaScript on save, and validate the project structure when files are created. (Kiro activates new hooks at the next session start, so I ran the same commands by hand while building.)

**Powers.** I used the Playwright power to play the whole game in a real browser, from the title screen through all seven rooms, take screenshots, and find bugs that unit tests cannot see: a CSS name collision that drew giant shapes in every room, text rendering as boxes, and an animation clash that hid a puzzle board.

**Tests.** 71 tests cover the puzzle logic separately from the interface: matching, clock and recipe validation (brute force proves exactly one solution each), mirror beam simulation including loops, garden movement, rewards, unlock rules, achievements and save/load. The property-style tests use a small seeded helper in the repo because the usual library could not be installed in my sandbox.

**Not used.** I did not create custom agents or MCP servers.

## How it is built
Vanilla JavaScript modules with no runtime dependencies and no build step. All art is hand-written inline SVG and CSS. All audio is synthesized with WebAudio. Depth comes from CSS 3D (parallax room layers, tilt, thick tiles), not a game engine. The web app deploys with GitHub Pages and the Android app is built on GitHub with Capacitor.

## Challenges
- Keeping every puzzle fair: each clue puzzle is solved by a brute-force test that must find exactly one answer.
- Making restoration real: the room art changes only because saved puzzle state changed.
- Accessibility: states use symbols and labels as well as colour, keyboard and touch both work, and all motion respects reduced-motion.

## What's next
[Your plans: more rooms, a signed Play Store release, more puzzle types.]
