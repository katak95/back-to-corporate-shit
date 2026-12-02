/**
 * Boîte à outils de dessin procédural (Canvas 2D).
 * Sert à produire des placeholders illustrés, cohérents entre eux, en
 * attendant les assets définitifs. Palette commune : bleu nuit, gris
 * corporate, blanc, orange, lumière chaude de fin de journée.
 */

export type Ctx = CanvasRenderingContext2D;

export const PAL = {
  night: '#0f1b33',
  night2: '#1b2a4a',
  navy: '#22345c',
  grey: '#8a94a6',
  greyLight: '#c9ced8',
  greyDark: '#4a5263',
  wall: '#d9dce2',
  wallWarm: '#e4ddd2',
  white: '#f6f7f9',
  orange: '#ff6a13',
  orangeSoft: '#ff9a52',
  warm: '#ffc27a',
  sunset1: '#ffb36b',
  sunset2: '#f2785c',
  sunset3: '#7b4d8f',
  carpet: '#6b7180',
  carpetDark: '#545a68',
  wood: '#b98a5b',
  woodDark: '#7a5233',
  ink: '#1a1f2b',
  green: '#3f8f5a',
  red: '#d6453d',
  glass: 'rgba(170, 205, 235, 0.25)',
};

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponible');
  return { canvas, ctx };
}

export function lin(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

export function rad(ctx: Ctx, x: number, y: number, r0: number, r1: number, stops: [number, string][]): CanvasGradient {
  const g = ctx.createRadialGradient(x, y, r0, x, y, r1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

export function rrect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function fillRR(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient, stroke?: string, lw = 3): void {
  rrect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function poly(ctx: Ctx, pts: number[], fill?: string | CanvasGradient, stroke?: string, lw = 3): void {
  ctx.beginPath();
  ctx.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i]!, pts[i + 1]!);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill?: string | CanvasGradient, stroke?: string, lw = 3): void {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function line(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, color: string, lw = 2): void {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke();
}

export interface TextOpts {
  size?: number;
  color?: string;
  weight?: string | number;
  align?: CanvasTextAlign;
  font?: string;
  maxWidth?: number;
  lineHeight?: number;
  baseline?: CanvasTextBaseline;
  italic?: boolean;
}

export const FONT_SANS = "'Segoe UI', 'Helvetica Neue', Arial, sans-serif";
export const FONT_HAND = "'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', cursive";
export const FONT_DISPLAY = "'Arial Black', 'Helvetica Neue', Impact, sans-serif";

/** Texte avec retour à la ligne automatique. */
export function text(ctx: Ctx, str: string, x: number, y: number, o: TextOpts = {}): number {
  const size = o.size ?? 20;
  ctx.font = `${o.italic ? 'italic ' : ''}${o.weight ?? 600} ${size}px ${o.font ?? FONT_SANS}`;
  ctx.fillStyle = o.color ?? PAL.ink;
  ctx.textAlign = o.align ?? 'left';
  ctx.textBaseline = o.baseline ?? 'alphabetic';
  const lh = o.lineHeight ?? size * 1.2;
  if (!o.maxWidth) {
    ctx.fillText(str, x, y);
    return y + lh;
  }
  let cy = y;
  for (const para of str.split('\n')) {
    let lineStr = '';
    for (const word of para.split(' ')) {
      const test = lineStr ? lineStr + ' ' + word : word;
      if (ctx.measureText(test).width > o.maxWidth && lineStr) {
        ctx.fillText(lineStr, x, cy);
        cy += lh;
        lineStr = word;
      } else lineStr = test;
    }
    ctx.fillText(lineStr, x, cy);
    cy += lh;
  }
  return cy;
}

/** Ombre portée douce au sol. */
export function groundShadow(ctx: Ctx, x: number, y: number, w: number, h = 16, alpha = 0.28): void {
  ctx.save();
  ellipse(ctx, x, y, w / 2, h / 2, rad(ctx, x, y, 0, w / 2, [[0, `rgba(10,14,25,${alpha})`], [1, 'rgba(10,14,25,0)']]));
  ctx.restore();
}

/** Grain léger pour éviter l'aspect « vectoriel plat ». */
export function grain(ctx: Ctx, w: number, h: number, amount = 0.035, seed = 7): void {
  const r = rng(seed);
  ctx.save();
  for (let i = 0; i < (w * h) / 900; i++) {
    const v = r() < 0.5 ? 0 : 255;
    ctx.fillStyle = `rgba(${v},${v},${v},${amount * r()})`;
    ctx.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3);
  }
  ctx.restore();
}

/** Vignettage et lumière chaude de fin de journée. */
export function mood(ctx: Ctx, w: number, h: number, opts: { warmX?: number; warmY?: number; warm?: number; vignette?: number; tint?: string } = {}): void {
  ctx.save();
  if (opts.warm !== 0) {
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = rad(ctx, opts.warmX ?? w * 0.8, opts.warmY ?? h * 0.3, 0, w * 0.9, [
      [0, `rgba(255,180,100,${opts.warm ?? 0.55})`],
      [1, 'rgba(255,180,100,0)'],
    ]);
    ctx.fillRect(0, 0, w, h);
  }
  if (opts.tint) {
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = opts.tint;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = rad(ctx, w / 2, h / 2, Math.min(w, h) * 0.45, Math.max(w, h) * 0.75, [
    [0, 'rgba(8,12,24,0)'],
    [1, `rgba(8,12,24,${opts.vignette ?? 0.45})`],
  ]);
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

/** Rayons de lumière obliques. */
export function lightRays(ctx: Ctx, x: number, y: number, w: number, h: number, angle = -0.35, alpha = 0.12): void {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const r = rng(x + y);
  for (let i = 0; i < 5; i++) {
    const ox = x + r() * w;
    const bw = 40 + r() * 90;
    ctx.fillStyle = lin(ctx, ox, y, ox + Math.tan(angle) * h, y + h, [
      [0, `rgba(255,200,140,${alpha})`],
      [1, 'rgba(255,200,140,0)'],
    ]);
    ctx.beginPath();
    ctx.moveTo(ox, y);
    ctx.lineTo(ox + bw, y);
    ctx.lineTo(ox + bw - Math.tan(angle) * h, y + h);
    ctx.lineTo(ox - Math.tan(angle) * h, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function shade(hex: string, amt: number): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return hex;
  const f = (s: string) => Math.max(0, Math.min(255, Math.round(parseInt(s, 16) + amt * 255)));
  return `rgb(${f(m[1]!)},${f(m[2]!)},${f(m[3]!)})`;
}
