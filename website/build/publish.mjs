// Only public pages and their client assets belong in the static deployment.
// Vercel packages api/ functions separately from the static output directory.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PAGES } from './lib/pages.mjs';

const root = new URL('../', import.meta.url);
const dest = new URL('dist/', root);
rmSync(dest, { recursive: true, force: true });
mkdirSync(dest);
const files = [
  ...Object.values(PAGES).map(page => page.file),
  'analytics-config.js', 'analytics.js', 'robots.txt', 'site.webmanifest', 'sitemap.xml',
  'assets', 'designs/cutouts', 'designs/fonts', 'designs/photos', 'designs/real-textures', 'designs/toppings'
];
for (const file of files) {
  cpSync(fileURLToPath(new URL(file, root)), fileURLToPath(new URL(file, dest)), {
    recursive: true,
    filter: src => !/catering/i.test(src.slice(fileURLToPath(root).length)) && !src.endsWith('/.DS_Store')
  });
}
