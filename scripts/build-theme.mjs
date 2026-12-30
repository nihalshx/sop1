// Assembles the Shopify theme from shopify-theme/ plus the shared stylesheet,
// GSAP and default photos, then zips it to shopify-theme/chronics-shopify-theme.zip
// for uploading in Shopify admin. The zip lives in the repo only; it is not
// published with the demo site.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const src = resolve(root, 'shopify-theme');
const out = resolve(root, 'dist-theme/chronics-theme');
const zip = resolve(src, 'chronics-shopify-theme.zip');

rmSync(resolve(root, 'dist-theme'), { recursive: true, force: true });
for (const dir of ['layout', 'config', 'locales', 'snippets', 'sections', 'templates']) {
  cpSync(resolve(src, dir), resolve(out, dir), { recursive: true });
}

const assets = resolve(out, 'assets');
mkdirSync(assets, { recursive: true });
writeFileSync(
  resolve(assets, 'theme.css'),
  readFileSync(resolve(root, 'src/style.css'), 'utf8') + '\n' + readFileSync(resolve(src, 'assets/theme-extra.css'), 'utf8'),
);
copyFileSync(resolve(src, 'assets/theme.js'), resolve(assets, 'theme.js'));
for (const file of ['gsap.min.js', 'ScrollTrigger.min.js']) {
  copyFileSync(resolve(root, 'node_modules/gsap/dist', file), resolve(assets, file));
}
// Default imagery for sections that have no image chosen yet (not product photos)
const photos = resolve(root, 'src/assets/photos');
for (const file of readdirSync(photos)) {
  if (/^(hero|banner|popup|promo)/.test(file)) copyFileSync(resolve(photos, file), resolve(assets, file));
}

rmSync(zip, { force: true });
execFileSync('zip', ['-rqX', zip, '.'], { cwd: out });
console.log(`Theme built: ${zip}`);
