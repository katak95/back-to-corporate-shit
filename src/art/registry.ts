/**
 * Registre des visuels : pour chaque clé du manifeste, fournit soit
 * l'asset définitif (s'il existe dans public/), soit un placeholder
 * procédural généré à la demande et mis en cache.
 */
import available from 'virtual:available-assets';
import type { Expression } from '../types';
import { ASSETS, ASSET_BY_KEY, AUDIO, type AssetDef } from './manifest';
import { makeCanvas } from './paint';
import { LOOKS, drawGroupPortrait, drawPerson, drawPortrait, drawSpriteSheet } from './characters';
import { ROOM_PAINTERS } from './rooms';
import { ILLUSTRATION_PAINTERS } from './illustrations';
import { ITEM_PAINTERS } from './items';

const AVAILABLE = new Set<string>(available);
const EXPRESSIONS: Expression[] = ['surprised', 'weary', 'satisfied', 'confused'];

/**
 * Fichier définitif présent pour cet asset : le chemin exact du manifeste,
 * ou à défaut son équivalent `.webp` (bien plus léger pour les décors opaques).
 */
function resolveFile(def: AssetDef | undefined): string | null {
  if (!def) return null;
  if (AVAILABLE.has(def.file)) return def.file;
  const webp = def.file.replace(/\.png$/, '.webp');
  return webp !== def.file && AVAILABLE.has(webp) ? webp : null;
}

export function hasFinal(key: string): boolean {
  return resolveFile(ASSET_BY_KEY[key]) !== null;
}

export function finalUrl(key: string): string | null {
  return resolveFile(ASSET_BY_KEY[key]);
}

export function hasFinalAudio(file: string): boolean {
  return AVAILABLE.has(file);
}

/** Liste des assets encore en placeholder (mode développeur). */
export function missingAssets(): { visuals: AssetDef[]; audio: string[] } {
  return {
    visuals: ASSETS.filter((a) => resolveFile(a) === null),
    audio: AUDIO.filter((a) => !AVAILABLE.has(a.file)).map((a) => a.file),
  };
}

function painterFor(def: AssetDef): ((ctx: CanvasRenderingContext2D) => void) | null {
  const k = def.key;
  if (ROOM_PAINTERS[k]) return ROOM_PAINTERS[k]!;
  if (ILLUSTRATION_PAINTERS[k]) return ILLUSTRATION_PAINTERS[k]!;
  if (ITEM_PAINTERS[k]) return ITEM_PAINTERS[k]!;
  if (k === 'eric_sheet') return (ctx) => drawSpriteSheet(ctx, LOOKS.eric!);
  if (k.startsWith('npc_')) {
    const look = LOOKS[k.slice(4)];
    if (look) return (ctx) => drawPerson(ctx, look, 'front');
  }
  if (k === 'portrait_participants') return drawGroupPortrait;
  if (k.startsWith('portrait_')) {
    let id = k.slice(9);
    let expr: Expression = 'neutral';
    for (const e of EXPRESSIONS) {
      if (id.endsWith('_' + e)) {
        expr = e;
        id = id.slice(0, -e.length - 1);
      }
    }
    const look = LOOKS[id];
    if (look) return (ctx) => drawPortrait(ctx, look, expr, id === 'eric' ? 'smirk' : 'smile');
  }
  return null;
}

/** Placeholder explicite pour une clé sans peintre (ne devrait pas arriver : vérifié par les tests). */
function fallbackPainter(def: AssetDef): (ctx: CanvasRenderingContext2D) => void {
  return (ctx) => {
    ctx.fillStyle = '#ff00aa';
    ctx.fillRect(0, 0, def.width, def.height);
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.max(12, def.width / 14)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`PLACEHOLDER ${def.key}`, def.width / 2, def.height / 2);
  };
}

export function hasPainter(key: string): boolean {
  const def = ASSET_BY_KEY[key];
  return !!def && painterFor(def) !== null;
}

const canvasCache = new Map<string, HTMLCanvasElement>();
const BIG_LIMIT = 8;
const bigOrder: string[] = [];

/** Génère (ou récupère) le placeholder procédural d'une clé. */
export function paintAsset(key: string): HTMLCanvasElement {
  const cached = canvasCache.get(key);
  if (cached) return cached;
  const def = ASSET_BY_KEY[key];
  if (!def) throw new Error(`Asset inconnu : ${key}`);
  const { canvas, ctx } = makeCanvas(def.width, def.height);
  (painterFor(def) ?? fallbackPainter(def))(ctx);
  canvasCache.set(key, canvas);
  if (def.width * def.height >= 1920 * 1080 / 2) {
    bigOrder.push(key);
    while (bigOrder.length > BIG_LIMIT) canvasCache.delete(bigOrder.shift()!);
  }
  return canvas;
}

const urlCache = new Map<string, Promise<string>>();

/** URL utilisable dans le DOM (<img>, CSS) : fichier définitif ou blob du placeholder. */
export function assetUrl(key: string): Promise<string> {
  const final = finalUrl(key);
  if (final) return Promise.resolve(final);
  let p = urlCache.get(key);
  if (!p) {
    p = new Promise<string>((resolve) => {
      const canvas = paintAsset(key);
      canvas.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : canvas.toDataURL()), 'image/png');
    });
    urlCache.set(key, p);
  }
  return p;
}

/** Version synchrone (data URL) pour les petits visuels (icônes, portraits). */
export function assetUrlSync(key: string): string {
  return finalUrl(key) ?? paintAsset(key).toDataURL('image/png');
}
