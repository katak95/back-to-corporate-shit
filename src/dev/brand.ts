import { paintAsset } from '../art/registry';
import { drawPortrait, LOOKS } from '../art/characters';
import { FONT_DISPLAY, PAL, fillRR, makeCanvas, text } from '../art/paint';
import { GAME_SLOGAN, GAME_SUBTITLE, GAME_TITLE } from '../content/screens';

/** Image Open Graph 1200×630 (aperçu des liens partagés). */
export function ogImage(): string {
  const { canvas, ctx } = makeCanvas(1200, 630);
  const bg = paintAsset('bg_title');
  ctx.drawImage(bg, 0, 0, 1920, 1008, 0, 0, 1200, 630);
  const g = ctx.createLinearGradient(0, 0, 760, 0);
  g.addColorStop(0, 'rgba(7,11,22,0.9)');
  g.addColorStop(1, 'rgba(7,11,22,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1200, 630);
  fillRR(ctx, 60, 70, 250, 38, 2, PAL.orange);
  text(ctx, 'EXECUTIVE EDITION', 185, 97, { size: 20, color: '#fff', weight: 900, align: 'center' });
  const words = GAME_TITLE.split(' ');
  text(ctx, words.slice(0, 2).join(' '), 60, 210, { size: 92, color: '#fff', weight: 900, font: FONT_DISPLAY });
  text(ctx, words.slice(2).join(' '), 60, 305, { size: 92, color: '#fff', weight: 900, font: FONT_DISPLAY });
  text(ctx, `— ${GAME_SUBTITLE} —`, 60, 375, { size: 44, color: PAL.orange, weight: 900, font: FONT_DISPLAY });
  text(ctx, GAME_SLOGAN, 60, 440, { size: 28, color: '#ffc27a', weight: 600, italic: true });
  return canvas.toDataURL('image/png');
}

/** Icône carrée (portrait d'Éric sur fond bleu nuit). */
export function icon(size: number): string {
  const { canvas, ctx } = makeCanvas(size, size);
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#22345c');
  g.addColorStop(1, '#0f1b33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = PAL.orange;
  ctx.fillRect(0, size * 0.86, size, size * 0.14);
  const p = makeCanvas(512, 512);
  drawPortrait(p.ctx, LOOKS.eric!, 'satisfied');
  ctx.drawImage(p.canvas, size * 0.04, size * 0.02, size * 0.92, size * 0.92);
  return canvas.toDataURL('image/png');
}
