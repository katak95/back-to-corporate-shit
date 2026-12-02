import { describe, expect, it } from 'vitest';
import { ASSETS } from '../../src/art/manifest';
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
