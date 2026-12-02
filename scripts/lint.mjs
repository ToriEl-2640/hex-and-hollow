// Lightweight code-quality check: syntax (node --check), no console.log/debugger, no TODO markers.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const walk = (dir) => (existsSync(dir) ? readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : /\.(m?js)$/.test(p) ? [p] : [];
}) : []);

const problems = [];
for (const f of [...walk(join(root, 'src')), ...walk(join(root, 'tests')), ...walk(join(root, 'scripts')), join(root, 'sw.js')]) {
  const rel = f.replace(`${root}/`, '');
  const chk = spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (chk.status !== 0) problems.push(`${rel}: syntax error\n${chk.stderr}`);
  const text = readFileSync(f, 'utf8');
  if (rel.startsWith('src/') || rel.startsWith('tests/') || rel === 'sw.js') {
    if (/\bconsole\.log\(/.test(text)) problems.push(`${rel}: console.log found`);
    if (/\bdebugger\b/.test(text)) problems.push(`${rel}: debugger statement found`);
    if (/\b(TODO|FIXME)\b/.test(text)) problems.push(`${rel}: unresolved TODO/FIXME`);
  }
}
if (problems.length) {
  process.stderr.write(`Lint failed:\n- ${problems.join('\n- ')}\n`);
  process.exit(1);
}
process.stdout.write('Lint passed.\n');
