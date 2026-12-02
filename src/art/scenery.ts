/**
 * Éléments de décor réutilisables (mobilier, fenêtres, skyline, affiches…).
 * Tous partagent la même lumière et la même palette pour garantir la cohérence.
 */
import { type Ctx, PAL, ellipse, fillRR, FONT_HAND, FONT_SANS, groundShadow, lin, line, poly, rad, rng, rrect, shade, text } from './paint';

export type SkyMode = 'sunset' | 'dusk' | 'night' | 'day';

export function sky(ctx: Ctx, x: number, y: number, w: number, h: number, mode: SkyMode): void {
  const stops: Record<SkyMode, [number, string][]> = {
    sunset: [[0, '#2b3a6b'], [0.45, '#8a5a8c'], [0.75, '#f2785c'], [1, '#ffc27a']],
    dusk: [[0, '#101a3a'], [0.5, '#3a3f78'], [0.85, '#c4607a'], [1, '#f2a06a']],
    night: [[0, '#070d1f'], [0.7, '#14224a'], [1, '#2c3a6e']],
    day: [[0, '#7fb2e0'], [1, '#d8ecf7']],
  };
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, stops[mode]);
  ctx.fillRect(x, y, w, h);
  if (mode === 'sunset' || mode === 'dusk') {
    const sx = x + w * 0.72;
    const sy = y + h * 0.82;
    ctx.fillStyle = rad(ctx, sx, sy, 0, w * 0.5, [[0, 'rgba(255,220,150,0.9)'], [0.15, 'rgba(255,170,100,0.5)'], [1, 'rgba(255,140,90,0)']]);
    ctx.fillRect(x, y, w, h);
    ellipse(ctx, sx, sy, w * 0.05, w * 0.05, 'rgba(255,236,190,0.95)');
    // nuages effilés
    const r = rng(Math.round(w + h));
    ctx.save();
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 6; i++) {
      const cy = y + h * (0.2 + r() * 0.45);
      const cx = x + r() * w;
      ellipse(ctx, cx, cy, 80 + r() * 160, 6 + r() * 6, i % 2 ? '#ffd2a8' : '#c98aa0');
    }
    ctx.restore();
  }
  if (mode === 'night') {
    const r = rng(42);
    for (let i = 0; i < 60; i++) ellipse(ctx, x + r() * w, y + r() * h * 0.6, 1.2, 1.2, `rgba(255,255,255,${0.3 + r() * 0.6})`);
  }
}

/** Skyline façon quartier d'affaires : tours de verre, fenêtres allumées. */
export function skyline(ctx: Ctx, x: number, y: number, w: number, h: number, mode: SkyMode, seed = 3): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  sky(ctx, x, y, w, h, mode);
  const r = rng(seed);
  const lit = mode === 'night' ? 0.55 : mode === 'dusk' ? 0.4 : mode === 'sunset' ? 0.22 : 0.05;
  const layers = [
    { n: 9, minH: 0.25, maxH: 0.55, col: mode === 'night' ? '#1a2546' : '#5e5f86', alpha: 0.65, win: 0.6 },
    { n: 7, minH: 0.35, maxH: 0.8, col: mode === 'night' ? '#141d38' : '#3c4066', alpha: 0.9, win: 1 },
    { n: 4, minH: 0.5, maxH: 0.95, col: mode === 'night' ? '#0d142a' : '#2a2f52', alpha: 1, win: 1.2 },
  ];
  for (const L of layers) {
    for (let i = 0; i < L.n; i++) {
      const bw = w * (0.06 + r() * 0.1);
      const bx = x + r() * (w - bw * 0.5) - bw * 0.25;
      const bh = h * (L.minH + r() * (L.maxH - L.minH));
      const by = y + h - bh;
      ctx.globalAlpha = L.alpha;
      const g = lin(ctx, bx, by, bx + bw, by, [[0, shade(L.col, 0.06)], [0.5, L.col], [1, shade(L.col, -0.05)]]);
      if (r() < 0.3) {
        // tour à sommet biseauté
        poly(ctx, [bx, by + bh * 0.06, bx + bw, by, bx + bw, by + bh, bx, by + bh], g);
      } else {
        ctx.fillStyle = g;
        ctx.fillRect(bx, by, bw, bh);
      }
      // reflet du couchant sur la façade
      if (mode === 'sunset' || mode === 'dusk') {
        ctx.globalAlpha = 0.25 * L.alpha;
        ctx.fillStyle = lin(ctx, bx, by, bx + bw, by, [[0, 'rgba(255,170,110,0)'], [1, 'rgba(255,170,110,0.9)']]);
        ctx.fillRect(bx + bw * 0.55, by, bw * 0.45, bh);
      }
      ctx.globalAlpha = L.alpha;
      const cols = Math.max(2, Math.floor(bw / 14));
      const rows = Math.floor(bh / 16);
      for (let cx = 0; cx < cols; cx++) {
        for (let cy = 1; cy < rows; cy++) {
          if (r() < lit * L.win) {
            ctx.fillStyle = r() < 0.8 ? 'rgba(255,214,150,0.85)' : 'rgba(190,220,255,0.8)';
            ctx.fillRect(bx + 4 + cx * (bw - 8) / cols, by + cy * 16, Math.max(3, (bw - 8) / cols - 5), 7);
          }
        }
      }
    }
  }
  ctx.globalAlpha = 1;
  // brume basse
  ctx.fillStyle = lin(ctx, 0, y + h * 0.75, 0, y + h, [[0, 'rgba(255,190,140,0)'], [1, mode === 'night' ? 'rgba(40,50,90,0.6)' : 'rgba(255,190,140,0.45)']]);
  ctx.fillRect(x, y + h * 0.75, w, h * 0.25);
  ctx.restore();
}

export function windowFrame(ctx: Ctx, x: number, y: number, w: number, h: number, mode: SkyMode, cols = 3, seed = 5): void {
  skyline(ctx, x, y, w, h, mode, seed);
  // reflets
  ctx.save();
  ctx.globalAlpha = 0.18;
  poly(ctx, [x + w * 0.1, y, x + w * 0.25, y, x + w * 0.05, y + h, x - w * 0.1, y + h], '#ffffff');
  poly(ctx, [x + w * 0.6, y, x + w * 0.66, y, x + w * 0.46, y + h, x + w * 0.4, y + h], '#ffffff');
  ctx.restore();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#59606e';
  ctx.strokeRect(x, y, w, h);
  for (let i = 1; i < cols; i++) line(ctx, x + (w * i) / cols, y, x + (w * i) / cols, y + h, '#59606e', 8);
  line(ctx, x, y + h * 0.7, x + w, y + h * 0.7, '#59606e', 6);
  // rebord
  fillRR(ctx, x - 14, y + h, w + 28, 16, 3, lin(ctx, 0, y + h, 0, y + h + 16, [[0, '#e9ebef'], [1, '#aeb3bd']]));
}

export function wall(ctx: Ctx, x: number, y: number, w: number, h: number, color = PAL.wall): void {
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, shade(color, -0.12)], [0.3, color], [1, shade(color, -0.06)]]);
  ctx.fillRect(x, y, w, h);
}

export function baseboard(ctx: Ctx, x: number, y: number, w: number, color = '#9aa1ad'): void {
  ctx.fillStyle = lin(ctx, 0, y - 18, 0, y, [[0, shade(color, 0.08)], [1, shade(color, -0.1)]]);
  ctx.fillRect(x, y - 18, w, 18);
}

/** Sol en moquette avec légère perspective. */
export function carpet(ctx: Ctx, y: number, w: number, h: number, color = PAL.carpet, seed = 9, tiles = true): void {
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, shade(color, -0.08)], [1, shade(color, 0.05)]]);
  ctx.fillRect(0, y, w, h);
  if (tiles) {
    ctx.save();
    ctx.globalAlpha = 0.12;
    const vx = w / 2;
    for (let i = -14; i <= 14; i++) line(ctx, vx + i * 40, y, vx + i * 260, y + h, '#000', 2);
    let yy = y;
    let step = 18;
    while (yy < y + h) {
      line(ctx, 0, yy, w, yy, '#000', 1.5);
      yy += step;
      step *= 1.32;
    }
    ctx.restore();
  }
  const r = rng(seed);
  ctx.save();
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.04 + r() * 0.05})`;
    ctx.fillRect(r() * w, y + r() * h, 2, 2);
  }
  ctx.restore();
}

export function ceiling(ctx: Ctx, w: number, h: number, color = '#eceef1'): void {
  ctx.fillStyle = lin(ctx, 0, 0, 0, h, [[0, shade(color, -0.1)], [1, color]]);
  ctx.fillRect(0, 0, w, h);
  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let x = 0; x < w; x += 120) line(ctx, x, 0, x, h, '#9aa', 1);
  ctx.restore();
  for (let x = 140; x < w; x += 420) {
    fillRR(ctx, x, h * 0.35, 200, Math.max(10, h * 0.3), 4, lin(ctx, 0, 0, 0, h, [[0, '#ffffff'], [1, '#fff6e0']]));
    ctx.fillStyle = rad(ctx, x + 100, h, 0, 260, [[0, 'rgba(255,250,235,0.35)'], [1, 'rgba(255,250,235,0)']]);
    ctx.fillRect(x - 160, h, 520, 260);
  }
}

export type DoorStyle = 'wood' | 'glass' | 'metal' | 'doubleWood' | 'emergency' | 'doubleGlass';

export function door(ctx: Ctx, x: number, y: number, w: number, h: number, style: DoorStyle, label?: string, labelColor = PAL.ink): void {
  // chambranle
  fillRR(ctx, x - 10, y - 10, w + 20, h + 10, 4, '#b7bcc6', '#7b818e', 2);
  if (style === 'wood' || style === 'doubleWood') {
    const base = style === 'doubleWood' ? '#6b4428' : '#c49a6c';
    ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [[0, shade(base, -0.06)], [0.5, base], [1, shade(base, -0.1)]]);
    ctx.fillRect(x, y, w, h);
    const r = rng(x);
    ctx.save();
    ctx.globalAlpha = 0.15;
    for (let i = 0; i < 40; i++) line(ctx, x + r() * w, y, x + r() * w, y + h, shade(base, -0.3), 1);
    ctx.restore();
    if (style === 'doubleWood') {
      line(ctx, x + w / 2, y, x + w / 2, y + h, '#3a2412', 4);
      for (const px of [x + 18, x + w / 2 + 18]) {
        rrect(ctx, px, y + 30, w / 2 - 36, h * 0.38, 4);
        ctx.strokeStyle = 'rgba(30,15,5,0.5)';
        ctx.lineWidth = 3;
        ctx.stroke();
        rrect(ctx, px, y + h * 0.5, w / 2 - 36, h * 0.42, 4);
        ctx.stroke();
      }
      fillRR(ctx, x + w / 2 - 22, y + h * 0.48, 10, 60, 3, '#d9b45a');
      fillRR(ctx, x + w / 2 + 12, y + h * 0.48, 10, 60, 3, '#d9b45a');
    } else {
      fillRR(ctx, x + w - 34, y + h * 0.5, 22, 8, 3, '#c9ccd3', '#6c717c', 1.5);
    }
  } else if (style === 'glass' || style === 'doubleGlass') {
    ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, 'rgba(190,215,235,0.55)'], [1, 'rgba(120,150,180,0.55)']]);
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.globalAlpha = 0.35;
    poly(ctx, [x + w * 0.15, y, x + w * 0.3, y, x + w * 0.1, y + h, x - w * 0.05 + 10, y + h], '#fff');
    ctx.restore();
    ctx.strokeStyle = '#6f7684';
    ctx.lineWidth = 6;
    ctx.strokeRect(x, y, w, h);
    if (style === 'doubleGlass') line(ctx, x + w / 2, y, x + w / 2, y + h, '#6f7684', 6);
    // bande dépolie
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x, y + h * 0.42, w, 26);
    line(ctx, x + w / 2 - 30, y + h * 0.55, x + w / 2 - 30, y + h * 0.7, '#9aa2b0', 6);
    line(ctx, x + w / 2 + 30, y + h * 0.55, x + w / 2 + 30, y + h * 0.7, '#9aa2b0', 6);
  } else if (style === 'metal') {
    ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [[0, '#aab1bd'], [1, '#8a919e']]);
    ctx.fillRect(x, y, w, h);
    fillRR(ctx, x + w - 34, y + h * 0.5, 22, 8, 3, '#e1e4ea');
  } else if (style === 'emergency') {
    ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [[0, '#9fa7b3'], [1, '#7f8794']]);
    ctx.fillRect(x, y, w, h);
    // barre anti-panique
    fillRR(ctx, x + 10, y + h * 0.5, w - 20, 18, 6, lin(ctx, 0, y + h * 0.5, 0, y + h * 0.5 + 18, [[0, '#f0f2f5'], [1, '#a9aeb7']]), '#5d6470', 2);
    // panneau vert
    fillRR(ctx, x + 6, y - 70, w - 12, 46, 5, '#1f9d55', '#0f6b38', 2);
    text(ctx, 'SORTIE', x + w / 2, y - 39, { size: 22, color: '#fff', weight: 800, align: 'center' });
  }
  if (label) {
    fillRR(ctx, x + w / 2 - Math.min(w * 0.45, 120), y + 40, Math.min(w * 0.9, 240), 46, 4, 'rgba(255,255,255,0.92)', '#8a919e', 1.5);
    text(ctx, label, x + w / 2, y + 70, { size: 18, color: labelColor, weight: 700, align: 'center' });
  }
}

export function badgeReader(ctx: Ctx, x: number, y: number, led: 'red' | 'green' = 'red'): void {
  fillRR(ctx, x, y, 44, 76, 8, lin(ctx, x, y, x + 44, y + 76, [[0, '#3a404c'], [1, '#22262e']]), '#111', 2);
  fillRR(ctx, x + 8, y + 12, 28, 30, 4, '#4b5260');
  const c = led === 'red' ? '#ff3b30' : '#34c759';
  ellipse(ctx, x + 22, y + 58, 6, 6, c);
  ctx.fillStyle = rad(ctx, x + 22, y + 58, 0, 26, [[0, led === 'red' ? 'rgba(255,60,50,0.55)' : 'rgba(52,199,89,0.55)'], [1, 'rgba(0,0,0,0)']]);
  ctx.fillRect(x - 10, y + 30, 64, 60);
}

export function poster(ctx: Ctx, x: number, y: number, w: number, h: number, title: string, body: string, bg = '#ffffff', accent: string = PAL.orange): void {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 6;
  fillRR(ctx, x, y, w, h, 3, bg);
  ctx.restore();
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, w, h * 0.06);
  text(ctx, title, x + w / 2, y + h * 0.2, { size: Math.min(34, w / 7), color: PAL.night, weight: 900, align: 'center', maxWidth: w - 24, lineHeight: Math.min(36, w / 6.5) });
  text(ctx, body, x + w / 2, y + h * 0.78, { size: Math.min(15, w / 14), color: PAL.greyDark, weight: 500, align: 'center', maxWidth: w - 30 });
  // punaises
  for (const px of [x + 10, x + w - 10]) ellipse(ctx, px, y + 10, 5, 5, PAL.red);
}

export function plant(ctx: Ctx, x: number, yBase: number, h: number, seed = 1, potColor = '#e8e9ec'): void {
  groundShadow(ctx, x, yBase, h * 0.5, 18);
  const r = rng(seed);
  const potH = h * 0.22;
  const potW = h * 0.3;
  // feuilles
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (r() - 0.5) * 2.2;
    const len = h * (0.35 + r() * 0.5);
    const bx = x + (r() - 0.5) * potW * 0.4;
    const by = yBase - potH;
    const ex = bx + Math.cos(a) * len;
    const ey = by + Math.sin(a) * len;
    const col = ['#2f7a4a', '#3d9460', '#256b3f', '#4aa46b'][i % 4]!;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo((bx + ex) / 2 + 26 * Math.cos(a + 1.5), (by + ey) / 2 + 26 * Math.sin(a + 1.5), ex, ey);
    ctx.quadraticCurveTo((bx + ex) / 2 - 10 * Math.cos(a + 1.5), (by + ey) / 2 - 10 * Math.sin(a + 1.5), bx, by);
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = 'rgba(10,40,20,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  poly(ctx, [x - potW / 2, yBase - potH, x + potW / 2, yBase - potH, x + potW * 0.38, yBase, x - potW * 0.38, yBase], lin(ctx, x - potW / 2, 0, x + potW / 2, 0, [[0, potColor], [1, shade(potColor, -0.2)]]), 'rgba(0,0,0,0.35)', 2);
}

export function clock(ctx: Ctx, cx: number, cy: number, r: number, hh: number, mm: number): void {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 10;
  ellipse(ctx, cx, cy, r, r, '#2a2f3a');
  ctx.restore();
  ellipse(ctx, cx, cy, r * 0.88, r * 0.88, '#fbfbf8');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, cx + Math.sin(a) * r * 0.72, cy - Math.cos(a) * r * 0.72, cx + Math.sin(a) * r * 0.82, cy - Math.cos(a) * r * 0.82, '#222', i % 3 ? 2 : 4);
  }
  const am = (mm / 60) * Math.PI * 2;
  const ah = ((hh % 12) / 12 + mm / 720) * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(ah) * r * 0.45, cy - Math.cos(ah) * r * 0.45, '#111', 5);
  line(ctx, cx, cy, cx + Math.sin(am) * r * 0.7, cy - Math.cos(am) * r * 0.7, '#111', 3);
  ellipse(ctx, cx, cy, 4, 4, PAL.orange);
}

export function desk(ctx: Ctx, x: number, y: number, w: number, h: number, top = '#e9e3d8', front = '#cfc6b6'): void {
  groundShadow(ctx, x + w / 2, y + h + 4, w * 1.05, 26, 0.35);
  // plateau
  poly(ctx, [x - 10, y, x + w + 10, y, x + w, y + 24, x, y + 24], lin(ctx, 0, y, 0, y + 24, [[0, shade(top, 0.04)], [1, shade(top, -0.06)]]), 'rgba(0,0,0,0.3)', 2);
  // façade
  ctx.fillStyle = lin(ctx, 0, y + 24, 0, y + h, [[0, front], [1, shade(front, -0.12)]]);
  ctx.fillRect(x + 6, y + 24, w - 12, h - 24);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 6, y + 24, w - 12, h - 24);
}

export function drawerBlock(ctx: Ctx, x: number, y: number, w: number, h: number, n = 3, color = '#bfb5a3'): void {
  for (let i = 0; i < n; i++) {
    const dy = y + (i * h) / n;
    fillRR(ctx, x, dy + 3, w, h / n - 6, 4, lin(ctx, 0, dy, 0, dy + h / n, [[0, shade(color, 0.05)], [1, shade(color, -0.06)]]), 'rgba(0,0,0,0.3)', 1.5);
    fillRR(ctx, x + w / 2 - 22, dy + h / n / 2 - 4, 44, 8, 4, '#8d8576');
  }
}

export function monitor(ctx: Ctx, x: number, y: number, w: number, h: number, screen: (c: Ctx, sx: number, sy: number, sw: number, sh: number) => void): void {
  // pied
  poly(ctx, [x + w / 2 - 18, y + h, x + w / 2 + 18, y + h, x + w / 2 + 12, y + h + 36, x + w / 2 - 12, y + h + 36], '#3b414d');
  fillRR(ctx, x + w / 2 - 60, y + h + 30, 120, 12, 5, '#2f343e');
  fillRR(ctx, x, y, w, h, 8, '#1d2129', '#0b0d12', 2);
  ctx.save();
  rrect(ctx, x + 8, y + 8, w - 16, h - 16, 3);
  ctx.clip();
  screen(ctx, x + 8, y + 8, w - 16, h - 16);
  ctx.globalAlpha = 0.12;
  poly(ctx, [x, y, x + w * 0.4, y, x + w * 0.1, y + h, x - w * 0.2, y + h], '#fff');
  ctx.restore();
}

export function screenLock(c: Ctx, x: number, y: number, w: number, h: number): void {
  c.fillStyle = lin(c, x, y, x + w, y + h, [[0, '#1c3d7a'], [1, '#0d1f45']]);
  c.fillRect(x, y, w, h);
  text(c, '17:29', x + w / 2, y + h * 0.42, { size: w * 0.16, color: '#fff', weight: 300, align: 'center' });
  text(c, 'Compte non activé', x + w / 2, y + h * 0.62, { size: w * 0.07, color: '#cfe0ff', align: 'center' });
  fillRR(c, x + w * 0.08, y + h * 0.75, w * 0.84, h * 0.16, 4, 'rgba(255,255,255,0.15)');
  text(c, 'JIRA-2019 · en attente', x + w * 0.12, y + h * 0.86, { size: w * 0.055, color: '#fff' });
}

export function chair(ctx: Ctx, x: number, y: number, s = 1, color = '#2b3140'): void {
  groundShadow(ctx, x, y, 120 * s, 22 * s);
  // roulettes / pied
  line(ctx, x, y - 60 * s, x, y - 10 * s, '#222', 8 * s);
  for (const dx of [-50, -20, 20, 50]) line(ctx, x, y - 12 * s, x + dx * s, y - 2 * s, '#222', 6 * s);
  // assise
  fillRR(ctx, x - 62 * s, y - 92 * s, 124 * s, 34 * s, 12 * s, color, '#0d0f14', 2);
  // dossier
  fillRR(ctx, x - 55 * s, y - 230 * s, 110 * s, 140 * s, 24 * s, lin(ctx, x - 55 * s, 0, x + 55 * s, 0, [[0, shade(color, 0.08)], [1, shade(color, -0.08)]]), '#0d0f14', 2);
}

export function binders(ctx: Ctx, x: number, y: number, w: number, h: number, seed = 2, labels: string[] = []): void {
  const r = rng(seed);
  const cols = ['#c0392b', '#2f6fb3', '#e0a21b', '#3a8f5c', '#7b4ea3', '#e2e2e2', '#ff6a13', '#2c3e50'];
  let cx = x;
  let i = 0;
  while (cx < x + w - 20) {
    const bw = 26 + r() * 22;
    const bh = h * (0.82 + r() * 0.18);
    const col = cols[Math.floor(r() * cols.length)]!;
    const lean = cx + bw > x + w - 30 && r() < 0.5;
    ctx.save();
    if (lean) {
      ctx.translate(cx, y + h);
      ctx.rotate(0.18);
      ctx.translate(-cx, -(y + h));
    }
    fillRR(ctx, cx, y + h - bh, bw, bh, 3, lin(ctx, cx, 0, cx + bw, 0, [[0, shade(col, 0.08)], [1, shade(col, -0.12)]]), 'rgba(0,0,0,0.4)', 1.5);
    fillRR(ctx, cx + 5, y + h - bh + 16, bw - 10, 40, 2, '#f4f1ea');
    ellipse(ctx, cx + bw / 2, y + h - 22, 6, 6, 'rgba(0,0,0,0.35)');
    const lab = labels[i];
    if (lab) {
      ctx.save();
      ctx.translate(cx + bw / 2 + 4, y + h - bh + 60);
      ctx.rotate(Math.PI / 2);
      text(ctx, lab, 0, 0, { size: 13, color: '#222', weight: 700 });
      ctx.restore();
    }
    ctx.restore();
    cx += bw + 2;
    i++;
  }
}

export function shelf(ctx: Ctx, x: number, y: number, w: number, h: number, rows = 3, seed = 4, labels: string[] = []): void {
  fillRR(ctx, x, y, w, h, 4, lin(ctx, x, 0, x + w, 0, [[0, '#8b6a4b'], [1, '#6e5038']]), '#3b2a1b', 2);
  const rh = (h - 20) / rows;
  for (let i = 0; i < rows; i++) {
    const ry = y + 10 + i * rh;
    ctx.fillStyle = '#4a3726';
    ctx.fillRect(x + 10, ry, w - 20, rh - 6);
    binders(ctx, x + 14, ry + 6, w - 28, rh - 14, seed + i, i === 0 ? labels : []);
    ctx.fillStyle = '#a3825f';
    ctx.fillRect(x + 6, ry + rh - 8, w - 12, 10);
  }
}

export function glassWall(ctx: Ctx, x: number, y: number, w: number, h: number, panes = 4, tint = 'rgba(170,205,235,0.28)'): void {
  ctx.fillStyle = tint;
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < panes; i++) {
    const px = x + (w / panes) * i;
    poly(ctx, [px + 20, y, px + 50, y, px + 10, y + h, px - 20, y + h], '#ffffff');
  }
  ctx.restore();
  ctx.strokeStyle = '#7d8593';
  ctx.lineWidth = 6;
  ctx.strokeRect(x, y, w, h);
  for (let i = 1; i < panes; i++) line(ctx, x + (w / panes) * i, y, x + (w / panes) * i, y + h, '#7d8593', 4);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(x, y + h * 0.45, w, 18);
}

/** Silhouette floue de collègue (arrière-plans). */
export function silhouette(ctx: Ctx, x: number, yBase: number, h: number, color: string, seed = 1): void {
  const r = rng(seed);
  ctx.save();
  ctx.globalAlpha = 0.85;
  const head = h * 0.13;
  ellipse(ctx, x, yBase - h + head, head * 0.8, head, shade('#e0b090', -0.1 * r()));
  ellipse(ctx, x, yBase - h + head * 0.4, head * 0.85, head * 0.55, r() < 0.5 ? '#3a2a1f' : '#6b5236');
  fillRR(ctx, x - h * 0.17, yBase - h + head * 2, h * 0.34, h * 0.5, h * 0.08, color);
  ctx.restore();
}

export function serverRack(ctx: Ctx, x: number, y: number, w: number, h: number, seed = 1): void {
  fillRR(ctx, x, y, w, h, 4, lin(ctx, x, 0, x + w, 0, [[0, '#262b35'], [1, '#161a21']]), '#0a0c10', 2);
  const r = rng(seed);
  for (let yy = y + 14; yy < y + h - 20; yy += 26) {
    fillRR(ctx, x + 8, yy, w - 16, 20, 2, '#323844');
    for (let k = 0; k < 6; k++) {
      const on = r();
      ellipse(ctx, x + 18 + k * 12, yy + 10, 3, 3, on < 0.5 ? '#3bd16f' : on < 0.7 ? '#ffb020' : on < 0.8 ? '#ff4d4d' : '#2a6aff');
    }
    for (let k = 0; k < 8; k++) ctx.fillRect(x + w - 70 + k * 7, yy + 5, 3, 10);
  }
}

export function printer(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  groundShadow(ctx, x + w / 2, y + h + 2, w * 1.1, 22);
  fillRR(ctx, x, y + h * 0.25, w, h * 0.75, 8, lin(ctx, x, 0, x + w, 0, [[0, '#eef0f3'], [1, '#c8ccd3']]), '#5d6470', 2);
  fillRR(ctx, x + 8, y, w - 16, h * 0.3, 6, lin(ctx, 0, y, 0, y + h * 0.3, [[0, '#f7f8fa'], [1, '#d5d9df']]), '#5d6470', 2);
  fillRR(ctx, x + w * 0.55, y + h * 0.05, w * 0.35, h * 0.14, 3, '#1f3a5f');
  text(ctx, 'Badgez', x + w * 0.725, y + h * 0.15, { size: 12, color: '#bfe1ff', align: 'center' });
  for (let i = 0; i < 3; i++) fillRR(ctx, x + 12, y + h * (0.42 + i * 0.18), w - 24, h * 0.14, 3, '#dfe2e7', '#8c929c', 1.5);
  fillRR(ctx, x + 20, y + h * 0.3, w * 0.4, 10, 2, '#fff', '#aaa', 1);
}

export function coffeeMachine(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  groundShadow(ctx, x + w / 2, y + h + 2, w * 1.1, 22);
  fillRR(ctx, x, y, w, h, 10, lin(ctx, x, 0, x + w, 0, [[0, '#3a3f4a'], [1, '#1f232b']]), '#0b0d11', 2);
  fillRR(ctx, x + 14, y + 20, w - 28, h * 0.25, 6, '#0f1f2e');
  text(ctx, 'DÉCAFÉINÉ', x + w / 2, y + 20 + h * 0.15, { size: 14, color: '#7cf0ff', align: 'center', weight: 700 });
  for (let i = 0; i < 6; i++) fillRR(ctx, x + 16 + (i % 2) * (w / 2 - 14), y + h * 0.35 + Math.floor(i / 2) * 34, w / 2 - 30, 26, 4, '#cfd4dc');
  fillRR(ctx, x + w / 2 - 34, y + h * 0.68, 68, h * 0.24, 6, '#0b0d11');
  fillRR(ctx, x + w / 2 - 14, y + h * 0.8, 28, 30, 3, '#f2f2ef');
}

export function kiosk(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  groundShadow(ctx, x + w / 2, y + h, w * 1.2, 20);
  fillRR(ctx, x + w * 0.3, y + h * 0.45, w * 0.4, h * 0.55, 4, '#2c313c');
  fillRR(ctx, x, y, w, h * 0.5, 10, lin(ctx, x, y, x + w, y, [[0, '#f0f1f4'], [1, '#c5cad3']]), '#4c5260', 2);
  fillRR(ctx, x + 10, y + 34, w - 20, h * 0.34, 4, lin(ctx, 0, y, 0, y + h * 0.4, [[0, '#2363c9'], [1, '#123a80']]));
  text(ctx, 'MyIT', x + w / 2, y + 26, { size: 18, color: PAL.night, weight: 900, align: 'center' });
  text(ctx, 'Identifiez-vous', x + w / 2, y + 34 + h * 0.18, { size: 12, color: '#fff', align: 'center' });
}

export function waterFountain(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  groundShadow(ctx, x + w / 2, y + h, w * 1.2, 16);
  fillRR(ctx, x, y + h * 0.35, w, h * 0.65, 8, lin(ctx, x, 0, x + w, 0, [[0, '#f2f3f5'], [1, '#c2c7cf']]), '#666', 2);
  fillRR(ctx, x + 8, y, w - 16, h * 0.4, 14, 'rgba(120,180,230,0.65)', '#4a7fae', 2);
  fillRR(ctx, x + w / 2 - 8, y + h * 0.5, 16, 14, 3, '#5a6270');
}

export function elevatorDoors(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  fillRR(ctx, x - 12, y - 12, w + 24, h + 12, 4, '#9aa1ad', '#6a717d', 2);
  ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [[0, '#c9ced6'], [0.5, '#eef0f3'], [1, '#b3b9c3']]);
  ctx.fillRect(x, y, w, h);
  line(ctx, x + w / 2, y, x + w / 2, y + h, '#7a818d', 3);
  fillRR(ctx, x + w / 2 - 30, y - 50, 60, 28, 4, '#111');
  text(ctx, '3', x + w / 2, y - 29, { size: 18, color: '#ff9a52', align: 'center', weight: 800 });
}

export function paperboard(ctx: Ctx, x: number, y: number, w: number, h: number, title: string, lines: string[]): void {
  line(ctx, x + 10, y + h * 0.3, x - 20, y + h, '#555', 6);
  line(ctx, x + w - 10, y + h * 0.3, x + w + 20, y + h, '#555', 6);
  line(ctx, x + w / 2, y + h * 0.3, x + w / 2, y + h + 10, '#555', 6);
  fillRR(ctx, x, y, w, h * 0.72, 3, '#fbfbf8', '#999', 2);
  text(ctx, title, x + w / 2, y + 34, { size: 17, color: PAL.night, weight: 800, align: 'center', font: FONT_HAND, maxWidth: w - 16 });
  // courbe
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 90);
  ctx.bezierCurveTo(x + w * 0.3, y + h * 0.55, x + w * 0.6, y + h * 0.6, x + w - 14, y + 100);
  ctx.strokeStyle = PAL.orange;
  ctx.lineWidth = 4;
  ctx.stroke();
  let ly = y + h * 0.5;
  for (const l of lines) {
    text(ctx, l, x + 14, ly, { size: 12, color: '#334', font: FONT_HAND });
    ly += 16;
  }
}

export function chargingStation(ctx: Ctx, x: number, y: number, w: number, h: number, label = 'En attente de validation'): void {
  groundShadow(ctx, x + w / 2, y + h, w * 1.3, 18);
  fillRR(ctx, x, y, w, h, w * 0.2, lin(ctx, x, 0, x + w, 0, [[0, '#ffffff'], [1, '#cfd4dc']]), '#59606c', 2);
  fillRR(ctx, x + w * 0.15, y + h * 0.12, w * 0.7, h * 0.22, 6, '#14243f');
  ellipse(ctx, x + w / 2, y + h * 0.23, w * 0.08, w * 0.08, '#ffb020');
  fillRR(ctx, x + w * 0.1, y + h * 0.42, w * 0.8, 6, 3, PAL.orange);
  // câble
  ctx.beginPath();
  ctx.moveTo(x + w * 0.85, y + h * 0.55);
  ctx.bezierCurveTo(x + w * 1.3, y + h * 0.6, x + w * 1.2, y + h * 0.9, x + w * 0.7, y + h * 0.75);
  ctx.strokeStyle = '#1b1e25';
  ctx.lineWidth = Math.max(2, w * 0.06);
  ctx.stroke();
  if (label && w > 60) {
    fillRR(ctx, x - w * 0.1, y + h * 0.58, w * 1.2, 30, 4, '#fff7d6', '#c9a227', 1.5);
    text(ctx, label, x + w / 2, y + h * 0.58 + 20, { size: 11, color: '#6b4e00', align: 'center', weight: 700, maxWidth: w * 1.15 });
  }
}

export function stickyNote(ctx: Ctx, x: number, y: number, w: number, h: number, str: string, color = '#ffe66d', rot = -0.05): void {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.shadowColor = 'transparent';
  text(ctx, str, -w / 2 + 6, -h / 2 + 18, { size: Math.max(10, w / 7), color: '#2a2a2a', font: FONT_HAND, maxWidth: w - 10, weight: 500 });
  ctx.restore();
}

export function lamp(ctx: Ctx, x: number, y: number, h: number): void {
  line(ctx, x, y, x, y + h, '#333', 3);
  poly(ctx, [x - 40, y + h, x + 40, y + h, x + 26, y + h + 26, x - 26, y + h + 26], '#2b2f37');
  ctx.fillStyle = rad(ctx, x, y + h + 40, 0, 220, [[0, 'rgba(255,230,180,0.35)'], [1, 'rgba(255,230,180,0)']]);
  ctx.fillRect(x - 220, y + h, 440, 300);
}

export function cardboardBox(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  groundShadow(ctx, x + w / 2, y + h, w * 1.2, 22);
  poly(ctx, [x, y + h * 0.25, x + w, y + h * 0.25, x + w, y + h, x, y + h], lin(ctx, x, 0, x + w, 0, [[0, '#c99a5f'], [1, '#a77b45']]), '#6d4c25', 2);
  // rabats
  poly(ctx, [x, y + h * 0.25, x - 20, y, x + w * 0.45, y + h * 0.05, x + w * 0.5, y + h * 0.25], '#d7ab72', '#6d4c25', 2);
  poly(ctx, [x + w, y + h * 0.25, x + w + 18, y + h * 0.02, x + w * 0.55, y + h * 0.05, x + w * 0.5, y + h * 0.25], '#c3925a', '#6d4c25', 2);
  // contenu qui dépasse : sweat blanc, mug
  ellipse(ctx, x + w * 0.35, y + h * 0.22, w * 0.25, h * 0.1, '#f4f4f2', '#bbb', 1.5);
  fillRR(ctx, x + w * 0.62, y + h * 0.05, w * 0.16, h * 0.22, 4, PAL.orange, '#8a3a08', 1.5);
  text(ctx, 'SOUVENIRS', x + w / 2, y + h * 0.7, { size: Math.max(12, w / 11), color: '#5a3d1c', align: 'center', weight: 900, font: FONT_HAND });
  // ruban adhésif
  ctx.fillStyle = 'rgba(230,200,140,0.7)';
  ctx.fillRect(x + w * 0.45, y + h * 0.25, w * 0.1, h * 0.75);
}

export function frame(ctx: Ctx, x: number, y: number, w: number, h: number, draw: (c: Ctx) => void): void {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 10;
  fillRR(ctx, x, y, w, h, 2, '#3a2a1a');
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 8, y + 8, w - 16, h - 16);
  ctx.clip();
  draw(ctx);
  ctx.restore();
}

export const sans = FONT_SANS;
