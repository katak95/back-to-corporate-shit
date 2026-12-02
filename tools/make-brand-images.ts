/**
 * Génère public/og-image.png, icon-192.png et icon-512.png à partir des
 * peintres procéduraux du jeu (rendu dans Chromium via Vite).
 * Usage : npm run assets:brand
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const root = resolve(import.meta.dirname, '..');
const server = await createServer({ root, server: { port: 5287, strictPort: true }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(e));
  await page.goto('http://localhost:5287/gallery.html?kind=none');
  const out: Record<string, string> = await page.evaluate(async () => {
    const m = await import('/src/dev/brand.ts' as string);
    return { 'og-image.png': m.ogImage(), 'icon-192.png': m.icon(192), 'icon-512.png': m.icon(512) };
  });
  for (const [file, url] of Object.entries(out)) {
    writeFileSync(resolve(root, 'public', file), Buffer.from(url.split(',')[1]!, 'base64'));
    console.log(`public/${file}`);
  }
} finally {
  await browser.close();
  await server.close();
}
