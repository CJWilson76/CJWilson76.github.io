// Regenerates public/og-default.png, the image shown when a link to the site is
// shared on LinkedIn, Slack, etc. Run after changing your name or headline:
//   node scripts/make-og.mjs "Your Name" "Software engineer · CS student"
import sharp from 'sharp';

const [name = 'Your Name', tagline = 'Projects & writing on software'] = process.argv.slice(2);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#faf8f4"/>
  <rect x="80" y="80" width="64" height="4" fill="#b5442a"/>
  <text x="80" y="300" font-family="Georgia, 'Times New Roman', serif" font-size="96" fill="#1c1b19">${esc(name)}</text>
  <text x="80" y="380" font-family="Georgia, 'Times New Roman', serif" font-size="40" font-style="italic" fill="#b5442a">${esc(tagline)}</text>
  <line x1="80" y1="520" x2="1120" y2="520" stroke="#e4dfd5" stroke-width="2"/>
  <text x="80" y="565" font-family="system-ui, 'Segoe UI', sans-serif" font-size="22" letter-spacing="4" fill="#6b665c">WORK · WRITING · CV</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og-default.png');
console.log('wrote public/og-default.png');
