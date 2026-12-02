/**
 * Icônes d'inventaire procédurales, 160×160, fond transparent.
 * Style commun : objet légèrement incliné, contour sombre, ombre douce.
 */
import { type Ctx, PAL, FONT_HAND, ellipse, fillRR, groundShadow, lin, line, poly, rad, text } from './paint';

const OUT = '#1a1f2b';

function tilt(ctx: Ctx, a: number, draw: () => void): void {
  ctx.save();
  ctx.translate(80, 80);
  ctx.rotate(a);
  ctx.translate(-80, -80);
  draw();
  ctx.restore();
}

function paper(ctx: Ctx, x: number, y: number, w: number, h: number, color = '#fbfbf8'): void {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  fillRR(ctx, x, y, w, h, 3, color);
  ctx.restore();
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, w, h);
}

function lines(ctx: Ctx, x: number, y: number, w: number, n: number, gap = 10, color = '#b9bec8'): void {
  for (let i = 0; i < n; i++) line(ctx, x, y + i * gap, x + w * (i % 3 === 2 ? 0.6 : 1), y + i * gap, color, 3);
}

function badge(ctx: Ctx, body: string, led: string, label: string, labelColor: string): void {
  // cordon
  ctx.beginPath();
  ctx.moveTo(52, 6);
  ctx.quadraticCurveTo(60, 40, 76, 48);
  ctx.moveTo(108, 6);
  ctx.quadraticCurveTo(100, 40, 84, 48);
  ctx.strokeStyle = PAL.orange;
  ctx.lineWidth = 7;
  ctx.stroke();
  fillRR(ctx, 70, 42, 20, 14, 3, '#9aa1ad', OUT, 2);
  fillRR(ctx, 34, 52, 92, 100, 8, body, OUT, 3);
  fillRR(ctx, 46, 64, 36, 42, 3, '#c9d6e6', OUT, 1.5);
  ellipse(ctx, 64, 80, 9, 10, '#e9b995');
  poly(ctx, [50, 106, 54, 94, 74, 94, 78, 106], '#1b2745');
  for (let i = 0; i < 3; i++) line(ctx, 88, 70 + i * 10, 116, 70 + i * 10, '#8a94a6', 3);
  text(ctx, label, 80, 132, { size: 13, color: labelColor, weight: 900, align: 'center' });
  ellipse(ctx, 112, 140, 6, 6, led, OUT, 1.5);
}

export const ITEM_PAINTERS: Record<string, (ctx: Ctx) => void> = {
  item_badge_off: (c) => badge(c, '#ffffff', '#ff3b30', 'INACTIF', PAL.red),
  item_badge_temp: (c) => badge(c, '#ffd23f', '#34c759', 'VISITEUR', '#5a4300'),
  item_livret: (c) =>
    tilt(c, -0.12, () => {
      paper(c, 30, 22, 100, 120, '#ffffff');
      fillRR(c, 30, 22, 100, 34, 0, PAL.orange);
      text(c, 'Bienvenue !', 80, 46, { size: 16, color: '#fff', weight: 900, align: 'center' });
      text(c, 'chez nous', 80, 76, { size: 13, color: PAL.night, weight: 800, align: 'center' });
      lines(c, 42, 96, 76, 4);
    }),
  item_postit: (c) =>
    tilt(c, 0.1, () => {
      paper(c, 30, 30, 100, 100, '#ffe66d');
      text(c, '42__', 80, 92, { size: 34, color: '#2a2a2a', weight: 700, align: 'center', font: FONT_HAND });
    }),
  item_mug: (c) => {
    groundShadow(c, 76, 146, 100, 14, 0.35);
    ellipse(c, 118, 84, 18, 24, 'rgba(0,0,0,0)', '#d9dde3', 9);
    fillRR(c, 36, 34, 80, 110, 10, lin(c, 36, 0, 116, 0, [[0, '#ffffff'], [1, '#cfd4dc']]), OUT, 3);
    ellipse(c, 76, 36, 40, 9, '#5a3a22', OUT, 3);
    text(c, "J'♥", 76, 84, { size: 22, color: PAL.orange, weight: 900, align: 'center' });
    text(c, 'les réunions', 76, 108, { size: 11, color: PAL.night, weight: 800, align: 'center' });
  },
  item_pencil: (c) =>
    tilt(c, -0.75, () => {
      fillRR(c, 20, 68, 100, 24, 3, '#ffd23f', OUT, 3);
      for (let i = 0; i < 2; i++) line(c, 24, 76 + i * 8, 116, 76 + i * 8, '#c9a227', 2);
      poly(c, [120, 68, 148, 80, 120, 92], '#f0d0a0', OUT, 3);
      poly(c, [140, 76, 148, 80, 140, 84], '#333');
      fillRR(c, 6, 68, 18, 24, 3, '#ff8fb1', OUT, 3);
      fillRR(c, 18, 66, 8, 28, 1, '#c9ced6', OUT, 2);
    }),
  item_sticker: (c) => {
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.3)';
    c.shadowBlur = 8;
    ellipse(c, 80, 80, 62, 62, '#ffffff');
    c.restore();
    ellipse(c, 80, 80, 54, 54, rad(c, 70, 70, 4, 60, [[0, '#ff9a52'], [1, PAL.orange]]), OUT, 3);
    poly(c, [86, 40, 62, 86, 80, 86, 72, 120, 100, 72, 82, 72], '#ffffff', OUT, 2);
    text(c, 'smart charging', 80, 124, { size: 10, color: '#ffffff', weight: 900, align: 'center' });
    poly(c, [126, 46, 140, 40, 134, 56], '#e1e4ea', OUT, 2);
  },
  item_form_blank: (c) =>
    tilt(c, 0.06, () => {
      paper(c, 32, 18, 96, 128);
      text(c, 'B-42-bis', 80, 40, { size: 14, color: PAL.night, weight: 900, align: 'center' });
      for (let i = 0; i < 5; i++) fillRR(c, 42, 54 + i * 16, 76, 10, 2, '#eef1f5', '#b9bec8', 1);
    }),
  item_ticket_paper: (c) =>
    tilt(c, 0.06, () => {
      paper(c, 32, 18, 96, 128);
      text(c, 'B-42-bis', 80, 40, { size: 14, color: PAL.night, weight: 900, align: 'center' });
      for (let i = 0; i < 5; i++) {
        fillRR(c, 42, 54 + i * 16, 76, 10, 2, '#eef1f5', '#b9bec8', 1);
        line(c, 46, 60 + i * 16, 60 + ((i * 23) % 50), 58 + i * 16, '#555', 2);
      }
    }),
  item_it_ticket: (c) =>
    tilt(c, -0.08, () => {
      paper(c, 24, 40, 112, 80, '#ffffff');
      for (let x = 24; x < 136; x += 8) ellipse(c, x + 4, 40, 3, 3, '#e1e4ea');
      text(c, 'INC0042017', 80, 72, { size: 16, color: PAL.night, weight: 900, align: 'center' });
      text(c, 'Statut : pris en charge', 80, 94, { size: 10, color: '#2f6fb3', weight: 700, align: 'center' });
      for (let i = 0; i < 18; i++) c.fillRect(34 + i * 5, 102, i % 3 ? 2 : 3, 12);
    }),
  item_b42: (c) =>
    tilt(c, -0.05, () => {
      paper(c, 30, 14, 100, 134);
      fillRR(c, 30, 14, 100, 26, 0, PAL.navy);
      text(c, 'B-42', 80, 33, { size: 16, color: '#fff', weight: 900, align: 'center' });
      text(c, 'Demande de sortie', 80, 56, { size: 10, color: PAL.night, weight: 800, align: 'center' });
      for (let i = 0; i < 4; i++) fillRR(c, 40, 66 + i * 18, 80, 12, 2, '#eef1f5', '#b9bec8', 1);
    }),
  item_b42_filled: (c) =>
    tilt(c, -0.05, () => {
      paper(c, 30, 14, 100, 134);
      fillRR(c, 30, 14, 100, 26, 0, PAL.navy);
      text(c, 'B-42', 80, 33, { size: 16, color: '#fff', weight: 900, align: 'center' });
      text(c, 'Demande de sortie', 80, 56, { size: 10, color: PAL.night, weight: 800, align: 'center' });
      const words = ['Rentrer', "Jusqu'à demain", 'Aucun', 'É. M.'];
      for (let i = 0; i < 4; i++) {
        fillRR(c, 40, 66 + i * 18, 80, 12, 2, '#eef1f5', '#b9bec8', 1);
        text(c, words[i]!, 44, 76 + i * 18, { size: 10, color: '#444', font: FONT_HAND, weight: 700 });
      }
    }),
  item_b42_stamped: (c) => {
    ITEM_PAINTERS.item_b42_filled!(c);
    tilt(c, -0.3, () => {
      c.globalAlpha = 0.85;
      fillRR(c, 34, 92, 92, 36, 4, 'rgba(0,0,0,0)', PAL.red, 4);
      text(c, 'VALIDÉ', 80, 120, { size: 24, color: PAL.red, weight: 900, align: 'center' });
      c.globalAlpha = 1;
    });
  },
  item_stamp: (c) => {
    groundShadow(c, 80, 146, 110, 14, 0.35);
    fillRR(c, 32, 108, 96, 34, 4, lin(c, 0, 108, 0, 142, [[0, '#7a5233'], [1, '#4a3020']]), OUT, 3);
    fillRR(c, 36, 136, 88, 10, 2, PAL.red, OUT, 2);
    fillRR(c, 66, 56, 28, 54, 4, '#8a5a36', OUT, 3);
    ellipse(c, 80, 46, 26, 22, lin(c, 54, 0, 106, 0, [[0, '#b98a5b'], [1, '#7a5233']]), OUT, 3);
  },
  item_orgchart_old: (c) =>
    tilt(c, 0.1, () => {
      paper(c, 20, 30, 120, 100, '#f4f1ea');
      line(c, 80, 30, 80, 130, '#d9d4c8', 2);
      line(c, 20, 80, 140, 80, '#d9d4c8', 2);
      fillRR(c, 62, 40, 36, 16, 2, PAL.navy);
      for (let i = 0; i < 3; i++) {
        line(c, 80, 56, 40 + i * 40, 70, '#333', 2);
        fillRR(c, 26 + i * 40, 70, 30, 14, 2, '#2f6fb3');
      }
      text(c, '2021', 112, 122, { size: 14, color: '#888', weight: 800 });
    }),
  item_orgchart_fixed: (c) => {
    ITEM_PAINTERS.item_orgchart_old!(c);
    tilt(c, 0.1, () => {
      line(c, 30, 98, 130, 98, '#333', 2);
      c.beginPath();
      c.moveTo(42, 86);
      c.quadraticCurveTo(80, 120, 116, 86);
      c.strokeStyle = '#444';
      c.lineWidth = 3;
      c.stroke();
      poly(c, [116, 86, 106, 88, 112, 96], '#444');
      line(c, 64, 64, 96, 52, '#444', 3);
      text(c, 'DIO ↓', 46, 116, { size: 12, color: '#333', font: FONT_HAND, weight: 800 });
    });
  },
  item_reorg_note: (c) =>
    tilt(c, -0.1, () => {
      paper(c, 34, 22, 92, 120);
      paper(c, 28, 16, 92, 120);
      fillRR(c, 40, 14, 8, 22, 1, '#9aa1ad', OUT, 1.5);
      text(c, 'NE PAS', 74, 52, { size: 15, color: PAL.red, weight: 900, align: 'center' });
      text(c, 'DIFFUSER', 74, 70, { size: 15, color: PAL.red, weight: 900, align: 'center' });
      lines(c, 38, 88, 72, 4);
    }),
  item_excel_chart: (c) =>
    tilt(c, -0.04, () => {
      paper(c, 20, 26, 120, 108);
      line(c, 34, 120, 128, 120, '#555', 2);
      line(c, 34, 40, 34, 120, '#555', 2);
      c.beginPath();
      c.moveTo(38, 110);
      c.lineTo(64, 96);
      c.lineTo(90, 84);
      c.lineTo(122, 52);
      c.strokeStyle = '#2f6fb3';
      c.lineWidth = 5;
      c.stroke();
    }),
  item_chart_enriched: (c) =>
    tilt(c, -0.04, () => {
      paper(c, 20, 26, 120, 108);
      line(c, 34, 120, 128, 120, '#555', 2);
      line(c, 34, 40, 34, 120, '#555', 2);
      line(c, 128, 40, 128, 120, '#555', 2);
      const series: [string, number[]][] = [['#2f6fb3', [110, 96, 84, 52]], [PAL.orange, [70, 90, 60, 100]], ['#3a8f5c', [100, 50, 104, 66]], ['#7b4ea3', [60, 64, 110, 44]]];
      for (const [col, ys] of series) {
        c.beginPath();
        ys.forEach((y, i) => (i ? c.lineTo(38 + i * 28, y) : c.moveTo(38, y)));
        c.strokeStyle = col;
        c.lineWidth = 3.5;
        c.stroke();
      }
      text(c, 'synergie !', 86, 40, { size: 11, color: PAL.red, font: FONT_HAND, weight: 800 });
      poly(c, [60, 50, 76, 44, 70, 56], PAL.red);
      text(c, 'ROI ×3', 40, 52, { size: 10, color: '#333', font: FONT_HAND, weight: 800 });
    }),
  item_ppt: (c) =>
    tilt(c, 0.08, () => {
      paper(c, 34, 28, 96, 116, '#ffffff');
      paper(c, 28, 22, 96, 116, '#ffffff');
      fillRR(c, 28, 22, 96, 30, 0, '#c0392b');
      text(c, 'Template', 76, 42, { size: 13, color: '#fff', weight: 900, align: 'center' });
      text(c, '47 slides', 76, 76, { size: 12, color: '#555', weight: 700, align: 'center' });
      for (let i = 0; i < 6; i++) ellipse(c, 34, 62 + i * 12, 3, 3, '#333');
    }),
  item_ppt_full: (c) =>
    tilt(c, 0.08, () => {
      for (let i = 4; i >= 0; i--) paper(c, 28 + i * 3, 18 + i * 3, 100, 120, '#ffffff');
      fillRR(c, 28, 18, 100, 30, 0, '#c0392b');
      text(c, 'Stratégie de sortie', 78, 38, { size: 10, color: '#fff', weight: 900, align: 'center' });
      line(c, 40, 120, 116, 120, '#555', 2);
      for (const [col, ys] of [['#2f6fb3', [110, 90, 70]], [PAL.orange, [80, 100, 62]]] as const) {
        c.beginPath();
        ys.forEach((y, i) => (i ? c.lineTo(44 + i * 34, y) : c.moveTo(44, y)));
        c.strokeStyle = col;
        c.lineWidth = 3.5;
        c.stroke();
      }
    }),
  item_hr_cert: (c) =>
    tilt(c, -0.06, () => {
      fillRR(c, 18, 26, 124, 104, 4, lin(c, 18, 0, 142, 0, [[0, '#b98a5b'], [1, '#7a5233']]), OUT, 3);
      fillRR(c, 28, 36, 104, 84, 2, '#fff9ec');
      text(c, 'CERTIFICAT', 80, 58, { size: 13, color: PAL.night, weight: 900, align: 'center' });
      text(c, 'Désapprentissage', 80, 76, { size: 10, color: '#555', align: 'center', italic: true });
      ellipse(c, 108, 102, 14, 14, rad(c, 104, 98, 2, 14, [[0, '#ffe08a'], [1, '#c9a227']]), '#7a5a14', 2);
      poly(c, [100, 112, 96, 128, 104, 122, 108, 128], PAL.red);
    }),
  item_signature: (c) =>
    tilt(c, 0.14, () => {
      paper(c, 24, 46, 112, 70, '#fbfbf8');
      c.beginPath();
      c.moveTo(36, 96);
      c.bezierCurveTo(50, 60, 60, 110, 70, 80);
      c.bezierCurveTo(80, 56, 86, 104, 98, 84);
      c.bezierCurveTo(108, 70, 116, 90, 126, 76);
      c.strokeStyle = '#1b2a6b';
      c.lineWidth = 3;
      c.stroke();
      line(c, 34, 104, 128, 104, '#b9bec8', 2);
    }),
  item_remote: (c) =>
    tilt(c, -0.6, () => {
      groundShadow(c, 80, 112, 120, 16, 0.3);
      fillRR(c, 24, 66, 112, 30, 14, lin(c, 0, 66, 0, 96, [[0, '#4a505c'], [1, '#14171d']]), OUT, 3);
      ellipse(c, 56, 81, 7, 7, '#9aa1ad');
      ellipse(c, 78, 81, 7, 7, '#9aa1ad');
      ellipse(c, 124, 81, 4, 4, '#ff3b30');
      c.fillStyle = rad(c, 140, 81, 0, 20, [[0, 'rgba(255,60,50,0.7)'], [1, 'rgba(255,60,50,0)']]);
      c.fillRect(120, 61, 40, 40);
    }),
  item_exit_auth: (c) =>
    tilt(c, -0.06, () => {
      paper(c, 26, 14, 108, 134, '#fffdf4');
      text(c, 'AUTORISATION', 76, 40, { size: 11, color: PAL.night, weight: 900, align: 'center' });
      text(c, 'DE SORTIE', 76, 56, { size: 11, color: PAL.night, weight: 900, align: 'center' });
      lines(c, 38, 72, 84, 3);
      const stamps: [number, number, string, number][] = [[52, 116, '#c0392b', -0.3], [90, 104, '#2f6fb3', 0.2], [104, 128, '#3a8f5c', -0.1]];
      for (const [x, y, col, a] of stamps) {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.globalAlpha = 0.8;
        ellipse(c, 0, 0, 16, 16, 'rgba(0,0,0,0)', col, 3);
        text(c, 'OK', 0, 5, { size: 11, color: col, weight: 900, align: 'center' });
        c.restore();
      }
      poly(c, [118, 10, 130, 10, 130, 44, 124, 38, 118, 44], PAL.orange, OUT, 1.5);
    }),
};
