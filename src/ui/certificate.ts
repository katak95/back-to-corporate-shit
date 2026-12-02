import type { EndingDef, GameState } from '../types';
import { CERTIFICATE, GAME_SUBTITLE, GAME_TITLE } from '../content/screens';
import { FONT_DISPLAY, FONT_HAND, PAL, ellipse, fillRR, lin, line, makeCanvas, text } from '../art/paint';
import { paintAsset } from '../art/registry';

/** Certificat personnalisé (1600×1130, PNG téléchargeable). */
export async function drawCertificate(e: EndingDef, s: GameState): Promise<HTMLCanvasElement> {
  const W = 1600;
  const H = 1130;
  const { canvas, ctx } = makeCanvas(W, H);
  ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#fbf6ea'], [1, '#efe4cc']]);
  ctx.fillRect(0, 0, W, H);
  // bordure guillochée
  ctx.strokeStyle = PAL.navy;
  ctx.lineWidth = 14;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  ctx.strokeStyle = PAL.orange;
  ctx.lineWidth = 4;
  ctx.strokeRect(58, 58, W - 116, H - 116);
  for (let i = 0; i < 80; i++) {
    const x = 70 + (i * (W - 140)) / 80;
    ellipse(ctx, x, 70, 4, 4, 'rgba(34,52,92,0.25)');
    ellipse(ctx, x, H - 70, 4, 4, 'rgba(34,52,92,0.25)');
  }
  text(ctx, `${GAME_TITLE} — ${GAME_SUBTITLE}`, W / 2, 130, { size: 22, color: PAL.greyDark, weight: 800, align: 'center' });
  text(ctx, CERTIFICATE.heading, W / 2, 220, { size: 72, color: PAL.night, weight: 900, align: 'center', font: FONT_DISPLAY });
  text(ctx, CERTIFICATE.subheading, W / 2, 280, { size: 40, color: PAL.orange, weight: 800, align: 'center', italic: true });
  text(ctx, CERTIFICATE.body, W / 2, 370, { size: 28, color: PAL.greyDark, weight: 500, align: 'center' });
  text(ctx, CERTIFICATE.name, W / 2, 470, { size: 96, color: PAL.night, weight: 700, align: 'center', font: FONT_HAND });
  line(ctx, W / 2 - 300, 492, W / 2 + 300, 492, PAL.navy, 3);
  text(ctx, `a obtenu la fin « ${e.title} »`, W / 2, 560, { size: 32, color: PAL.night, weight: 800, align: 'center' });
  text(ctx, e.certificate, W / 2, 620, { size: 26, color: PAL.greyDark, weight: 500, align: 'center', maxWidth: 1100, lineHeight: 36, italic: true });
  // statistiques
  const mins = Math.round(s.playTimeMs / 60000);
  const m = ((s.clock % 1440) + 1440) % 1440;
  const stats: [string, string][] = [
    ['Heure de sortie', `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`],
    ['Réunions', String(s.stats.meetings)],
    ['Validations', String(s.stats.validations)],
    ['Documents examinés', String(s.stats.documentsExamined)],
    ['Temps de jeu', `${mins} min`],
  ];
  stats.forEach(([k, v], i) => {
    const x = 260 + i * 270;
    fillRR(ctx, x - 110, 760, 220, 96, 10, 'rgba(34,52,92,0.06)', 'rgba(34,52,92,0.25)', 2);
    text(ctx, v, x, 812, { size: 36, color: PAL.night, weight: 900, align: 'center' });
    text(ctx, k, x, 842, { size: 16, color: PAL.greyDark, weight: 600, align: 'center' });
  });
  // portrait
  const portrait = paintAsset('portrait_eric_satisfied');
  ctx.save();
  ctx.beginPath();
  ctx.arc(230, 400, 120, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#dfe6f1';
  ctx.fillRect(110, 280, 240, 240);
  ctx.drawImage(portrait, 110, 280, 240, 240);
  ctx.restore();
  ellipse(ctx, 230, 400, 120, 120, undefined, PAL.navy, 6);
  // tampon
  ctx.save();
  ctx.translate(1340, 420);
  ctx.rotate(-0.25);
  ctx.globalAlpha = 0.85;
  ellipse(ctx, 0, 0, 130, 130, undefined, PAL.red, 8);
  ellipse(ctx, 0, 0, 108, 108, undefined, PAL.red, 3);
  text(ctx, 'VALIDÉ', 0, 14, { size: 52, color: PAL.red, weight: 900, align: 'center', font: FONT_DISPLAY });
  text(ctx, 'PAR LE CODIR', 0, 56, { size: 18, color: PAL.red, weight: 800, align: 'center' });
  ctx.restore();
  // signature
  const date = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  text(ctx, `Fait à La Défense, le ${date}`, 200, 960, { size: 22, color: PAL.greyDark, weight: 600 });
  text(ctx, CERTIFICATE.signatory, W - 200, 960, { size: 20, color: PAL.greyDark, weight: 600, align: 'right' });
  ctx.beginPath();
  ctx.moveTo(W - 520, 1020);
  ctx.bezierCurveTo(W - 480, 980, W - 450, 1040, W - 410, 1000);
  ctx.bezierCurveTo(W - 380, 970, W - 340, 1030, W - 300, 995);
  ctx.bezierCurveTo(W - 270, 975, W - 240, 1010, W - 200, 990);
  ctx.strokeStyle = '#1b2a6b';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, CERTIFICATE.footer, W / 2, 1060, { size: 16, color: PAL.grey, weight: 500, align: 'center', italic: true });
  return canvas;
}
