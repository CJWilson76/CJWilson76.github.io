// Checks the built site in dist/ for broken internal links and leaked drafts.
//   npm run build && npm run check:links
//   BASE=/portfolio npm run build && BASE=/portfolio npm run check:links
// Exits 1 and lists every problem it finds.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const base = (process.env.BASE ?? '/').replace(/\/?$/, '/');

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** Does an internal URL path resolve to a file in dist/? */
function resolves(path) {
  const clean = decodeURIComponent(path.split(/[?#]/)[0]);
  if (!clean.startsWith(base)) return false;
  const rel = clean.slice(base.length);
  const target = join(DIST, rel);
  if (existsSync(target) && statSync(target).isFile()) return true;
  return existsSync(join(target, 'index.html'));
}

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const files = walk(DIST);
const problems = [];
let checked = 0;

// 1. Every internal href/src in every HTML page must resolve.
for (const file of files.filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(file, 'utf8');
  for (const [, attr] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|\/\/|#)/i.test(attr)) continue; // external, mailto:, anchors
    checked++;
    if (!attr.startsWith('/')) {
      problems.push(`${relative(DIST, file)}: relative link "${attr}" (use url())`);
    } else if (!resolves(attr)) {
      problems.push(`${relative(DIST, file)}: broken link "${attr}"`);
    }
  }
}

// 2. Drafts must never reach the live site, feed or sitemap.
const drafts = readdirSync('src/content/posts')
  .filter((f) => f.endsWith('.md'))
  .filter((f) => /^draft:\s*true\s*$/m.test(readFileSync(join('src/content/posts', f), 'utf8')))
  .map((f) => f.replace(/\.md$/, ''));

for (const file of files.filter((f) => /\.(html|xml)$/.test(f))) {
  const text = readFileSync(file, 'utf8');
  for (const slug of drafts) {
    if (text.includes(`/writing/${slug}/`)) {
      problems.push(`${relative(DIST, file)}: mentions draft post "${slug}"`);
    }
  }
}
for (const slug of drafts) {
  if (existsSync(join(DIST, 'writing', slug))) problems.push(`draft post "${slug}" was built`);
}

if (problems.length) {
  console.error(`${problems.length} problem(s) found (base ${base}):`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
console.log(`links ok (${checked} checked, base ${base}, ${drafts.length} draft(s) excluded)`);
