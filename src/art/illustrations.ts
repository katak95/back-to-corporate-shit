/**
 * Illustrations plein écran (titre, introduction, fins). 1920×1080.
 * Placeholders procéduraux : même palette, même lumière que les décors.
 */
import { type Ctx, PAL, FONT_DISPLAY, FONT_HAND, ellipse, fillRR, grain, groundShadow, lightRays, lin, line, mood, poly, rad, rng, text } from './paint';
import { chargingStation, clock, coffeeMachine, desk, door, monitor, plant, silhouette, sky, skyline, stickyNote, windowFrame } from './scenery';
import { type BodyDir, type PersonLook, LOOKS, drawPerson } from './characters';

const W = 1920;
const H = 1080;

/** Personnage placé par ses pieds (x, yFeet) à l'échelle `s`. */
export function person(ctx: Ctx, L: PersonLook, dir: BodyDir, x: number, yFeet: number, s: number, phase = 0, walking = false, flip = false): void {
  ctx.save();
  groundShadow(ctx, x, yFeet, 170 * s, 30 * s, 0.35);
  ctx.translate(x, yFeet);
  ctx.scale(flip ? -s : s, s);
  ctx.translate(-150, -628);
  drawPerson(ctx, L, dir, phase, walking);
  ctx.restore();
}

const ERIC = LOOKS.eric!;
const ERIC_HOODIE = LOOKS.eric_hoodie!;

function crowd(ctx: Ctx, n: number, x0: number, x1: number, yBase: number, h: number, seed: number): void {
  const r = rng(seed);
  const cols = ['#2f6fb3', '#ff6a13', '#3a8f5c', '#7b4ea3', '#e0a21b', '#c0392b', '#f4f4f2'];
  for (let i = 0; i < n; i++) silhouette(ctx, x0 + ((x1 - x0) * (i + 0.5)) / n + (r() - 0.5) * 30, yBase + r() * 20, h * (0.85 + r() * 0.3), cols[Math.floor(r() * cols.length)]!, seed + i);
}

/** Tour monumentale du siège social. */
function hqTower(ctx: Ctx, x: number, yTop: number, w: number, yBase: number, mode: 'sunset' | 'dusk' | 'day'): void {
  const g = lin(ctx, x, 0, x + w, 0, [[0, '#2a3a63'], [0.45, '#4a5e8f'], [0.55, mode === 'day' ? '#9fc0e0' : '#f2a06a'], [1, '#1b2747']]);
  poly(ctx, [x, yTop + 80, x + w * 0.5, yTop, x + w, yTop + 50, x + w, yBase, x, yBase], g, '#0f1b33', 4);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, yTop + 80);
  ctx.lineTo(x + w * 0.5, yTop);
  ctx.lineTo(x + w, yTop + 50);
  ctx.lineTo(x + w, yBase);
  ctx.lineTo(x, yBase);
  ctx.closePath();
  ctx.clip();
  ctx.globalAlpha = 0.35;
  for (let y = yTop; y < yBase; y += 26) line(ctx, x, y, x + w, y, '#0f1b33', 2);
  for (let xx = x; xx < x + w; xx += 34) line(ctx, xx, yTop, xx, yBase, '#0f1b33', 1.5);
  ctx.globalAlpha = 1;
  const r = rng(Math.round(x));
  for (let y = yTop + 60; y < yBase - 20; y += 26) for (let xx = x + 4; xx < x + w - 20; xx += 34) {
    if (r() < 0.18) {
      ctx.fillStyle = 'rgba(255,214,150,0.8)';
      ctx.fillRect(xx + 3, y + 5, 26, 14);
    }
  }
  ctx.globalAlpha = 0.25;
  poly(ctx, [x + w * 0.1, yTop, x + w * 0.25, yTop, x + w * 0.05, yBase, x - w * 0.1, yBase], '#ffffff');
  ctx.restore();
  // liseré orange (motif stylisé, pas de logo réel)
  ctx.fillStyle = PAL.orange;
  ctx.fillRect(x + w * 0.5 - 3, yTop + 10, 6, yBase - yTop - 10);
}

function esplanade(ctx: Ctx, y: number, warm = true): void {
  ctx.fillStyle = lin(ctx, 0, y, 0, H, warm ? [[0, '#a9876b'], [1, '#5a4a44']] : [[0, '#6b7080'], [1, '#3a3f4a']]);
  ctx.fillRect(0, y, W, H - y);
  ctx.save();
  ctx.globalAlpha = 0.18;
  for (let x = -1200; x < W + 1200; x += 160) line(ctx, W / 2 + (x - W / 2) * 0.25, y, x, H, '#2a1f1a', 2);
  let yy = y + 8;
  let step = 10;
  while (yy < H) {
    line(ctx, 0, yy, W, yy, '#2a1f1a', 1.5);
    yy += step;
    step *= 1.35;
  }
  ctx.restore();
}

// ------------------------------------------------------------------ TITRE
export function paintTitle(ctx: Ctx): void {
  skyline(ctx, 0, 0, W, 860, 'dusk', 91);
  hqTower(ctx, 1080, 40, 520, 860, 'dusk');
  esplanade(ctx, 860);
  lightRays(ctx, 1100, 0, 700, 1000, 0.3, 0.12);
  // reflet de la tour au sol
  ctx.fillStyle = lin(ctx, 0, 860, 0, H, [[0, 'rgba(255,160,100,0.35)'], [1, 'rgba(255,160,100,0)']]);
  ctx.fillRect(1080, 860, 520, 220);
  crowd(ctx, 6, 150, 900, 900, 70, 5);
  person(ctx, ERIC, 'back', 1350, 960, 0.36);
  mood(ctx, W, H, { warmX: 1350, warmY: 700, warm: 0.5, vignette: 0.55 });
  grain(ctx, W, H, 0.03, 201);
}

// ------------------------------------------------------------------ INTRO
export function paintIntro1(ctx: Ctx): void {
  ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#fff3df'], [1, '#f3d9b5']]);
  ctx.fillRect(0, 0, W, H);
  windowFrame(ctx, 1240, 80, 600, 520, 'day', 3, 3);
  lightRays(ctx, 1100, 60, 700, 1000, 0.5, 0.18);
  // mur de post-its
  const r = rng(12);
  const cols = ['#ffe66d', '#ff9a52', '#7fd6ff', '#b7f08a', '#ff8fb1'];
  for (let i = 0; i < 60; i++) stickyNote(ctx, 80 + (i % 12) * 88, 90 + Math.floor(i / 12) * 90, 72, 70, ['MVP', 'Ship it', 'Go !', 'v1', 'Test', 'Client', 'Fun'][Math.floor(r() * 7)]!, cols[i % 5]!, (r() - 0.5) * 0.2);
  // sol bois
  ctx.fillStyle = lin(ctx, 0, 780, 0, H, [[0, '#c9a47a'], [1, '#a77f55']]);
  ctx.fillRect(0, 780, W, 300);
  for (let x = 0; x < W; x += 140) line(ctx, x, 780, x - 80, H, 'rgba(90,60,30,0.25)', 2);
  chargingStation(ctx, 1500, 620, 70, 170, '');
  chargingStation(ctx, 1640, 620, 70, 170, '');
  crowd(ctx, 7, 220, 1300, 880, 300, 33);
  person(ctx, ERIC_HOODIE, 'front', 900, 1000, 0.95);
  mood(ctx, W, H, { warmX: 1300, warmY: 200, warm: 0.55, vignette: 0.3 });
  grain(ctx, W, H, 0.03, 211);
}

export function paintIntro2(ctx: Ctx): void {
  ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#2a2240'], [1, '#3e2f4f']]);
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) {
    monitor(ctx, 220 + i * 520, 180, 440, 260, (c, x, y, w, h) => {
      c.fillStyle = '#0d1424';
      c.fillRect(x, y, w, h);
      if (i === 1) {
        text(c, 'DÉPLOYÉ !', x + w / 2, y + h / 2 + 10, { size: 64, color: '#3bd16f', weight: 900, align: 'center', font: FONT_DISPLAY });
        text(c, 'production · 16:02 · 0 comité', x + w / 2, y + h / 2 + 56, { size: 20, color: '#9fdc9f', align: 'center' });
      } else {
        const r = rng(i + 4);
        for (let k = 0; k < 12; k++) {
          c.fillStyle = ['#ff6a13', '#7cf0ff', '#c792ea', '#c3e88d'][k % 4]!;
          c.fillRect(x + 20 + r() * 40, y + 20 + k * 18, 60 + r() * 220, 9);
        }
      }
    });
  }
  ctx.fillStyle = lin(ctx, 0, 560, 0, H, [[0, '#5a4636'], [1, '#3a2d22']]);
  ctx.fillRect(0, 560, W, 520);
  coffeeMachine(ctx, 1660, 520, 170, 300);
  text(ctx, 'ESPRESSO', 1745, 570, { size: 16, color: '#ffcf8a', weight: 900, align: 'center' });
  // mains levées
  const r = rng(9);
  for (let i = 0; i < 9; i++) {
    const x = 160 + i * 170 + r() * 40;
    const y = 700 + r() * 60;
    silhouette(ctx, x, 1080, 460 + r() * 60, ['#2f6fb3', '#ff6a13', '#3a8f5c', '#7b4ea3'][i % 4]!, 70 + i);
    line(ctx, x + 40, y + 120, x + 70 + r() * 20, y - 40, '#e0b090', 22);
    ellipse(ctx, x + 72, y - 50, 18, 22, '#e0b090');
  }
  // vapeur du café
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(1730 + i * 16, 790);
    ctx.bezierCurveTo(1710 + i * 16, 740, 1760 + i * 16, 720, 1735 + i * 16, 680);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
  mood(ctx, W, H, { warmX: 960, warmY: 300, warm: 0.4, vignette: 0.5 });
  grain(ctx, W, H, 0.03, 212);
}

export function paintIntro3(ctx: Ctx): void {
  sky(ctx, 0, 0, W, 900, 'sunset');
  // contre-plongée : tour qui s'évase vers le haut
  const g = lin(ctx, 500, 0, 1420, 0, [[0, '#24335a'], [0.5, '#4d6496'], [0.6, '#f2a06a'], [1, '#1b2747']]);
  poly(ctx, [360, 0, 1560, 0, 1220, 900, 700, 900], g, '#0f1b33', 4);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(360, 0);
  ctx.lineTo(1560, 0);
  ctx.lineTo(1220, 900);
  ctx.lineTo(700, 900);
  ctx.closePath();
  ctx.clip();
  ctx.globalAlpha = 0.4;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    line(ctx, 360 + 1200 * t, 0, 700 + 520 * t, 900, '#0f1b33', 2);
  }
  let y = 900;
  let step = 50;
  while (y > 0) {
    line(ctx, 0, y, W, y, '#0f1b33', 2);
    y -= step;
    step *= 1.12;
  }
  ctx.restore();
  ctx.fillStyle = PAL.orange;
  poly(ctx, [955, 0, 965, 0, 962, 900, 958, 900], PAL.orange);
  skyline(ctx, 0, 620, 640, 280, 'sunset', 41);
  skyline(ctx, 1280, 600, 640, 300, 'sunset', 43);
  esplanade(ctx, 900);
  person(ctx, ERIC, 'back', 960, 1050, 0.25);
  mood(ctx, W, H, { warmX: 1200, warmY: 400, warm: 0.6, vignette: 0.6 });
  grain(ctx, W, H, 0.03, 213);
}

export function paintIntro4(ctx: Ctx): void {
  ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#e9dcc5'], [1, '#bfa889']]);
  ctx.fillRect(0, 0, W, H);
  lightRays(ctx, 200, 0, 1400, 1080, -0.4, 0.25);
  clock(ctx, 960, 540, 400, 17, 29);
  text(ctx, '17 h 29', 960, 1030, { size: 40, color: 'rgba(40,30,20,0.6)', weight: 800, align: 'center' });
  mood(ctx, W, H, { warmX: 300, warmY: 200, warm: 0.8, vignette: 0.6 });
  grain(ctx, W, H, 0.04, 214);
}

// ------------------------------------------------------------------ FINS
export function paintEndFreedom(ctx: Ctx): void {
  skyline(ctx, 0, 0, W, 820, 'sunset', 51);
  esplanade(ctx, 820);
  lightRays(ctx, 600, 0, 900, 1080, 0.1, 0.22);
  // cadre des portes vitrées (vu de l'intérieur)
  ctx.fillStyle = '#2a2f3a';
  ctx.fillRect(0, 0, 260, H);
  ctx.fillRect(W - 260, 0, 260, H);
  ctx.fillRect(0, 0, W, 60);
  line(ctx, 960, 60, 960, H, '#2a2f3a', 10);
  crowd(ctx, 5, 300, 1600, 860, 110, 9);
  person(ctx, ERIC, 'back', 960, 1040, 0.72, 0.2, true);
  mood(ctx, W, H, { warmX: 960, warmY: 600, warm: 0.7, vignette: 0.45 });
  grain(ctx, W, H, 0.03, 221);
}

export function paintEndCorporate(ctx: Ctx): void {
  ctx.fillStyle = lin(ctx, 0, 0, 0, 820, [[0, '#dfe3ea'], [1, '#c9ced8']]);
  ctx.fillRect(0, 0, W, 820);
  ctx.fillStyle = '#6a7080';
  ctx.fillRect(0, 820, W, 260);
  // tableau d'acronymes
  fillRR(ctx, 160, 120, 900, 460, 6, '#fbfbf8', '#8a94a6', 4);
  const acr = ['COPIL', 'COMEX', 'RACI', 'KPI', 'PMO', 'ROI', 'CODIR', 'SLA', 'OKR', 'BU', 'TCO', 'DIO', 'RH-118', 'ASAP', 'B-42', 'PRA'];
  const r = rng(3);
  acr.forEach((a, i) => text(ctx, a, 200 + (i % 4) * 215 + r() * 30, 200 + Math.floor(i / 4) * 100 + r() * 20, { size: 30 + r() * 20, color: ['#2f6fb3', '#c0392b', '#3a8f5c', PAL.navy][i % 4]!, weight: 900, font: FONT_HAND }));
  clock(ctx, 1500, 200, 90, 19, 0);
  // table, tasses
  person(ctx, ERIC, 'front', 980, 900, 0.62);
  desk(ctx, 300, 780, 1320, 160, '#e9e3d8', '#cbc1ae');
  for (let i = 0; i < 6; i++) {
    const x = 380 + i * 210;
    fillRR(ctx, x, 730, 46, 52, 6, '#ffffff', '#7a818e', 2);
    text(ctx, "J'♥", x + 23, 762, { size: 13, color: PAL.orange, weight: 900, align: 'center' });
  }
  crowd(ctx, 4, 260, 760, 760, 330, 17);
  crowd(ctx, 3, 1200, 1700, 760, 330, 23);
  mood(ctx, W, H, { warmX: 1500, warmY: 200, warm: 0.3, vignette: 0.45 });
  grain(ctx, W, H, 0.03, 222);
}

export function paintEndRebel(ctx: Ctx): void {
  ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#1f3d2e'], [1, '#0e1f17']]);
  ctx.fillRect(0, 0, W, H);
  // escaliers en diagonale
  for (let i = 0; i < 16; i++) {
    const x = 200 + i * 100;
    const y = 200 + i * 52;
    poly(ctx, [x, y, x + 100, y, x + 100, y + 52, x, y + 52], i % 2 ? '#4a5a52' : '#56685e', '#1b2a22', 2);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(x, y, 100, 6);
  }
  // rampe
  line(ctx, 180, 120, 1820, 960, '#c9ced6', 10);
  for (let i = 0; i < 10; i++) line(ctx, 200 + i * 170, 130 + i * 88, 200 + i * 170, 200 + i * 88 + 50, '#9aa1ad', 5);
  door(ctx, 60, 120, 180, 420, 'emergency');
  text(ctx, 'ISSUE B', 150, 220, { size: 22, color: '#fff', weight: 900, align: 'center' });
  // lumière de la ville en bas
  ctx.fillStyle = rad(ctx, 1700, 1080, 0, 600, [[0, 'rgba(255,190,120,0.6)'], [1, 'rgba(255,190,120,0)']]);
  ctx.fillRect(1000, 400, 920, 680);
  ctx.fillStyle = rad(ctx, 150, 330, 0, 300, [[0, 'rgba(120,255,170,0.35)'], [1, 'rgba(120,255,170,0)']]);
  ctx.fillRect(0, 0, 600, 700);
  person(ctx, ERIC, 'side', 980, 660, 0.7, 0.3, true);
  // traits de vitesse
  for (let i = 0; i < 6; i++) line(ctx, 700 - i * 30, 360 + i * 40, 820 - i * 30, 360 + i * 40, 'rgba(255,255,255,0.35)', 4);
  mood(ctx, W, H, { warmX: 1700, warmY: 1000, warm: 0.6, vignette: 0.55 });
  grain(ctx, W, H, 0.04, 223);
}

export function paintEndConsultant(ctx: Ctx): void {
  ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#1b1f2a'], [1, '#2c3240']]);
  ctx.fillRect(0, 0, W, H);
  // slide projeté
  fillRR(ctx, 520, 90, 1240, 640, 6, '#f6f7f9', '#000', 4);
  fillRR(ctx, 520, 90, 1240, 90, 0, '#0b2a4a');
  text(ctx, 'EXIT STRATEGY PARTNERS', 1140, 150, { size: 44, color: '#fff', weight: 900, align: 'center', font: FONT_DISPLAY });
  text(ctx, 'Sortir du bâtiment : une démarche en 80 slides', 1140, 250, { size: 32, color: PAL.night, weight: 800, align: 'center' });
  // matrice 2x2
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 3;
  ctx.strokeRect(820, 300, 640, 360);
  line(ctx, 1140, 300, 1140, 660, '#333', 3);
  line(ctx, 820, 480, 1460, 480, '#333', 3);
  text(ctx, 'Sortir', 980, 400, { size: 26, color: '#3a8f5c', weight: 800, align: 'center' });
  text(ctx, 'Rester', 1300, 400, { size: 26, color: '#c0392b', weight: 800, align: 'center' });
  text(ctx, 'Re-comité', 980, 580, { size: 26, color: PAL.grey, weight: 800, align: 'center' });
  text(ctx, 'Facturer', 1300, 580, { size: 26, color: PAL.orange, weight: 900, align: 'center' });
  // pile de slides imprimés + facture géante
  for (let i = 0; i < 14; i++) fillRR(ctx, 120 + (i % 2) * 4, 900 - i * 14, 300, 14, 2, '#fff', '#aaa', 1);
  fillRR(ctx, 1500, 700, 340, 360, 4, '#ffffff', '#666', 2);
  text(ctx, 'FACTURE', 1670, 760, { size: 34, color: PAL.night, weight: 900, align: 'center' });
  text(ctx, 'Accompagnement à la sortie', 1670, 800, { size: 16, color: '#555', align: 'center' });
  text(ctx, '1 247 jours-homme', 1670, 880, { size: 22, color: '#333', weight: 800, align: 'center' });
  text(ctx, 'TOTAL : ∞ € HT', 1670, 980, { size: 30, color: PAL.red, weight: 900, align: 'center' });
  person(ctx, { ...ERIC, jacket: '#7c838f', pants: '#7c838f', tie: '#9b1c2c', collar: undefined, accessory: 'bag', lanyard: undefined }, 'front', 360, 1040, 0.75);
  mood(ctx, W, H, { warmX: 1140, warmY: 300, warm: 0.2, vignette: 0.5 });
  grain(ctx, W, H, 0.03, 224);
}

export function paintEndDirector(ctx: Ctx): void {
  ctx.fillStyle = lin(ctx, 0, 0, 0, 820, [[0, '#2b1a10'], [1, '#4a2e1c']]);
  ctx.fillRect(0, 0, W, 820);
  ctx.fillStyle = '#1b2a4a';
  ctx.fillRect(0, 820, W, 260);
  windowFrame(ctx, 1260, 80, 560, 560, 'dusk', 3, 61);
  // organigramme géant
  fillRR(ctx, 100, 80, 640, 520, 4, '#fbfbf8', '#000', 3);
  text(ctx, 'ORGANIGRAMME', 420, 130, { size: 30, color: PAL.night, weight: 900, align: 'center' });
  fillRR(ctx, 300, 170, 240, 60, 4, PAL.orange, '#000', 2);
  text(ctx, 'Dir. de la Sortie', 420, 208, { size: 20, color: '#fff', weight: 900, align: 'center' });
  for (let i = 0; i < 4; i++) {
    line(ctx, 420, 230, 170 + i * 165, 300, '#333', 2);
    fillRR(ctx, 120 + i * 165, 300, 110, 46, 3, '#2f6fb3', '#000', 1.5);
    text(ctx, ['Pré-sortie', 'Sortie', 'Post-sortie', 'Re-sortie'][i]!, 175 + i * 165, 330, { size: 14, color: '#fff', weight: 800, align: 'center' });
    for (let j = 0; j < 3; j++) fillRR(ctx, 130 + i * 165, 380 + j * 60, 90, 36, 3, '#cfd8e8', '#555', 1);
  }
  // logo stylisé : porte
  fillRR(ctx, 860, 120, 260, 360, 8, PAL.orange, '#000', 3);
  fillRR(ctx, 900, 160, 180, 300, 4, '#fff7ef');
  ellipse(ctx, 1050, 320, 10, 10, PAL.orange);
  // grand bureau + plaque
  desk(ctx, 520, 760, 880, 260, '#5a3a24', '#3e2414');
  person(ctx, ERIC, 'front', 960, 1000, 0.75);
  desk(ctx, 520, 820, 880, 220, '#5a3a24', '#3e2414');
  fillRR(ctx, 760, 790, 400, 56, 4, lin(ctx, 760, 0, 1160, 0, [[0, '#e9c46a'], [1, '#b8892a']]), '#6b4e00', 2);
  text(ctx, 'Directeur de la Sortie du Bâtiment', 960, 826, { size: 20, color: '#3a2a0a', weight: 900, align: 'center' });
  mood(ctx, W, H, { warmX: 1500, warmY: 300, warm: 0.4, vignette: 0.55 });
  grain(ctx, W, H, 0.03, 225);
}

export function paintEndRoots(ctx: Ctx): void {
  sky(ctx, 0, 0, W, 600, 'sunset');
  ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, 'rgba(255,240,215,0.85)'], [1, 'rgba(240,210,170,0.9)']]);
  ctx.fillRect(0, 0, W, H);
  windowFrame(ctx, 120, 80, 700, 480, 'sunset', 4, 71);
  lightRays(ctx, 100, 60, 800, 1000, -0.4, 0.22);
  for (let i = 0; i < 18; i++) stickyNote(ctx, 980 + (i % 6) * 140, 110 + Math.floor(i / 6) * 120, 110, 96, ['Recharge', 'Client', 'Lundi', 'MVP', 'Go', 'Fun'][i % 6]!, ['#ffe66d', '#ff9a52', '#7fd6ff', '#b7f08a'][i % 4]!, (i % 3 - 1) * 0.06);
  ctx.fillStyle = lin(ctx, 0, 780, 0, H, [[0, '#c9a47a'], [1, '#a77f55']]);
  ctx.fillRect(0, 780, W, 300);
  for (let i = 0; i < 3; i++) chargingStation(ctx, 1400 + i * 150, 600, 80, 190, '');
  crowd(ctx, 5, 200, 1250, 900, 310, 81);
  person(ctx, ERIC_HOODIE, 'front', 820, 1010, 0.85);
  // sticker sur le badge
  ellipse(ctx, 820, 822, 18, 18, PAL.orange, '#fff', 3);
  plant(ctx, 1850, 1000, 260, 82);
  mood(ctx, W, H, { warmX: 400, warmY: 200, warm: 0.7, vignette: 0.3 });
  grain(ctx, W, H, 0.03, 226);
}

export function paintEndLoop(ctx: Ctx): void {
  ctx.fillStyle = lin(ctx, 0, 0, 0, 770, [[0, '#c3c8d2'], [1, '#d7dae0']]);
  ctx.fillRect(0, 0, W, 770);
  ctx.fillStyle = '#6a7080';
  ctx.fillRect(0, 770, W, 310);
  clock(ctx, 960, 140, 60, 17, 29);
  door(ctx, 1500, 210, 240, 560, 'wood');
  // nouvel arrivant à la porte
  person(ctx, { ...LOOKS.bruno!, shirt: '#f6f7f9', jacket: '#3a5a8a', lanyard: PAL.orange, accessory: undefined }, 'front', 1620, 800, 0.82);
  // bureau couvert de demandes
  desk(ctx, 380, 640, 860, 240, '#e8e1d4', '#cbc1ae');
  for (let p = 0; p < 6; p++) for (let i = 0; i < 10 + (p % 3) * 4; i++) fillRR(ctx, 420 + p * 130 + (i % 2) * 3, 630 - i * 12, 110, 12, 2, '#fff', '#aaa', 1);
  for (let p = 0; p < 6; p++) text(ctx, 'B-42', 475 + p * 130, 660, { size: 12, color: PAL.red, weight: 900, align: 'center' });
  person(ctx, ERIC, 'front', 810, 760, 0.58);
  desk(ctx, 380, 700, 860, 200, '#e8e1d4', '#cbc1ae');
  monitor(ctx, 600, 520, 150, 100, (c, x, y, w, h) => {
    c.fillStyle = '#1c3d7a';
    c.fillRect(x, y, w, h);
  });
  stickyNote(ctx, 740, 520, 60, 56, 'Badge ?', '#ffe66d', 0.08);
  mood(ctx, W, H, { warmX: 1500, warmY: 300, warm: 0.3, vignette: 0.5 });
  grain(ctx, W, H, 0.03, 227);
}

export const ILLUSTRATION_PAINTERS: Record<string, (ctx: Ctx) => void> = {
  bg_title: paintTitle,
  intro_1: paintIntro1,
  intro_2: paintIntro2,
  intro_3: paintIntro3,
  intro_4: paintIntro4,
  end_freedom: paintEndFreedom,
  end_corporate: paintEndCorporate,
  end_rebel: paintEndRebel,
  end_consultant: paintEndConsultant,
  end_director: paintEndDirector,
  end_roots: paintEndRoots,
  end_loop: paintEndLoop,
};
