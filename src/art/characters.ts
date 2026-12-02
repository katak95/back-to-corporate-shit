/**
 * Personnages procéduraux : corps complet (face / dos / profil, cycle de marche)
 * et portraits expressifs. Style : semi-réaliste, cerné, ombrage doux.
 */
import type { Expression } from '../types';
import { type Ctx, PAL, ellipse, fillRR, lin, line, poly, rad, rng, shade, text } from './paint';

export type HairStyle = 'eric' | 'short' | 'bald' | 'bun' | 'bob' | 'curly' | 'slick' | 'buzz' | 'gray' | 'sides';

export interface PersonLook {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  beard?: 'stubble' | 'full' | 'mustache' | 'none';
  glasses?: boolean | 'forehead';
  eyes?: string;
  jacket?: string;
  shirt: string;
  tie?: string;
  pants: string;
  shoes: string;
  lanyard?: string;
  build?: number;
  skirt?: boolean;
  legs?: string;
  hoodie?: boolean;
  collar?: 'open' | 'turtle' | 'polo';
  accessory?: 'binders' | 'phones' | 'bag' | 'markers' | 'notebook' | 'folder' | 'earpiece' | 'calculator';
  female?: boolean;
}

export const LOOKS: Record<string, PersonLook> = {
  eric: {
    skin: '#e9b995',
    hair: '#6e4a2c',
    hairStyle: 'eric',
    beard: 'stubble',
    eyes: '#7fa6c4',
    jacket: '#1b2745',
    shirt: '#f6f7f9',
    collar: 'open',
    pants: '#353a46',
    shoes: '#5b3a22',
    lanyard: PAL.orange,
  },
  eric_hoodie: {
    skin: '#e9b995',
    hair: '#6e4a2c',
    hairStyle: 'eric',
    beard: 'stubble',
    eyes: '#7fa6c4',
    shirt: '#f3f3f1',
    hoodie: true,
    pants: '#3b4a66',
    shoes: '#f0f0f0',
  },
  gerard: { skin: '#dca37f', hair: '#8c8c8c', hairStyle: 'sides', beard: 'mustache', glasses: 'forehead', shirt: '#2f6fb3', collar: 'polo', pants: '#4a4f5c', shoes: '#2a2a2a', build: 1.28, lanyard: '#2f6fb3' },
  sophie: { female: true, skin: '#f0c6a8', hair: '#3b2a20', hairStyle: 'bun', glasses: true, jacket: '#6d3b6e', shirt: '#f4e9f2', skirt: true, legs: '#2f2f3a', pants: '#6d3b6e', shoes: '#1d1d22', accessory: 'binders', lanyard: '#2f6fb3' },
  bruno: { skin: '#e6b58f', hair: '#4a3423', hairStyle: 'short', shirt: '#a9cdea', collar: 'open', pants: '#2f3644', shoes: '#3a2a1c', accessory: 'phones', lanyard: PAL.orange, beard: 'none' },
  marc: { skin: '#f1c7a3', hair: '#2a1d14', hairStyle: 'slick', jacket: '#7c838f', shirt: '#ffffff', tie: '#9b1c2c', pants: '#7c838f', shoes: '#141414', accessory: 'bag' },
  philippe: { skin: '#e9bd9b', hair: '#b9bcc2', hairStyle: 'gray', glasses: true, jacket: '#1c2747', shirt: '#ffffff', tie: '#2f6fb3', pants: '#1c2747', shoes: '#141414' },
  isabelle: { female: true, skin: '#f2cfb3', hair: '#dcbb72', hairStyle: 'bob', jacket: '#e8a9b8', shirt: '#ffffff', skirt: true, legs: '#e2b9a0', pants: '#7d5a6a', shoes: '#8a4a5a', accessory: 'notebook', lanyard: PAL.orange },
  nathalie: { female: true, skin: '#f3d0b5', hair: '#b5532c', hairStyle: 'curly', jacket: '#3f8f5a', shirt: '#f6f1e6', pants: '#2b2f3a', shoes: '#4a2c1c', accessory: 'markers' },
  vigile: { skin: '#7a4a2e', hair: '#1b1410', hairStyle: 'buzz', jacket: '#15171c', shirt: '#ffffff', tie: '#15171c', pants: '#15171c', shoes: '#0b0b0b', build: 1.22, accessory: 'earpiece', beard: 'stubble' },
  codir_president: { skin: '#efc4a4', hair: '#ececec', hairStyle: 'gray', jacket: '#3a3f4a', shirt: '#ffffff', tie: '#7b1f2a', pants: '#3a3f4a', shoes: '#111' },
  codir_daf: { female: true, skin: '#ecc19f', hair: '#5a3b2a', hairStyle: 'bob', glasses: true, jacket: '#6c717c', shirt: '#ffffff', pants: '#6c717c', shoes: '#111', accessory: 'calculator' },
  codir_strategy: { skin: '#d8a27c', hair: '#3a2a20', hairStyle: 'bald', jacket: '#2b2b33', shirt: '#121216', collar: 'turtle', pants: '#2b2b33', shoes: '#111', beard: 'full' },
  codir_risk: { female: true, skin: '#f0c9ab', hair: '#8f8f93', hairStyle: 'short', jacket: '#2a4a6b', shirt: '#ffffff', pants: '#2a4a6b', shoes: '#111', accessory: 'folder' },
};

export type BodyDir = 'front' | 'back' | 'side';

const OUT = 'rgba(18,20,28,0.85)';
const FW = 300;
const FH = 640;

/** Membre arrondi pivotant autour de (px, py). */
function limb(ctx: Ctx, px: number, py: number, angle: number, len: number, w: number, fill: string | CanvasGradient): void {
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(angle);
  fillRR(ctx, -w / 2, -w * 0.2, w, len + w * 0.2, w / 2, fill, OUT, 3);
  ctx.restore();
}

function limbEnd(px: number, py: number, angle: number, len: number): [number, number] {
  return [px - Math.sin(angle) * len, py + Math.cos(angle) * len];
}

/**
 * Dessine un personnage en pied dans une case 300×640 (pieds en bas à y≈628).
 * `phase` ∈ [0,1) pour la marche ; `walking` false = position immobile.
 */
export function drawPerson(ctx: Ctx, L: PersonLook, dir: BodyDir, phase = 0, walking = false, ox = 0, oy = 0): void {
  ctx.save();
  ctx.translate(ox, oy);
  const b = L.build ?? 1;
  const cx = FW / 2;
  const s = Math.sin(phase * Math.PI * 2);
  const bob = walking ? -Math.abs(Math.sin(phase * Math.PI * 2)) * 7 : 0;
  ctx.translate(0, bob);
  const hipY = 360;
  const legLen = 248;
  const legW = 46 * Math.min(b, 1.15);
  const pantsG = (x: number) => lin(ctx, x - 25, 0, x + 25, 0, [[0, shade(L.pants, 0.06)], [1, shade(L.pants, -0.08)]]);
  const legColor = L.skirt ? L.legs ?? L.skin : undefined;

  if (dir === 'side') {
    const a = walking ? s * 0.42 : 0.04;
    // jambe arrière
    limb(ctx, cx, hipY, -a, legLen, legW * 0.9, legColor ? shade(legColor, -0.12) : shade(L.pants, -0.12));
    const [bx, by] = limbEnd(cx, hipY, -a, legLen);
    ellipse(ctx, bx + 14, by + 4, 30, 13, shade(L.shoes, -0.1), OUT, 3);
    // bras arrière
    const armA = walking ? -s * 0.45 : 0.05;
    limb(ctx, cx - 4, 190, armA, 165, 34, shade(L.jacket ?? L.shirt, -0.15));
    const [hx0, hy0] = limbEnd(cx - 4, 190, armA, 168);
    ellipse(ctx, hx0, hy0, 14, 16, shade(L.skin, -0.1), OUT, 2.5);
    // jambe avant
    limb(ctx, cx, hipY, a, legLen, legW * 0.9, legColor ?? pantsG(cx));
    const [fx, fy] = limbEnd(cx, hipY, a, legLen);
    ellipse(ctx, fx + 14, fy + 4, 30, 13, L.shoes, OUT, 3);
    if (L.skirt) poly(ctx, [cx - 42, 330, cx + 40, 330, cx + 52, 450, cx - 50, 450], shade(L.pants, -0.02), OUT, 3);
    // torse (profil)
    const top = L.jacket ?? L.shirt;
    poly(ctx, [cx - 38 * b, 172, cx + 36 * b, 176, cx + 42 * b, 300, cx + 34 * b, 372, cx - 40 * b, 372, cx - 46 * b, 290], lin(ctx, cx - 40, 0, cx + 40, 0, [[0, shade(top, -0.1)], [1, shade(top, 0.06)]]), OUT, 3);
    if (L.jacket) {
      poly(ctx, [cx + 24, 176, cx + 40, 180, cx + 44, 290, cx + 30, 240], L.shirt, OUT, 2);
    }
    if (L.hoodie) ellipse(ctx, cx - 26, 182, 30, 18, shade(L.shirt, -0.08), OUT, 2.5);
    if (L.lanyard) line(ctx, cx + 18, 175, cx + 30, 250, L.lanyard, 5);
    // cou + tête
    fillRR(ctx, cx - 14, 138, 30, 42, 10, shade(L.skin, -0.06), OUT, 2.5);
    drawHeadSide(ctx, L, cx + 6, 100);
    // bras avant
    limb(ctx, cx + 2, 188, -armA, 165, 34, lin(ctx, cx - 20, 0, cx + 20, 0, [[0, shade(top, 0.04)], [1, shade(top, -0.1)]]));
    const [hx, hy] = limbEnd(cx + 2, 188, -armA, 170);
    ellipse(ctx, hx, hy, 14, 16, L.skin, OUT, 2.5);
    ctx.restore();
    return;
  }

  // --- Face / dos
  const liftL = walking ? Math.max(0, s) * 22 : 0;
  const liftR = walking ? Math.max(0, -s) * 22 : 0;
  const lx = cx - 24 * b;
  const rx = cx + 24 * b;
  limb(ctx, lx, hipY, 0.03, legLen - liftL, legW, legColor ?? pantsG(lx));
  limb(ctx, rx, hipY, -0.03, legLen - liftR, legW, legColor ?? pantsG(rx));
  const shoeY = (lift: number) => hipY + legLen - lift + 8;
  if (dir === 'front') {
    ellipse(ctx, lx - 6, shoeY(liftL), 30, 15, L.shoes, OUT, 3);
    ellipse(ctx, rx + 6, shoeY(liftR), 30, 15, L.shoes, OUT, 3);
  } else {
    ellipse(ctx, lx - 2, shoeY(liftL) - 4, 26, 13, shade(L.shoes, -0.1), OUT, 3);
    ellipse(ctx, rx + 2, shoeY(liftR) - 4, 26, 13, shade(L.shoes, -0.1), OUT, 3);
  }
  if (L.skirt) poly(ctx, [cx - 56 * b, 330, cx + 56 * b, 330, cx + 68 * b, 452, cx - 68 * b, 452], lin(ctx, cx - 60, 0, cx + 60, 0, [[0, shade(L.pants, 0.05)], [1, shade(L.pants, -0.08)]]), OUT, 3);

  // bras (derrière le torse sur les côtés)
  const armSwing = walking ? s * 14 : 0;
  const top = L.jacket ?? L.shirt;
  const sleeve = lin(ctx, 0, 180, 0, 360, [[0, shade(top, 0.03)], [1, shade(top, -0.1)]]);
  const shX = 66 * b;
  limb(ctx, cx - shX, 190, 0.12, 160 + armSwing, 36, sleeve);
  limb(ctx, cx + shX, 190, -0.12, 160 - armSwing, 36, sleeve);
  const [lhx, lhy] = limbEnd(cx - shX, 190, 0.12, 166 + armSwing);
  const [rhx, rhy] = limbEnd(cx + shX, 190, -0.12, 166 - armSwing);

  // torse
  const tw = 70 * b;
  const torso = [cx - tw - 4, 178, cx + tw + 4, 178, cx + tw - 2, 378, cx - tw + 2, 378];
  poly(ctx, torso, lin(ctx, cx - tw, 0, cx + tw, 0, [[0, shade(top, -0.04)], [0.5, shade(top, 0.05)], [1, shade(top, -0.12)]]), OUT, 3);
  if (dir === 'front') {
    if (L.jacket) {
      // chemise visible + revers
      const vBottom = L.tie ? 300 : 280;
      poly(ctx, [cx - 30, 178, cx + 30, 178, cx, vBottom], L.collar === 'turtle' ? L.shirt : L.shirt, OUT, 2);
      if (L.collar === 'open' || !L.tie) {
        poly(ctx, [cx - 26, 172, cx - 6, 176, cx - 2, 212], shade(L.shirt, -0.05), OUT, 2);
        poly(ctx, [cx + 26, 172, cx + 6, 176, cx + 2, 212], shade(L.shirt, -0.05), OUT, 2);
        poly(ctx, [cx - 12, 182, cx + 12, 182, cx, 205], shade(L.skin, -0.05));
      }
      if (L.tie) poly(ctx, [cx - 9, 186, cx + 9, 186, cx + 13, 280, cx, 300, cx - 13, 280], L.tie, OUT, 2);
      poly(ctx, [cx - 32, 178, cx - 4, vBottom, cx - 30, 260, cx - 48, 190], shade(top, 0.1), OUT, 2.5);
      poly(ctx, [cx + 32, 178, cx + 4, vBottom, cx + 30, 260, cx + 48, 190], shade(top, 0.02), OUT, 2.5);
      line(ctx, cx, vBottom, cx, 376, OUT, 2);
      ellipse(ctx, cx + 8, 320, 4, 4, shade(top, -0.3));
      ellipse(ctx, cx + 8, 350, 4, 4, shade(top, -0.3));
    } else if (L.hoodie) {
      poly(ctx, [cx - 40, 176, cx + 40, 176, cx + 20, 220, cx - 20, 220], shade(L.shirt, -0.08), OUT, 2.5);
      line(ctx, cx - 12, 218, cx - 14, 270, '#c9c9c9', 3);
      line(ctx, cx + 12, 218, cx + 14, 270, '#c9c9c9', 3);
      line(ctx, cx, 220, cx, 376, 'rgba(0,0,0,0.25)', 3);
      fillRR(ctx, cx - 48, 300, 96, 50, 10, shade(L.shirt, -0.05), 'rgba(0,0,0,0.25)', 2);
    } else if (L.collar === 'polo') {
      poly(ctx, [cx - 30, 172, cx, 196, cx + 30, 172, cx + 22, 166, cx, 182, cx - 22, 166], shade(L.shirt, 0.12), OUT, 2);
      line(ctx, cx, 192, cx, 232, OUT, 2);
      text(ctx, 'DSI', cx + 32, 230, { size: 16, color: '#fff', weight: 900, align: 'center' });
    } else {
      poly(ctx, [cx - 24, 172, cx, 214, cx + 24, 172], shade(L.shirt, -0.08), OUT, 2);
      line(ctx, cx, 214, cx, 376, 'rgba(0,0,0,0.3)', 2);
    }
    // ceinture
    if (!L.skirt) fillRR(ctx, cx - tw + 2, 364, tw * 2 - 4, 14, 3, '#1d1d22');
    // cordon de badge
    if (L.lanyard) {
      ctx.beginPath();
      ctx.moveTo(cx - 22, 176);
      ctx.quadraticCurveTo(cx - 14, 240, cx, 262);
      ctx.quadraticCurveTo(cx + 14, 240, cx + 22, 176);
      ctx.strokeStyle = L.lanyard;
      ctx.lineWidth = 5;
      ctx.stroke();
      fillRR(ctx, cx - 16, 258, 32, 42, 4, '#ffffff', OUT, 2);
      fillRR(ctx, cx - 10, 264, 20, 14, 2, '#9fb6cf');
      ctx.fillStyle = L.lanyard;
      ctx.fillRect(cx - 12, 286, 24, 5);
    }
  } else {
    line(ctx, cx, 180, cx, 376, 'rgba(0,0,0,0.3)', 2);
    if (L.hoodie) poly(ctx, [cx - 46, 176, cx + 46, 176, cx + 30, 250, cx - 30, 250], shade(L.shirt, -0.07), OUT, 2.5);
  }
  // mains
  ellipse(ctx, lhx, lhy, 15, 17, L.skin, OUT, 2.5);
  ellipse(ctx, rhx, rhy, 15, 17, L.skin, OUT, 2.5);
  if (dir === 'front') accessory(ctx, L, lhx, lhy, rhx, rhy);
  // cou
  fillRR(ctx, cx - 17, 136, 34, 46, 12, lin(ctx, 0, 136, 0, 182, [[0, shade(L.skin, -0.12)], [1, shade(L.skin, -0.04)]]), OUT, 2.5);
  if (L.collar === 'turtle' && dir === 'front') fillRR(ctx, cx - 24, 160, 48, 26, 8, L.shirt, OUT, 2);
  drawHeadSmall(ctx, L, cx, 98, dir);
  ctx.restore();
}

function accessory(ctx: Ctx, L: PersonLook, lx: number, ly: number, rx: number, ry: number): void {
  switch (L.accessory) {
    case 'binders':
      for (let i = 0; i < 3; i++) fillRR(ctx, lx - 6 + i * 3, ly - 120 + i * 4, 30, 110, 3, ['#c0392b', '#2f6fb3', '#e0a21b'][i]!, OUT, 2);
      ellipse(ctx, lx + 10, ly - 30, 15, 17, L.skin, OUT, 2.5);
      break;
    case 'phones':
      fillRR(ctx, rx - 10, ry - 34, 22, 40, 4, '#111', '#000', 2);
      fillRR(ctx, rx - 7, ry - 30, 16, 30, 2, '#5aa9ff');
      fillRR(ctx, lx - 12, ly - 28, 22, 36, 4, '#222', '#000', 2);
      break;
    case 'bag':
      line(ctx, rx, ry, rx + 10, ry + 30, '#3a2a1a', 4);
      fillRR(ctx, rx - 20, ry + 26, 70, 54, 6, '#5a3d24', OUT, 2.5);
      break;
    case 'markers':
      fillRR(ctx, rx - 4, ry - 34, 8, 40, 3, PAL.orange, OUT, 1.5);
      fillRR(ctx, lx - 4, ly - 34, 8, 40, 3, '#2f6fb3', OUT, 1.5);
      break;
    case 'notebook':
      fillRR(ctx, lx - 4, ly - 60, 44, 62, 3, '#f7c6d2', OUT, 2);
      text(ctx, 'Formations', lx + 18, ly - 30, { size: 8, color: '#7a3a4a', align: 'center', weight: 800 });
      break;
    case 'folder':
      fillRR(ctx, lx - 4, ly - 70, 56, 74, 3, '#d6453d', OUT, 2);
      text(ctx, 'RISQUES', lx + 24, ly - 30, { size: 10, color: '#fff', align: 'center', weight: 900 });
      break;
    case 'calculator':
      fillRR(ctx, rx - 16, ry - 50, 34, 50, 4, '#2a2d34', OUT, 2);
      fillRR(ctx, rx - 11, ry - 45, 24, 12, 2, '#a9d39e');
      break;
    case 'earpiece':
      break;
    default:
      break;
  }
}

/** Tête pour les sprites en pied (face/dos). */
function drawHeadSmall(ctx: Ctx, L: PersonLook, cx: number, cy: number, dir: 'front' | 'back'): void {
  const rx = 40;
  const ry = 50;
  // oreilles
  ellipse(ctx, cx - rx + 2, cy + 4, 9, 14, shade(L.skin, -0.08), OUT, 2.5);
  ellipse(ctx, cx + rx - 2, cy + 4, 9, 14, shade(L.skin, -0.08), OUT, 2.5);
  // visage
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy - 6);
  ctx.bezierCurveTo(cx - rx, cy - ry - 8, cx + rx, cy - ry - 8, cx + rx, cy - 6);
  ctx.bezierCurveTo(cx + rx, cy + 30, cx + 18, cy + ry, cx, cy + ry);
  ctx.bezierCurveTo(cx - 18, cy + ry, cx - rx, cy + 30, cx - rx, cy - 6);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, cx - rx, 0, cx + rx, 0, [[0, shade(L.skin, 0.03)], [1, shade(L.skin, -0.1)]]);
  ctx.fill();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 3;
  ctx.stroke();
  if (dir === 'front') {
    if (L.beard === 'stubble' || L.beard === 'full') {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = L.beard === 'full' ? shade(L.hair, 0.05) : 'rgba(90,60,40,0.32)';
      ellipse(ctx, cx, cy + 36, 38, 24);
      ctx.fill();
      ctx.restore();
    }
    // yeux
    for (const sx of [-1, 1]) {
      ellipse(ctx, cx + sx * 15, cy + 2, 7, 5, '#fff', OUT, 1.5);
      ellipse(ctx, cx + sx * 15, cy + 2, 3.6, 3.6, L.eyes ?? '#4a3a2a');
      line(ctx, cx + sx * 8, cy - 11, cx + sx * 23, cy - 12 - (sx > 0 ? 1 : 0), shade(L.hair, -0.1), 3.5);
    }
    if (L.glasses === true) {
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(cx - 26, cy - 6, 21, 15);
      ctx.strokeRect(cx + 5, cy - 6, 21, 15);
      line(ctx, cx - 5, cy, cx + 5, cy, '#222', 2);
    }
    // nez, bouche
    line(ctx, cx + 1, cy + 6, cx + 4, cy + 20, shade(L.skin, -0.25), 2.5);
    ctx.beginPath();
    ctx.moveTo(cx - 11, cy + 31);
    ctx.quadraticCurveTo(cx + 2, cy + 38, cx + 13, cy + 29);
    ctx.strokeStyle = '#7a3e30';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (L.beard === 'mustache') poly(ctx, [cx - 16, cy + 27, cx, cy + 22, cx + 16, cy + 27, cx + 12, cy + 31, cx, cy + 28, cx - 12, cy + 31], shade(L.hair, -0.05), OUT, 1.5);
  }
  drawHair(ctx, L, cx, cy, rx, ry, dir, 1);
  if (L.accessory === 'earpiece') line(ctx, cx + rx - 4, cy + 8, cx + rx + 6, cy + 60, '#444', 2);
}

function drawHeadSide(ctx: Ctx, L: PersonLook, cx: number, cy: number): void {
  const rx = 38;
  const ry = 50;
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy);
  ctx.bezierCurveTo(cx - rx, cy - ry - 6, cx + rx, cy - ry - 6, cx + rx, cy - 10);
  ctx.lineTo(cx + rx + 9, cy + 10); // nez
  ctx.lineTo(cx + rx, cy + 16);
  ctx.bezierCurveTo(cx + rx, cy + 40, cx + 14, cy + ry, cx - 4, cy + ry - 2);
  ctx.bezierCurveTo(cx - 28, cy + ry - 6, cx - rx, cy + 26, cx - rx, cy);
  ctx.closePath();
  ctx.fillStyle = lin(ctx, cx - rx, 0, cx + rx, 0, [[0, shade(L.skin, -0.08)], [1, shade(L.skin, 0.04)]]);
  ctx.fill();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 3;
  ctx.stroke();
  if (L.beard === 'stubble' || L.beard === 'full') {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = L.beard === 'full' ? shade(L.hair, 0.05) : 'rgba(90,60,40,0.32)';
    ellipse(ctx, cx + 10, cy + 38, 34, 22);
    ctx.fill();
    ctx.restore();
  }
  ellipse(ctx, cx - 6, cy + 4, 9, 13, shade(L.skin, -0.1), OUT, 2.5);
  ellipse(ctx, cx + 22, cy, 5, 4.5, '#fff', OUT, 1.5);
  ellipse(ctx, cx + 24, cy, 3, 3, L.eyes ?? '#4a3a2a');
  line(ctx, cx + 14, cy - 12, cx + 30, cy - 13, shade(L.hair, -0.1), 3.5);
  line(ctx, cx + 22, cy + 30, cx + 34, cy + 28, '#7a3e30', 3);
  if (L.glasses === true) {
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx + 14, cy - 7, 20, 14);
    line(ctx, cx + 14, cy - 2, cx - 4, cy - 4, '#222', 2);
  }
  drawHair(ctx, L, cx, cy, rx, ry, 'side', 1);
}

/**
 * Coiffures. `k` = facteur d'échelle (1 pour les sprites, ~2.6 pour les portraits).
 */
function drawHair(ctx: Ctx, L: PersonLook, cx: number, cy: number, rx: number, ry: number, dir: 'front' | 'back' | 'side', k: number): void {
  const H = L.hair;
  const g = lin(ctx, cx - rx, cy - ry, cx + rx, cy, [[0, shade(H, 0.12)], [1, shade(H, -0.12)]]);
  ctx.save();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 3 * Math.max(1, k * 0.6);
  const top = cy - ry - 4 * k;
  switch (L.hairStyle) {
    case 'eric': {
      // volume sur le dessus, mèches en bataille balayées vers la droite
      ctx.beginPath();
      ctx.moveTo(cx - rx - 2 * k, cy - 4 * k);
      ctx.bezierCurveTo(cx - rx - 6 * k, top - 4 * k, cx - 10 * k, top - 22 * k, cx + 8 * k, top - 16 * k);
      ctx.lineTo(cx + 2 * k, top - 26 * k);
      ctx.lineTo(cx + 20 * k, top - 14 * k);
      ctx.lineTo(cx + 22 * k, top - 24 * k);
      ctx.lineTo(cx + 34 * k, top - 6 * k);
      ctx.bezierCurveTo(cx + rx + 8 * k, top + 6 * k, cx + rx + 4 * k, cy - 18 * k, cx + rx + 1 * k, cy - 4 * k);
      if (dir === 'back') {
        ctx.bezierCurveTo(cx + rx + 4 * k, cy + 20 * k, cx + rx - 4 * k, cy + 38 * k, cx, cy + 40 * k);
        ctx.bezierCurveTo(cx - rx + 4 * k, cy + 38 * k, cx - rx - 4 * k, cy + 20 * k, cx - rx - 2 * k, cy - 4 * k);
      } else {
        ctx.bezierCurveTo(cx + rx - 6 * k, cy - 22 * k, cx + 20 * k, cy - 30 * k, cx + 8 * k, cy - 28 * k);
        ctx.bezierCurveTo(cx - 6 * k, cy - 22 * k, cx - 20 * k, cy - 34 * k, cx - 26 * k, cy - 26 * k);
        ctx.bezierCurveTo(cx - 34 * k, cy - 20 * k, cx - rx + 2 * k, cy - 18 * k, cx - rx + 2 * k, cy - 4 * k);
      }
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.stroke();
      // reflets
      ctx.globalAlpha = 0.35;
      for (const [x0, y0, x1, y1] of [[-14, -46, 6, -58], [4, -44, 22, -54], [-28, -36, -12, -50]] as const) {
        line(ctx, cx + x0 * k, cy + y0 * k, cx + x1 * k, cy + y1 * k, shade(H, 0.35), 3 * k);
      }
      ctx.globalAlpha = 1;
      break;
    }
    case 'short':
    case 'gray':
    case 'slick': {
      ctx.beginPath();
      ctx.moveTo(cx - rx - 2 * k, cy - 2 * k);
      ctx.bezierCurveTo(cx - rx - 4 * k, top - 10 * k, cx + rx + 4 * k, top - 10 * k, cx + rx + 2 * k, cy - 2 * k);
      if (dir === 'back') {
        ctx.bezierCurveTo(cx + rx, cy + 30 * k, cx - rx, cy + 30 * k, cx - rx - 2 * k, cy - 2 * k);
      } else if (L.hairStyle === 'slick') {
        ctx.bezierCurveTo(cx + rx - 4 * k, cy - 30 * k, cx - 10 * k, cy - 40 * k, cx - rx + 4 * k, cy - 22 * k);
      } else {
        ctx.bezierCurveTo(cx + rx - 8 * k, cy - 26 * k, cx - rx + 8 * k, cy - 30 * k, cx - rx - 2 * k, cy - 2 * k);
      }
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.stroke();
      if (L.hairStyle === 'slick') {
        ctx.globalAlpha = 0.5;
        for (let i = 0; i < 4; i++) line(ctx, cx - 26 * k + i * 12 * k, top + 4 * k, cx + 10 * k + i * 10 * k, cy - 30 * k, shade(H, 0.4), 2 * k);
        ctx.globalAlpha = 1;
      }
      break;
    }
    case 'buzz':
      ctx.beginPath();
      ctx.moveTo(cx - rx, cy - 8 * k);
      ctx.bezierCurveTo(cx - rx, top - 6 * k, cx + rx, top - 6 * k, cx + rx, cy - 8 * k);
      ctx.bezierCurveTo(cx + rx - 10 * k, cy - 30 * k, cx - rx + 10 * k, cy - 30 * k, cx - rx, cy - 8 * k);
      ctx.fillStyle = g;
      ctx.fill();
      break;
    case 'bald':
      ctx.globalAlpha = 0.25;
      ellipse(ctx, cx - 10 * k, top + 14 * k, 14 * k, 8 * k, '#fff');
      ctx.globalAlpha = 1;
      break;
    case 'sides':
      ellipse(ctx, cx - rx + 2 * k, cy - 8 * k, 10 * k, 20 * k, g, OUT, 2 * k);
      ellipse(ctx, cx + rx - 2 * k, cy - 8 * k, 10 * k, 20 * k, g, OUT, 2 * k);
      ctx.globalAlpha = 0.25;
      ellipse(ctx, cx - 6 * k, top + 14 * k, 16 * k, 8 * k, '#fff');
      ctx.globalAlpha = 1;
      if (dir === 'back') ellipse(ctx, cx, cy + 10 * k, rx - 4 * k, 22 * k, g);
      break;
    case 'bun':
      ellipse(ctx, cx, top - 10 * k, 20 * k, 16 * k, g, OUT, 2.5 * k);
      ctx.beginPath();
      ctx.moveTo(cx - rx - 2 * k, cy);
      ctx.bezierCurveTo(cx - rx - 4 * k, top - 8 * k, cx + rx + 4 * k, top - 8 * k, cx + rx + 2 * k, cy);
      if (dir === 'back') ctx.bezierCurveTo(cx + rx, cy + 28 * k, cx - rx, cy + 28 * k, cx - rx - 2 * k, cy);
      else ctx.bezierCurveTo(cx + 10 * k, cy - 34 * k, cx - 10 * k, cy - 34 * k, cx - rx - 2 * k, cy);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.stroke();
      break;
    case 'bob':
    case 'curly': {
      const curly = L.hairStyle === 'curly';
      ctx.beginPath();
      ctx.moveTo(cx - rx - 10 * k, cy + 36 * k);
      ctx.bezierCurveTo(cx - rx - 18 * k, top - 14 * k, cx + rx + 18 * k, top - 14 * k, cx + rx + 10 * k, cy + 36 * k);
      if (dir === 'back') ctx.lineTo(cx - rx - 10 * k, cy + 36 * k);
      else {
        ctx.lineTo(cx + rx - 4 * k, cy + 30 * k);
        ctx.bezierCurveTo(cx + rx - 2 * k, cy - 20 * k, cx + 10 * k, cy - 38 * k, cx - 18 * k, cy - 30 * k);
        ctx.bezierCurveTo(cx - rx + 4 * k, cy - 20 * k, cx - rx + 2 * k, cy, cx - rx + 4 * k, cy + 30 * k);
      }
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.stroke();
      if (curly) {
        const r = rng(7);
        for (let i = 0; i < 16; i++) {
          const a = Math.PI + (i / 15) * Math.PI;
          ellipse(ctx, cx + Math.cos(a) * (rx + 10 * k) + (r() - 0.5) * 6 * k, cy - 6 * k + Math.sin(a) * (ry + 8 * k), 10 * k, 10 * k, g, OUT, 1.5 * k);
        }
      }
      break;
    }
  }
  if (L.glasses === 'forehead' && dir !== 'back') {
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2.5 * k;
    ctx.strokeRect(cx - 24 * k, top + 12 * k, 20 * k, 12 * k);
    ctx.strokeRect(cx + 4 * k, top + 12 * k, 20 * k, 12 * k);
  }
  ctx.restore();
}

/** Planche complète de sprites : 7 colonnes × 3 lignes (face, dos, profil droite). */
export function drawSpriteSheet(ctx: Ctx, L: PersonLook): void {
  const dirs: BodyDir[] = ['front', 'back', 'side'];
  dirs.forEach((d, row) => {
    for (let col = 0; col < 7; col++) {
      const walking = col > 0;
      const phase = (col - 1) / 6;
      drawPerson(ctx, L, d, phase, walking, col * FW, row * FH);
    }
  });
}

export const SPRITE_FRAME = { w: FW, h: FH, cols: 7, rows: 3 };

// ---------------------------------------------------------------------------
// Portraits
// ---------------------------------------------------------------------------

interface ExprParams {
  browY: number;
  browTilt: number;
  browAsym: number;
  eyeOpen: number;
  lids: number;
  pupilX: number;
  mouth: 'smirk' | 'o' | 'flat' | 'grin' | 'wavy' | 'smile' | 'neutral';
  happyEyes?: boolean;
}

const EXPR: Record<Expression, ExprParams> = {
  neutral: { browY: 0, browTilt: 0, browAsym: 0, eyeOpen: 1, lids: 0.12, pupilX: 0, mouth: 'smirk' },
  surprised: { browY: -16, browTilt: -0.1, browAsym: 0, eyeOpen: 1.35, lids: 0, pupilX: 0, mouth: 'o' },
  weary: { browY: 4, browTilt: 0.22, browAsym: 0, eyeOpen: 0.8, lids: 0.55, pupilX: 0, mouth: 'flat' },
  satisfied: { browY: -6, browTilt: -0.05, browAsym: 0, eyeOpen: 1, lids: 0, pupilX: 0, mouth: 'grin', happyEyes: true },
  confused: { browY: -2, browTilt: 0, browAsym: 14, eyeOpen: 1, lids: 0.15, pupilX: 4, mouth: 'wavy' },
};

/** Portrait en buste 512×512, fond transparent. */
export function drawPortrait(ctx: Ctx, L: PersonLook, expr: Expression = 'neutral', mouthDefault: ExprParams['mouth'] = 'smile'): void {
  const P = { ...EXPR[expr] };
  if (expr === 'neutral' && mouthDefault !== 'smirk') P.mouth = mouthDefault;
  const cx = 256;
  const cy = 228;
  const rx = 104;
  const ry = 128;
  const k = 2.6;
  const b = L.build ?? 1;
  // épaules / buste
  const top = L.jacket ?? L.shirt;
  ctx.save();
  poly(ctx, [cx - 210 * Math.min(b, 1.1), 512, cx - 190 * Math.min(b, 1.1), 420, cx - 70, 372, cx + 70, 372, cx + 190 * Math.min(b, 1.1), 420, cx + 210 * Math.min(b, 1.1), 512], lin(ctx, cx - 200, 0, cx + 200, 0, [[0, shade(top, -0.06)], [0.5, shade(top, 0.06)], [1, shade(top, -0.14)]]), OUT, 4);
  if (L.jacket) {
    poly(ctx, [cx - 74, 372, cx + 74, 372, cx, 512], L.shirt, OUT, 3);
    if (L.tie) poly(ctx, [cx - 18, 392, cx + 18, 392, cx + 26, 512, cx - 26, 512], L.tie, OUT, 3);
    else {
      poly(ctx, [cx - 66, 360, cx - 14, 372, cx - 6, 450], shade(L.shirt, -0.06), OUT, 3);
      poly(ctx, [cx + 66, 360, cx + 14, 372, cx + 6, 450], shade(L.shirt, -0.06), OUT, 3);
      poly(ctx, [cx - 26, 380, cx + 26, 380, cx, 440], shade(L.skin, -0.06));
    }
    poly(ctx, [cx - 76, 372, cx - 10, 512, cx - 70, 470, cx - 120, 400], shade(top, 0.1), OUT, 3);
    poly(ctx, [cx + 76, 372, cx + 10, 512, cx + 70, 470, cx + 120, 400], shade(top, 0.02), OUT, 3);
  } else if (L.hoodie) {
    poly(ctx, [cx - 130, 380, cx + 130, 380, cx + 60, 470, cx - 60, 470], shade(L.shirt, -0.08), OUT, 3);
    line(ctx, cx - 30, 460, cx - 34, 512, '#bbb', 5);
    line(ctx, cx + 30, 460, cx + 34, 512, '#bbb', 5);
  } else if (L.collar === 'polo') {
    poly(ctx, [cx - 70, 366, cx, 420, cx + 70, 366, cx + 54, 356, cx, 396, cx - 54, 356], shade(L.shirt, 0.12), OUT, 3);
  } else if (L.collar === 'turtle') {
    fillRR(ctx, cx - 64, 330, 128, 70, 20, L.shirt, OUT, 3);
  } else {
    poly(ctx, [cx - 60, 362, cx, 450, cx + 60, 362], shade(L.shirt, -0.08), OUT, 3);
  }
  if (L.lanyard) {
    line(ctx, cx - 50, 380, cx - 30, 512, L.lanyard, 9);
    line(ctx, cx + 50, 380, cx + 30, 512, L.lanyard, 9);
  }
  // cou
  fillRR(ctx, cx - 46, 300, 92, 90, 30, lin(ctx, 0, 300, 0, 390, [[0, shade(L.skin, -0.16)], [1, shade(L.skin, -0.05)]]), OUT, 3);
  if (L.collar === 'turtle') fillRR(ctx, cx - 64, 340, 128, 56, 20, L.shirt, OUT, 3);
  // coiffure arrière (cheveux longs)
  if (L.hairStyle === 'bob' || L.hairStyle === 'curly') {
    ctx.beginPath();
    ctx.ellipse(cx, cy + 40, rx + 30, ry + 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = shade(L.hair, -0.12);
    ctx.fill();
  }
  // oreilles
  ellipse(ctx, cx - rx + 4, cy + 14, 20, 32, shade(L.skin, -0.08), OUT, 3);
  ellipse(ctx, cx + rx - 4, cy + 14, 20, 32, shade(L.skin, -0.08), OUT, 3);
  // visage
  ctx.beginPath();
  ctx.moveTo(cx - rx, cy - 20);
  ctx.bezierCurveTo(cx - rx, cy - ry - 16, cx + rx, cy - ry - 16, cx + rx, cy - 20);
  ctx.bezierCurveTo(cx + rx + 2, cy + 70, cx + 50, cy + ry, cx, cy + ry + 2);
  ctx.bezierCurveTo(cx - 50, cy + ry, cx - rx - 2, cy + 70, cx - rx, cy - 20);
  ctx.closePath();
  ctx.fillStyle = rad(ctx, cx - 30, cy - 30, 10, 220, [[0, shade(L.skin, 0.06)], [0.7, L.skin], [1, shade(L.skin, -0.14)]]);
  ctx.fill();
  ctx.save();
  ctx.clip();
  // ombre côté droit (lumière venant de la gauche/fenêtre)
  ctx.fillStyle = lin(ctx, cx, 0, cx + rx, 0, [[0, 'rgba(80,40,30,0)'], [1, 'rgba(80,40,30,0.22)']]);
  ctx.fillRect(cx, cy - ry, rx, ry * 2);
  if (L.beard === 'stubble' || L.beard === 'full') {
    const r = rng(11);
    const bc = L.beard === 'full' ? shade(L.hair, 0.04) : 'rgba(95,62,40,0.30)';
    ctx.fillStyle = bc;
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy + 20);
    ctx.bezierCurveTo(cx - rx + 20, cy + 60, cx - 40, cy + 66, cx - 30, cy + 62);
    ctx.bezierCurveTo(cx - 10, cy + 56, cx + 10, cy + 56, cx + 30, cy + 62);
    ctx.bezierCurveTo(cx + 40, cy + 66, cx + rx - 20, cy + 60, cx + rx, cy + 20);
    ctx.lineTo(cx + rx, cy + ry + 10);
    ctx.lineTo(cx - rx, cy + ry + 10);
    ctx.closePath();
    ctx.fill();
    if (L.beard === 'stubble') {
      for (let i = 0; i < 520; i++) {
        const a = r() * Math.PI;
        const d = 0.55 + r() * 0.45;
        const px = cx + Math.cos(a) * rx * d;
        const py = cy + 40 + Math.sin(a) * (ry - 40) * d;
        ctx.fillStyle = `rgba(70,45,30,${0.15 + r() * 0.3})`;
        ctx.fillRect(px, py, 2, 2);
      }
    }
  }
  ctx.restore();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 4;
  ctx.stroke();
  // pommettes / rides d'expression (pattes d'oie quand il sourit)
  if (P.mouth === 'grin' || P.mouth === 'smile' || P.mouth === 'smirk') {
    ctx.globalAlpha = 0.25;
    for (const sx of [-1, 1]) {
      line(ctx, cx + sx * 74, cy + 4, cx + sx * 82, cy + 12, '#7a4a3a', 2);
      line(ctx, cx + sx * 74, cy + 12, cx + sx * 82, cy + 16, '#7a4a3a', 2);
    }
    ctx.globalAlpha = 1;
  }
  // yeux
  const eyeY = cy - 2;
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 42;
    const bY = eyeY - 36 + P.browY + (sx > 0 ? -P.browAsym : P.browAsym * 0.3);
    // sourcil
    ctx.save();
    ctx.translate(ex, bY);
    ctx.rotate(sx * P.browTilt);
    fillRR(ctx, -26, -6, 52, 12, 6, shade(L.hair === '#ececec' || L.hair === '#b9bcc2' || L.hair === '#8f8f93' ? '#9a9a9a' : L.hair, -0.15));
    ctx.restore();
    if (P.happyEyes) {
      ctx.beginPath();
      ctx.arc(ex, eyeY + 6, 16, Math.PI * 1.1, Math.PI * 1.9);
      ctx.strokeStyle = OUT;
      ctx.lineWidth = 4;
      ctx.stroke();
      continue;
    }
    const eh = 13 * P.eyeOpen;
    ellipse(ctx, ex, eyeY, 22, eh, '#fbfbfb', OUT, 2.5);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 22, eh, 0, 0, Math.PI * 2);
    ctx.clip();
    ellipse(ctx, ex + P.pupilX, eyeY, 11, 11, rad(ctx, ex, eyeY, 2, 11, [[0, shade(L.eyes ?? '#5a4030', 0.15)], [1, shade(L.eyes ?? '#5a4030', -0.2)]]));
    ellipse(ctx, ex + P.pupilX, eyeY, 5, 5, '#111');
    ellipse(ctx, ex + P.pupilX - 3, eyeY - 4, 2.5, 2.5, '#fff');
    if (P.lids > 0) {
      ctx.fillStyle = shade(L.skin, -0.06);
      ctx.fillRect(ex - 24, eyeY - eh - 2, 48, eh * 2 * P.lids + 2);
      line(ctx, ex - 22, eyeY - eh + eh * 2 * P.lids, ex + 22, eyeY - eh + eh * 2 * P.lids, OUT, 2.5);
    }
    ctx.restore();
  }
  if (L.glasses === true) {
    ctx.strokeStyle = '#1d1f26';
    ctx.lineWidth = 5;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.roundRect(cx + sx * 42 - 34, eyeY - 24, 68, 46, 10);
      ctx.stroke();
    }
    line(ctx, cx - 8, eyeY - 6, cx + 8, eyeY - 6, '#1d1f26', 4);
  }
  // nez
  ctx.beginPath();
  ctx.moveTo(cx + 2, eyeY + 10);
  ctx.quadraticCurveTo(cx + 14, eyeY + 46, cx + 6, eyeY + 56);
  ctx.quadraticCurveTo(cx - 4, eyeY + 60, cx - 14, eyeY + 54);
  ctx.strokeStyle = shade(L.skin, -0.3);
  ctx.lineWidth = 3.5;
  ctx.stroke();
  // bouche
  const my = cy + 84;
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#6e3326';
  switch (P.mouth) {
    case 'smirk':
      ctx.beginPath();
      ctx.moveTo(cx - 30, my);
      ctx.quadraticCurveTo(cx + 4, my + 12, cx + 36, my - 10);
      ctx.stroke();
      break;
    case 'smile':
      ctx.beginPath();
      ctx.moveTo(cx - 32, my - 4);
      ctx.quadraticCurveTo(cx, my + 18, cx + 32, my - 4);
      ctx.stroke();
      break;
    case 'grin':
      ctx.beginPath();
      ctx.moveTo(cx - 40, my - 8);
      ctx.quadraticCurveTo(cx, my + 34, cx + 40, my - 8);
      ctx.closePath();
      ctx.fillStyle = '#5a1f17';
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#fff';
      ctx.fillRect(cx - 40, my - 10, 80, 14);
      ctx.restore();
      break;
    case 'o':
      ellipse(ctx, cx, my + 4, 14, 18, '#5a1f17', '#6e3326', 4);
      break;
    case 'flat':
      ctx.beginPath();
      ctx.moveTo(cx - 26, my + 4);
      ctx.quadraticCurveTo(cx, my - 2, cx + 26, my + 6);
      ctx.stroke();
      break;
    case 'wavy':
      ctx.beginPath();
      ctx.moveTo(cx - 28, my + 2);
      ctx.bezierCurveTo(cx - 14, my - 10, cx - 2, my + 12, cx + 10, my);
      ctx.quadraticCurveTo(cx + 20, my - 8, cx + 30, my - 4);
      ctx.stroke();
      break;
    default:
      line(ctx, cx - 24, my, cx + 24, my, '#6e3326', 5);
  }
  if (L.beard === 'mustache') poly(ctx, [cx - 46, my - 6, cx - 10, my - 22, cx, my - 16, cx + 10, my - 22, cx + 46, my - 6, cx + 34, my + 2, cx, my - 8, cx - 34, my + 2], shade(L.hair, -0.05), OUT, 2);
  drawHair(ctx, L, cx, cy, rx, ry, 'front', k);
  if (L.accessory === 'earpiece') {
    ctx.beginPath();
    ctx.moveTo(cx + rx + 6, cy + 20);
    ctx.quadraticCurveTo(cx + rx + 30, cy + 120, cx + rx - 10, cy + 200);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  if (expr === 'confused') {
    // main au menton
    ellipse(ctx, cx + 40, cy + ry + 20, 40, 34, L.skin, OUT, 3.5);
    line(ctx, cx + 20, cy + ry + 6, cx + 54, cy + ry + 2, shade(L.skin, -0.25), 3);
  }
  if (expr === 'weary') {
    ctx.globalAlpha = 0.35;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + sx * 42, eyeY + 22, 18, 0.2, Math.PI - 0.2);
      ctx.strokeStyle = '#7a4a5a';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/** Portrait « groupe » pour les participants d'une réunion. */
export function drawGroupPortrait(ctx: Ctx): void {
  const looks: PersonLook[] = [
    { ...LOOKS.bruno!, shirt: '#d9e6f2' },
    { ...LOOKS.isabelle!, jacket: '#9aa7c7', hair: '#2a1d14' },
    { ...LOOKS.marc!, jacket: '#4a4f5c', hair: '#8a5a3a' },
  ];
  const pos = [[-120, 40, 0.62], [120, 40, 0.62], [0, 0, 0.72]] as const;
  for (let i = 0; i < 3; i++) {
    const [dx, dy, sc] = pos[i]!;
    ctx.save();
    ctx.translate(256 + dx, 256 + dy);
    ctx.scale(sc, sc);
    ctx.translate(-256, -256);
    drawPortrait(ctx, looks[i]!, i === 2 ? 'weary' : 'neutral', 'flat');
    ctx.restore();
  }
}
