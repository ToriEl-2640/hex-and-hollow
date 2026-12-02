---
inclusion: always
---
# Coding conventions
- ES2022 modules, 2-space indent, semicolons, single quotes, `const` first.
- Small named exports, JSDoc on public logic functions.
- No `console.log` or `debugger` in committed code (`npm run check` fails on them).
- Build DOM through `ui/dom.js` `h()`. Never interpolate untrusted strings into `innerHTML`; static SVG art is the only `innerHTML` use.
- IDs for rooms/symbols/ingredients are lowercase snake_case strings defined once in data modules.
