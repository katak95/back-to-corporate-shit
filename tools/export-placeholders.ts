/**
 * Exporte les placeholders procéduraux en PNG (références de composition pour
 * la génération des visuels définitifs).
 * Usage : node tools/export-placeholders.ts <dossier> [clé...]   (sans clé : tous les visuels du manifeste)
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const root = resolve(import.meta.dirname, '..');
const [outDir, ...keys] = process.argv.slice(2);
if (!outDir) {
  console.error('Usage : node tools/export-placeholders.ts <dossier> [clé...]');
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });
const server = await createServer({ root, server: { port: 5288, strictPort: true }, logLevel: 'error' });
await server.listen();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto('http://localhost:5288/gallery.html?kind=none');
  const out: [string, string][] = await page.evaluate(async (wanted) => {
    const reg = await import('/src/art/registry.ts' as string);
    const man = await import('/src/art/manifest.ts' as string);
    const list: string[] = wanted.length ? wanted : man.ASSETS.map((a: { key: string }) => a.key);
    return list.map((k) => [k, reg.paintAsset(k).toDataURL('image/png')]);
  }, keys);
  for (const [k, url] of out) {
    writeFileSync(resolve(outDir, `${k}.png`), Buffer.from(url.split(',')[1]!, 'base64'));
    console.log(k);
  }
} finally {
  await browser.close();
  await server.close();
}
