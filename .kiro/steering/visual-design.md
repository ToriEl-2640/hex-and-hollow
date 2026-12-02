---
inclusion: always
---
# Visual design (revision 2: colourful enchanted storybook)
Palette (CSS variables in `css/styles.css`): lavender #B9A7F5, teal #65C9C0, coral #FF9D91, butter #FFD978, mint #A8DDBB, sky #91CFF5, berry #A96BC7, cream #FFF4DF, indigo #292746 (text and contrast only; the game is NOT dark).
- Colourful, sophisticated, charming-not-childish. Magical and inviting, never gloomy, horror or muted.
- Each room has its own colour identity: Entrance coral/teal/butter, Clock sky/lavender/gold, Library berry/cream/turquoise, Potion mint/coral/violet, Mirror aqua/lilac/silver, Garden green/pink/yellow/sky, Heart a prismatic glow.
- Unrestored rooms are faded, dusty and desaturated (never black). Restoration brings colour, light, blooming, floating objects and sparkles.
- Room art is inline SVG in three parallax layers (back, mid, front) with paired `.broken`/`.fixed` parts plus `.dust` and `.sparkle`, toggled by `.restored`.
- Depth is CSS 3D (perspective tilt, layered parallax, bevelled buttons, thick tiles). No third-party engines. All motion is purposeful and respects reduced-motion and the in-game toggle.
- UI: layered rounded cards, soft shadows, glossy bevelled buttons, 44px minimum touch targets, indigo text on light surfaces (contrast >= 4.5:1).
- Never rely on colour alone: every symbol also has its own shape, label or pattern.
