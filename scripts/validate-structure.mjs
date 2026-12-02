// Validates project structure and layering rules. Exit code 1 on any problem.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const problems = [];
const need = [
  'index.html', 'css/styles.css', 'package.json', 'README.md', 'manifest.webmanifest', 'sw.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'src/main.js', 'src/core/store.js', 'src/core/progress.js', 'src/core/save.js', 'src/core/rooms.js', 'src/core/rewards.js',
  'src/ui/app.js', 'src/ui/dom.js', 'src/ui/audio.js', 'src/ui/art.js',
  '.kiro/specs/hex-and-hollow/requirements.md', '.kiro/specs/hex-and-hollow/design.md', '.kiro/specs/hex-and-hollow/tasks.md',
  '.kiro/steering/product-vision.md', '.kiro/steering/game-mechanics.md', '.kiro/steering/visual-design.md', '.kiro/steering/architecture.md',
  '.kiro/steering/coding-conventions.md', '.kiro/steering/testing.md', '.kiro/steering/accessibility.md', '.kiro/steering/asset-usage.md',
];
for (const f of need) if (!existsSync(join(root, f))) problems.push(`Missing required file: ${f}`);

const jsFiles = (dir) => (existsSync(dir) ? readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? jsFiles(p) : p.endsWith('.js') ? [p] : [];
}) : []);

// Every puzzle module needs a test file.
for (const f of jsFiles(join(root, 'src/puzzles'))) {
  const name = f.split(/[\\/]/).pop().replace('.js', '');
  if (!existsSync(join(root, 'tests', `${name}.test.js`))) problems.push(`No test file for puzzle module: ${name}`);
}

// Pure layers must not touch the DOM or browser storage.
const forbidden = /\b(document|window|localStorage|sessionStorage|navigator|requestAnimationFrame|AudioContext)\b/;
for (const f of [...jsFiles(join(root, 'src/core')), ...jsFiles(join(root, 'src/puzzles'))]) {
  const code = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const m = code.match(forbidden);
  if (m) problems.push(`${f.replace(root + '/', '')}: pure layer uses browser global "${m[1]}"`);
}

if (problems.length) {
  process.stderr.write(`Structure check failed:\n- ${problems.join('\n- ')}\n`);
  process.exit(1);
}
process.stdout.write('Structure check passed.\n');
