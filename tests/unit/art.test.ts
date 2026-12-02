import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ASSETS, AUDIO } from '../../src/art/manifest';
import { hasPainter } from '../../src/art/registry';
import { content } from '../../src/content';

describe('art registry', () => {
  it('every manifest visual has a procedural placeholder painter', () => {
    const missing = ASSETS.filter((a) => !hasPainter(a.key)).map((a) => a.key);
    expect(missing).toEqual([]);
  });
  it('every item icon is declared in the manifest', () => {
    const keys = new Set(ASSETS.map((a) => a.key));
    for (const it of Object.values(content.items)) expect(keys.has(it.icon), it.icon).toBe(true);
  });
});

/** Dimensions d'un PNG (en-tête IHDR) ou d'un WebP (VP8, VP8L ou VP8X), sans dépendance. */
function imageSize(buf: Buffer): { w: number; h: number } | null {
  if (buf.readUInt32BE(0) === 0x89504e47) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const chunk = buf.toString('ascii', 12, 16);
  if (chunk === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  if (chunk === 'VP8L') {
    const b = buf.readUInt32LE(21);
    return { w: 1 + (b & 0x3fff), h: 1 + ((b >> 14) & 0x3fff) };
  }
  if (chunk === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  return null;
}

describe('assets définitifs (public/assets)', () => {
  const root = join(process.cwd(), 'public', 'assets');
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      if (n.startsWith('.')) return [];
      const full = join(dir, n);
      return statSync(full).isDirectory() ? walk(full) : ['assets/' + relative(root, full).split(sep).join('/')];
    });
  const files = walk(root);
  const byFile = new Map(ASSETS.flatMap((a) => [[a.file, a] as const, [a.file.replace(/\.png$/, '.webp'), a] as const]));
  const audio = new Set(AUDIO.map((a) => a.file));

  it('chaque fichier déposé correspond à une entrée du manifeste', () => {
    expect(files.filter((f) => !byFile.has(f) && !audio.has(f))).toEqual([]);
  });
  it('chaque visuel définitif a exactement les dimensions du manifeste', () => {
    for (const f of files.filter((f) => byFile.has(f))) {
      const def = byFile.get(f)!;
      const size = imageSize(readFileSync(join(root, f.slice('assets/'.length))));
      expect(size, f).toEqual({ w: def.width, h: def.height });
    }
  });
});
