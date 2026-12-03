/**
 * Décors procéduraux (placeholders illustrés) des 7 pièces + calques séparés.
 * Chaque élément est dessiné AUX COORDONNÉES DES HOTSPOTS définies dans
 * src/content/rooms/*.ts : remplacer un décor par l'asset définitif ne
 * nécessite aucun changement de code tant que la composition est respectée.
 */
import {
  type Ctx, PAL, FONT_DISPLAY, FONT_HAND, ellipse, fillRR, grain, groundShadow, lightRays, lin, line, mood, poly, rad, rng, rrect, text,
} from './paint';
import {
  badgeReader, baseboard, binders, cardboardBox, carpet, ceiling, chair, chargingStation, clock, coffeeMachine, desk, door, drawerBlock,
  elevatorDoors, frame, glassWall, kiosk, monitor, paperboard, plant, poster, printer, screenLock, serverRack, shelf, silhouette, skyline,
  stickyNote, wall, waterFountain, windowFrame,
} from './scenery';

const W = 1920;
const H = 1080;

/** Indication de sortie au sol (flèche peinte + étiquette). */
function floorExit(ctx: Ctx, x: number, y: number, label: string): void {
  ctx.save();
  ctx.globalAlpha = 0.85;
  poly(ctx, [x, y, x + 46, y - 30, x + 46, y - 12, x + 110, y - 12, x + 110, y + 12, x + 46, y + 12, x + 46, y + 30], 'rgba(255,255,255,0.75)', 'rgba(0,0,0,0.25)', 2);
  ctx.restore();
  text(ctx, label, x + 60, y + 58, { size: 22, color: 'rgba(255,255,255,0.85)', weight: 800, align: 'center' });
  // ouverture sombre sur le bord gauche
  ctx.fillStyle = lin(ctx, 0, 0, 60, 0, [[0, 'rgba(10,14,25,0.55)'], [1, 'rgba(10,14,25,0)']]);
  ctx.fillRect(0, y - 260, 60, 360);
}

function deskPhone(ctx: Ctx, x: number, y: number): void {
  groundShadow(ctx, x + 55, y + 64, 120, 14);
  poly(ctx, [x + 6, y + 22, x + 104, y + 22, x + 110, y + 62, x, y + 62], lin(ctx, 0, y, 0, y + 62, [[0, '#3a3f4a'], [1, '#22262e']]), '#0b0d11', 2);
  fillRR(ctx, x + 8, y + 2, 94, 24, 11, '#2c313b', '#0b0d11', 2);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) fillRR(ctx, x + 22 + c * 18, y + 32 + r * 9, 13, 6, 2, '#c9ced6');
  fillRR(ctx, x + 84, y + 30, 18, 10, 2, '#7fd0ff');
}

function raspberry(ctx: Ctx, x: number, y: number): void {
  fillRR(ctx, x, y, 46, 32, 3, '#1f7a3a', '#0d3a1b', 2);
  fillRR(ctx, x + 6, y + 6, 14, 12, 2, '#c9ced6');
  fillRR(ctx, x + 26, y + 6, 14, 8, 2, '#222');
  ellipse(ctx, x + 38, y + 24, 3, 3, '#ff4d4d');
  ctx.fillStyle = 'rgba(255,215,0,0.8)';
  for (let i = 0; i < 10; i++) ctx.fillRect(x + 4 + i * 4, y + 26, 2, 4);
}

// ===================================================================== BUREAU
export function paintBureau(ctx: Ctx): void {
  wall(ctx, 0, 0, W, 770, '#d7dae0');
  // bande de plafond
  ctx.fillStyle = lin(ctx, 0, 0, 0, 70, [[0, '#b9bec8'], [1, 'rgba(185,190,200,0)']]);
  ctx.fillRect(0, 0, W, 70);
  carpet(ctx, 770, W, 310, '#6a7080', 11);
  baseboard(ctx, 0, 772, W);
  windowFrame(ctx, 1260, 110, 500, 450, 'sunset', 3, 8);
  lightRays(ctx, 1150, 120, 600, 900, 0.45, 0.1);
  door(ctx, 70, 210, 230, 560, 'wood');
  badgeReader(ctx, 322, 424, 'red');
  poster(ctx, 420, 240, 230, 300, 'INNOVER DANS LE RESPECT DES PROCESSUS', "Toute innovation doit faire l'objet d'une demande préalable (formulaire I-12).", '#ffffff', PAL.orange);
  clock(ctx, 895, 165, 55, 17, 29);
  // fauteuil derrière le bureau
  chair(ctx, 1210, 640, 0.95, '#2b3140');
  // écran + Raspberry Pi caché derrière
  raspberry(ctx, 967, 566);
  monitor(ctx, 780, 386, 172, 140, screenLock);
  // bureau
  desk(ctx, 600, 600, 660, 230, '#e8e1d4', '#cbc1ae');
  drawerBlock(ctx, 1080, 646, 150, 172, 2, '#bcb19e');
  // clavier, souris
  fillRR(ctx, 790, 582, 150, 16, 4, '#2a2e37', '#111', 1.5);
  ellipse(ctx, 965, 590, 12, 7, '#2a2e37');
  deskPhone(ctx, 1110, 548);
  // caisson + mini-borne
  fillRR(ctx, 1278, 708, 104, 122, 6, lin(ctx, 1278, 0, 1382, 0, [[0, '#cfc6b6'], [1, '#a9a091']]), 'rgba(0,0,0,0.3)', 2);
  groundShadow(ctx, 1330, 832, 130, 18);
  chargingStation(ctx, 1306, 604, 48, 104, '');
  plant(ctx, 1845, 900, 430, 3);
  cardboardBox(ctx, 380, 770, 200, 158);
  mood(ctx, W, H, { warmX: 1500, warmY: 300, warm: 0.6, vignette: 0.42 });
  grain(ctx, W, H, 0.03, 101);
}

// ==================================================================== COULOIR
export function paintCouloir(ctx: Ctx): void {
  ceiling(ctx, W, 150);
  wall(ctx, 0, 150, W, 610, '#e1e3e7');
  // soubassement
  ctx.fillStyle = 'rgba(120,130,150,0.12)';
  ctx.fillRect(0, 600, W, 160);
  carpet(ctx, 760, W, 320, '#646b7b', 21);
  baseboard(ctx, 0, 762, W);
  door(ctx, 40, 240, 150, 520, 'wood', 'Bureau 3.14');
  door(ctx, 260, 250, 160, 510, 'metal', 'DSI — Support');
  text(ctx, 'Horaires : 9 h – 17 h 30', 340, 360, { size: 13, color: '#2a2f3a', align: 'center', weight: 600 });
  // plan d'évacuation
  fillRR(ctx, 455, 320, 110, 150, 4, '#ffffff', '#1f9d55', 5);
  fillRR(ctx, 455, 320, 110, 22, 0, '#1f9d55');
  text(ctx, 'ÉVACUATION', 510, 336, { size: 12, color: '#fff', weight: 900, align: 'center' });
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 2;
  ctx.strokeRect(468, 356, 84, 70);
  line(ctx, 468, 392, 552, 392, '#555', 2);
  poly(ctx, [536, 384, 552, 392, 536, 400], '#1f9d55');
  text(ctx, 'B', 548, 380, { size: 12, color: '#1f9d55', weight: 900 });
  ellipse(ctx, 480, 410, 4, 4, PAL.red);
  text(ctx, 'alarme B HS', 512, 452, { size: 11, color: '#c0392b', font: FONT_HAND, align: 'center', weight: 700 });
  // open space visible à travers la double porte vitrée
  ctx.save();
  ctx.beginPath();
  ctx.rect(600, 230, 260, 530);
  ctx.clip();
  ctx.fillStyle = lin(ctx, 0, 230, 0, 760, [[0, '#f2efe8'], [1, '#bfb9ae']]);
  ctx.fillRect(600, 230, 260, 530);
  for (let i = 0; i < 4; i++) silhouette(ctx, 630 + i * 62, 640, 150, ['#2f6fb3', '#7b4ea3', '#3a8f5c', '#c0392b'][i]!, i + 3);
  for (let i = 0; i < 3; i++) fillRR(ctx, 610 + i * 90, 600, 80, 60, 4, '#e8e1d4');
  ctx.restore();
  door(ctx, 600, 230, 260, 530, 'doubleGlass', 'Open space');
  text(ctx, 'Pôle Simplification & Transformation', 730, 330, { size: 13, color: PAL.night, weight: 700, align: 'center' });
  badgeReader(ctx, 866, 470, 'red');
  plant(ctx, 905, 760, 240, 12);
  // ascenseurs
  elevatorDoors(ctx, 962, 312, 92, 448);
  elevatorDoors(ctx, 1068, 312, 92, 448);
  fillRR(ctx, 1056, 520, 10, 40, 3, '#5a6270');
  ellipse(ctx, 1061, 532, 4, 4, '#ffb020');
  fillRR(ctx, 985, 250, 160, 30, 3, '#fff', '#999', 1);
  text(ctx, 'Accès sur badge', 1065, 271, { size: 14, color: PAL.ink, weight: 700, align: 'center' });
  poster(ctx, 1190, 250, 140, 180, 'MOVE FAST AND REQUEST APPROVAL', 'Charte agile v7', '#0f1b33', PAL.orange);
  text(ctx, 'MOVE FAST AND REQUEST APPROVAL', 1260, 290, { size: 18, color: '#ffffff', weight: 900, align: 'center', maxWidth: 120, lineHeight: 22 });
  waterFountain(ctx, 1222, 540, 66, 200);
  door(ctx, 1350, 250, 150, 510, 'wood', 'Ressources Humaines');
  text(ctx, 'Ici, on vous accompagne.', 1425, 360, { size: 12, color: '#7a3a4a', align: 'center', italic: true });
  door(ctx, 1560, 220, 200, 540, 'doubleWood');
  fillRR(ctx, 1590, 170, 140, 40, 4, lin(ctx, 1590, 0, 1730, 0, [[0, '#e9c46a'], [1, '#b8892a']]), '#7a5a14', 2);
  text(ctx, 'Salle du Conseil', 1660, 196, { size: 15, color: '#3a2a0a', weight: 800, align: 'center' });
  door(ctx, 1790, 240, 125, 520, 'emergency');
  text(ctx, 'ISSUE B', 1852, 340, { size: 16, color: '#ffffff', weight: 900, align: 'center' });
  // lumière en enfilade
  ctx.fillStyle = rad(ctx, 1850, 500, 0, 500, [[0, 'rgba(120,255,170,0.10)'], [1, 'rgba(120,255,170,0)']]);
  ctx.fillRect(1350, 0, 570, H);
  mood(ctx, W, H, { warmX: 960, warmY: 200, warm: 0.3, vignette: 0.45 });
  grain(ctx, W, H, 0.03, 102);
}

// ======================================================================== DSI
function ticketScreen(c: Ctx, x: number, y: number, w: number, h: number, seed: number): void {
  c.fillStyle = '#0c1424';
  c.fillRect(x, y, w, h);
  const r = rng(seed);
  text(c, seed % 2 ? 'TICKETS OUVERTS' : 'SLA', x + 10, y + 20, { size: 13, color: '#7cf0ff', weight: 800 });
  for (let i = 0; i < 6; i++) {
    const st = r();
    c.fillStyle = st < 0.6 ? '#ff4d4d' : st < 0.85 ? '#ffb020' : '#3bd16f';
    c.fillRect(x + 10, y + 32 + i * 13, 8, 8);
    c.fillStyle = 'rgba(200,220,255,0.6)';
    c.fillRect(x + 24, y + 33 + i * 13, w * (0.3 + r() * 0.5), 6);
  }
}

export function paintDsi(ctx: Ctx): void {
  wall(ctx, 0, 0, W, 820, '#c9ced8');
  // néons
  for (let x = 200; x < W; x += 520) {
    fillRR(ctx, x, 30, 260, 14, 4, '#f4fbff');
    ctx.fillStyle = rad(ctx, x + 130, 44, 0, 420, [[0, 'rgba(200,235,255,0.25)'], [1, 'rgba(200,235,255,0)']]);
    ctx.fillRect(x - 300, 40, 860, 600);
  }
  // sol technique
  ctx.fillStyle = lin(ctx, 0, 820, 0, H, [[0, '#7e8796'], [1, '#9aa3b1']]);
  ctx.fillRect(0, 820, W, 260);
  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let x = -400; x < W + 400; x += 120) line(ctx, W / 2 + (x - W / 2) * 0.6, 820, x, H, '#2d3440', 2);
  for (const y of [850, 900, 970, 1060]) line(ctx, 0, y, W, y, '#2d3440', 2);
  ctx.restore();
  baseboard(ctx, 0, 822, W, '#6f7787');
  // salle serveurs derrière vitre
  ctx.fillStyle = '#0d1220';
  ctx.fillRect(30, 120, 330, 580);
  for (let i = 0; i < 3; i++) serverRack(ctx, 44 + i * 104, 150, 96, 540, i + 2);
  ctx.fillStyle = rad(ctx, 195, 400, 0, 300, [[0, 'rgba(60,140,255,0.18)'], [1, 'rgba(60,140,255,0)']]);
  ctx.fillRect(30, 120, 330, 580);
  glassWall(ctx, 30, 120, 330, 580, 2, 'rgba(150,200,240,0.18)');
  text(ctx, 'SALLE IT — ACCÈS RESTREINT', 195, 112, { size: 15, color: PAL.night, weight: 800, align: 'center' });
  kiosk(ctx, 400, 470, 130, 330);
  // mur d'écrans de supervision
  fillRR(ctx, 630, 130, 580, 210, 6, '#2a2f3a', '#111', 2);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) monitor(ctx, 642 + i * 188, 140 + j * 0, 180, 92, (c, sx, sy, sw, sh) => ticketScreen(c, sx, sy, sw, sh, i * 2 + j + 1));
  for (let i = 0; i < 3; i++) {
    fillRR(ctx, 642 + i * 188, 238, 180, 92, 6, '#1d2129', '#0b0d12', 2);
    ticketScreen(ctx, 650 + i * 188, 246, 164, 76, i + 9);
  }
  text(ctx, 'JIRA-2019 · Machine à café · Ouvert depuis 1 847 jours', 920, 365, { size: 14, color: '#c0392b', weight: 800, align: 'center' });
  // vieux matériel
  groundShadow(ctx, 1330, 792, 160, 20);
  fillRR(ctx, 1272, 690, 116, 100, 6, '#d8d2c0', '#555', 2); // CRT
  fillRR(ctx, 1286, 702, 88, 64, 8, '#3a4a3a');
  fillRR(ctx, 1280, 640, 100, 50, 4, '#bdb6a3', '#555', 2); // fax
  text(ctx, 'FAX', 1330, 672, { size: 14, color: '#333', weight: 900, align: 'center' });
  for (let i = 0; i < 5; i++) ellipse(ctx, 1290 + i * 20, 632 - (i % 2) * 6, 10, 6, ['#ddd', '#333', '#888'][i % 3]!, '#222', 1);
  stickyNote(ctx, 1300, 604, 70, 34, 'À décom.', '#ffe66d', 0.1);
  // affiche cyber
  poster(ctx, 1420, 200, 160, 230, 'CYBER-VIGILANCE', 'Ne notez JAMAIS vos codes !', '#ffffff', '#2f6fb3');
  fillRR(ctx, 1436, 300, 128, 62, 4, '#fff2f0', '#d6453d', 2);
  text(ctx, 'Mauvais exemple :', 1500, 320, { size: 11, color: '#d6453d', weight: 700, align: 'center' });
  text(ctx, 'Armoire : 1984', 1500, 348, { size: 18, color: '#222', weight: 900, align: 'center', font: FONT_HAND });
  // armoire de secours
  groundShadow(ctx, 1500, 792, 190, 22);
  fillRR(ctx, 1420, 460, 160, 330, 6, lin(ctx, 1420, 0, 1580, 0, [[0, '#d6453d'], [1, '#9e2a24']]), '#4a0f0c', 3);
  line(ctx, 1500, 466, 1500, 784, '#4a0f0c', 3);
  fillRR(ctx, 1436, 480, 128, 40, 3, '#fff', '#4a0f0c', 1.5);
  text(ctx, 'ARMOIRE DE SECOURS', 1500, 498, { size: 11, color: '#9e2a24', weight: 900, align: 'center' });
  text(ctx, 'procédures dégradées', 1500, 513, { size: 10, color: '#333', align: 'center' });
  ellipse(ctx, 1500, 620, 20, 24, 'rgba(0,0,0,0)', '#c9ced6', 6);
  fillRR(ctx, 1480, 620, 40, 40, 5, lin(ctx, 1480, 0, 1520, 0, [[0, '#e9c46a'], [1, '#b8892a']]), '#6b4e00', 2);
  for (let i = 0; i < 4; i++) fillRR(ctx, 1484 + i * 9, 640, 7, 12, 1, '#222');
  // étagère de classeurs
  shelf(ctx, 1630, 160, 260, 400, 3, 7, ['PRA', 'COPIL', '2014', 'Simplif.']);
  // poste de formation
  desk(ctx, 1640, 690, 240, 110, '#d9dde3', '#aeb5c0');
  monitor(ctx, 1690, 596, 150, 90, (c, x, y, w, h) => {
    c.fillStyle = '#123a80';
    c.fillRect(x, y, w, h);
    text(c, 'E-learning', x + w / 2, y + 26, { size: 14, color: '#fff', weight: 800, align: 'center' });
    text(c, 'Cyber-vigilance', x + w / 2, y + 46, { size: 11, color: '#cfe0ff', align: 'center' });
    fillRR(c, x + 14, y + 56, w - 28, 10, 4, 'rgba(255,255,255,0.2)');
    fillRR(c, x + 14, y + 56, (w - 28) * 0.1, 10, 4, PAL.orange);
  });
  floorExit(ctx, 20, 940, 'Couloir');
  mood(ctx, W, H, { warm: 0, vignette: 0.5, tint: 'rgba(200,225,255,0.9)' });
  grain(ctx, W, H, 0.03, 103);
}

/** Comptoir du support (calque devant Gérard), 720×260. */
export function paintDsiCounter(ctx: Ctx): void {
  const w = 720;
  const h = 260;
  groundShadow(ctx, w / 2, h - 8, w, 26, 0.4);
  poly(ctx, [0, 30, w, 30, w - 10, 58, 10, 58], lin(ctx, 0, 30, 0, 58, [[0, '#f3f4f6'], [1, '#c9ced6']]), '#4c5260', 2);
  fillRR(ctx, 16, 58, w - 32, h - 70, 4, lin(ctx, 0, 58, 0, h, [[0, '#2f6fb3'], [1, '#1d4a7c']]), '#0f2a4a', 2);
  fillRR(ctx, w / 2 - 190, 96, 380, 64, 6, '#ffffff');
  text(ctx, 'DSI — Support de proximité', w / 2, 136, { size: 26, color: '#1d4a7c', weight: 900, align: 'center' });
  text(ctx, 'Votre satisfaction est notre KPI', w / 2, 200, { size: 16, color: 'rgba(255,255,255,0.8)', align: 'center', italic: true });
  // sonnette + stylo à chaînette
  ellipse(ctx, 120, 26, 24, 10, '#c9ced6', '#555', 2);
  ellipse(ctx, 120, 18, 16, 12, lin(ctx, 104, 0, 136, 0, [[0, '#f2f2f2'], [1, '#9aa1ad']]), '#555', 2);
  line(ctx, 560, 30, 590, 14, '#888', 2);
  fillRR(ctx, 584, 4, 60, 10, 4, '#2f6fb3', '#111', 1.5);
  // pile de tickets
  for (let i = 0; i < 4; i++) fillRR(ctx, 420 + i * 2, 20 - i * 5, 90, 12, 2, '#fff', '#999', 1);
}

// ================================================================== OPEN SPACE
export function paintOpenspace(ctx: Ctx): void {
  ceiling(ctx, W, 120);
  wall(ctx, 0, 120, W, 680, '#e6e2da');
  carpet(ctx, 800, W, 280, '#5f6677', 31);
  baseboard(ctx, 0, 802, W);
  // salle de réunion vitrée « Agilité »
  ctx.fillStyle = lin(ctx, 0, 140, 0, 740, [[0, '#e7ecf2'], [1, '#c3cad4']]);
  ctx.fillRect(250, 140, 300, 600);
  monitor(ctx, 300, 200, 200, 110, (c, x, y, w, h) => {
    c.fillStyle = '#f4f6f9';
    c.fillRect(x, y, w, h);
    text(c, 'Préparation de la réunion', x + w / 2, y + 34, { size: 13, color: PAL.night, weight: 800, align: 'center' });
    text(c, 'de préparation — v2', x + w / 2, y + 52, { size: 13, color: PAL.night, weight: 800, align: 'center' });
    fillRR(c, x + 16, y + 66, w - 32, 6, 3, PAL.orange);
  });
  fillRR(ctx, 270, 520, 260, 30, 6, '#d8cfbf', '#8a7f6c', 2);
  for (let i = 0; i < 4; i++) silhouette(ctx, 290 + i * 66, 600, 180, ['#4a5263', '#7b4ea3', '#2f6fb3', '#3a8f5c'][i]!, i + 20);
  ctx.save();
  ctx.filter = 'blur(1.5px)';
  glassWall(ctx, 250, 140, 300, 600, 3, 'rgba(180,210,235,0.35)');
  ctx.restore();
  fillRR(ctx, 330, 152, 140, 30, 4, '#ffffff', '#7d8593', 1.5);
  text(ctx, 'Salle « Agilité »', 400, 173, { size: 14, color: PAL.night, weight: 800, align: 'center' });
  fillRR(ctx, 270, 330, 120, 22, 3, '#ff6a13');
  text(ctx, 'OCCUPÉE — 4 h', 330, 347, { size: 12, color: '#fff', weight: 900, align: 'center' });
  // imprimante
  printer(ctx, 40, 600, 180, 215);
  // empreinte de l'organigramme (le vrai est un calque séparé)
  fillRR(ctx, 594, 204, 272, 252, 2, 'rgba(255,255,255,0.55)');
  ctx.strokeStyle = 'rgba(0,0,0,0.06)';
  ctx.lineWidth = 2;
  ctx.strokeRect(594, 204, 272, 252);
  for (const [px, py] of [[600, 210], [860, 210], [600, 450], [860, 450]] as const) ellipse(ctx, px, py, 3, 3, 'rgba(0,0,0,0.25)');
  // calendrier des réunions
  fillRR(ctx, 890, 220, 140, 180, 3, '#ffffff', '#8a94a6', 2);
  fillRR(ctx, 890, 220, 140, 28, 0, PAL.navy);
  text(ctx, 'RÉUNIONS', 960, 240, { size: 14, color: '#fff', weight: 900, align: 'center' });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
    const cx = 898 + c * 26;
    const cy = 256 + r * 26;
    fillRR(ctx, cx, cy, 22, 22, 2, (r + c) % 3 ? '#e8edf5' : '#c6d6f0');
    line(ctx, cx + 3, cy + 8, cx + 19, cy + 8, '#7a8aa8', 2);
    line(ctx, cx + 3, cy + 14, cx + 15, cy + 14, '#7a8aa8', 2);
  }
  fillRR(ctx, 950, 360, 74, 30, 3, PAL.red);
  text(ctx, 'CODIR 18h30', 987, 380, { size: 11, color: '#fff', weight: 900, align: 'center' });
  // écran Grafana
  monitor(ctx, 1060, 220, 160, 120, (c, x, y, w, h) => {
    c.fillStyle = '#111217';
    c.fillRect(x, y, w, h);
    text(c, 'Réunions évitées', x + 8, y + 18, { size: 11, color: '#c7d0d9', weight: 700 });
    text(c, '0', x + w / 2, y + 66, { size: 40, color: '#73bf69', weight: 900, align: 'center' });
    c.beginPath();
    c.moveTo(x + 8, y + h - 14);
    c.lineTo(x + w - 8, y + h - 14);
    c.strokeStyle = '#f2cc0c';
    c.lineWidth = 2;
    c.stroke();
  });
  // rangées de bureaux en fond
  for (let i = 0; i < 4; i++) {
    const x = 900 + i * 110;
    silhouette(ctx, x + 40, 660, 150, ['#3a8f5c', '#c0392b', '#2c3e50', '#e0a21b'][i]!, 40 + i);
  }
  desk(ctx, 600, 650, 380, 150, '#ebe5da', '#c8beac');
  for (let i = 0; i < 6; i++) {
    fillRR(ctx, 616 + i * 22, 620, 18, 26, 3, ['#ffffff', '#ff6a13', '#2f6fb3', '#ffffff', '#3a8f5c', '#ffffff'][i]!, '#555', 1.5);
  }
  binders(ctx, 740, 590, 70, 60, 3);
  monitor(ctx, 822, 562, 106, 70, (c, x, y, w, h) => {
    c.fillStyle = '#4a154b';
    c.fillRect(x, y, w * 0.25, h);
    c.fillStyle = '#ffffff';
    c.fillRect(x + w * 0.25, y, w * 0.75, h);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#d0d4db';
      c.fillRect(x + w * 0.3, y + 8 + i * 12, w * 0.6, 6);
    }
  });
  desk(ctx, 1000, 670, 260, 130, '#ebe5da', '#c8beac');
  monitor(ctx, 1030, 590, 90, 60, (c, x, y, w, h) => {
    c.fillStyle = '#e9f0fb';
    c.fillRect(x, y, w, h);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ['#2f6fb3', '#ff6a13', '#3a8f5c', '#7b4ea3'][i]!;
      c.fillRect(x + 4, y + 4 + i * 11, w * (0.3 + i * 0.15), 8);
    }
  });
  // bureau vitré de Philippe
  ctx.fillStyle = lin(ctx, 0, 140, 0, 660, [[0, '#efeae0'], [1, '#d4ccbd']]);
  ctx.fillRect(1290, 140, 440, 520);
  windowFrame(ctx, 1560, 170, 150, 200, 'sunset', 2, 14);
  fillRR(ctx, 1320, 190, 200, 120, 3, '#ffffff', '#999', 2);
  text(ctx, 'SIMPLIFIER,', 1420, 236, { size: 22, color: PAL.night, weight: 900, align: 'center' });
  text(ctx, "C'EST COMPLEXE", 1420, 266, { size: 22, color: PAL.orange, weight: 900, align: 'center' });
  desk(ctx, 1470, 520, 230, 120, '#4a3423', '#3a2a1b');
  // trophée
  fillRR(ctx, 1640, 470, 30, 12, 2, '#3a2a1b');
  poly(ctx, [1636, 470, 1674, 470, 1666, 438, 1644, 438], lin(ctx, 1636, 0, 1674, 0, [[0, '#f5d76e'], [1, '#b8892a']]), '#6b4e00', 1.5);
  ellipse(ctx, 1655, 430, 16, 12, lin(ctx, 1640, 0, 1670, 0, [[0, '#f5d76e'], [1, '#b8892a']]), '#6b4e00', 1.5);
  glassWall(ctx, 1290, 140, 440, 520, 3, 'rgba(180,210,235,0.18)');
  fillRR(ctx, 1306, 400, 200, 34, 3, 'rgba(255,255,255,0.9)', '#7d8593', 1);
  text(ctx, 'Philippe — Directeur de la Simplification', 1406, 422, { size: 10, color: PAL.night, weight: 800, align: 'center' });
  // machine à café
  coffeeMachine(ctx, 1745, 560, 140, 258);
  stickyNote(ctx, 1770, 520, 90, 36, 'JIRA-2019', '#ffe66d', -0.08);
  plant(ctx, 1910, 800, 200, 17);
  lightRays(ctx, 1400, 140, 500, 700, 0.5, 0.08);
  floorExit(ctx, 20, 960, 'Couloir');
  mood(ctx, W, H, { warmX: 1600, warmY: 250, warm: 0.5, vignette: 0.42 });
  grain(ctx, W, H, 0.03, 104);
}

/** Organigramme punaisé au mur, 280×260. */
export function paintOrgchartWall(ctx: Ctx): void {
  ctx.save();
  ctx.translate(140, 130);
  ctx.rotate(-0.012);
  ctx.translate(-140, -130);
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  fillRR(ctx, 6, 6, 268, 248, 2, '#fbfbf8');
  ctx.restore();
  text(ctx, 'ORGANIGRAMME', 140, 36, { size: 18, color: PAL.night, weight: 900, align: 'center' });
  text(ctx, 'version officielle — 2021', 140, 54, { size: 11, color: '#888', align: 'center', italic: true });
  const box = (x: number, y: number, w: number, label: string, col: string) => {
    fillRR(ctx, x, y, w, 30, 3, col, '#333', 1.5);
    text(ctx, label, x + w / 2, y + 20, { size: 10, color: '#fff', weight: 800, align: 'center', maxWidth: w - 6 });
  };
  box(90, 66, 100, 'Direction générale', PAL.navy);
  line(ctx, 140, 96, 140, 112, '#333', 2);
  line(ctx, 50, 112, 230, 112, '#333', 2);
  for (const x of [50, 140, 230]) line(ctx, x, 112, x, 124, '#333', 2);
  box(10, 124, 80, 'Pôle Transfo.', '#2f6fb3');
  box(100, 124, 80, 'Simplification', PAL.orange);
  box(190, 124, 80, 'Gouvernance', '#7b4ea3');
  line(ctx, 50, 154, 50, 176, '#333', 2);
  box(10, 176, 80, 'DIO', '#3a8f5c');
  line(ctx, 140, 154, 140, 176, '#333', 2);
  box(100, 176, 80, 'Philippe', '#c0392b');
  text(ctx, '?', 230, 200, { size: 30, color: '#c0392b', weight: 900, align: 'center', font: FONT_HAND });
  for (const [px, py] of [[14, 14], [266, 14], [14, 246], [266, 246]] as const) ellipse(ctx, px, py, 5, 5, PAL.red, '#7a1a14', 1);
}

// ========================================================================= RH
export function paintRh(ctx: Ctx): void {
  wall(ctx, 0, 0, W, 810, '#eadfd6');
  // frise douce
  ctx.fillStyle = 'rgba(232,169,184,0.25)';
  ctx.fillRect(0, 140, W, 14);
  carpet(ctx, 810, W, 270, '#8a7f86', 41);
  baseboard(ctx, 0, 812, W, '#b3a59c');
  shelf(ctx, 30, 180, 150, 600, 5, 13, ['Manager', 'Bienveillance', 'Feedback']);
  poster(ctx, 200, 220, 230, 300, 'BIENVEILLANCE.', '', '#ffffff', '#e8a9b8');
  text(ctx, 'EXIGENCE.', 315, 330, { size: 28, color: PAL.night, weight: 900, align: 'center' });
  text(ctx, 'ALIGNEMENT.', 315, 380, { size: 34, color: PAL.night, weight: 900, align: 'center', font: FONT_DISPLAY });
  // QR code
  const r = rng(77);
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (r() < 0.55 || i % 6 === 0 && j % 6 === 0) {
    ctx.fillStyle = '#222';
    ctx.fillRect(285 + i * 9, 420 + j * 9, 9, 9);
  }
  // fenêtre derrière le bureau
  windowFrame(ctx, 560, 160, 500, 360, 'dusk', 3, 21);
  // rideaux
  for (const x of [530, 1060]) {
    ctx.fillStyle = lin(ctx, x, 0, x + 40, 0, [[0, '#d98fa0'], [0.5, '#f0b8c4'], [1, '#c87a8c']]);
    ctx.fillRect(x - 10, 140, 50, 420);
  }
  fillRR(ctx, 700, 40, 220, 60, 6, 'rgba(255,255,255,0.8)', '#d98fa0', 2);
  text(ctx, 'Ressources Humaines', 810, 66, { size: 18, color: '#7a3a4a', weight: 800, align: 'center' });
  text(ctx, 'Ici, on vous accompagne.', 810, 88, { size: 13, color: '#7a3a4a', align: 'center', italic: true });
  paperboard(ctx, 1100, 380, 150, 380, 'La courbe du deuil du changement', ['1. Choc', '2. Déni', '3. Colère', '4. Marchandage', '5. Comité', '6. Re-comité', '7. Acceptation*']);
  poster(ctx, 1460, 200, 200, 260, 'OSER !', '…dans le cadre défini. (note RH-2021-118)', '#fff7ef', PAL.orange);
  // poste de formation
  desk(ctx, 1480, 690, 230, 110, '#e9e3d8', '#cfc6b6');
  monitor(ctx, 1525, 570, 140, 100, (c, x, y, w, h) => {
    c.fillStyle = '#f6e9ee';
    c.fillRect(x, y, w, h);
    text(c, 'Module 7', x + w / 2, y + 26, { size: 14, color: '#7a3a4a', weight: 800, align: 'center' });
    text(c, 'Désapprendre', x + w / 2, y + 46, { size: 12, color: '#7a3a4a', align: 'center' });
    text(c, "l'autonomie", x + w / 2, y + 62, { size: 12, color: '#7a3a4a', align: 'center' });
  });
  chair(ctx, 1595, 810, 0.6, '#8a4a5a');
  // présentoir à formulaires
  fillRR(ctx, 1730, 300, 160, 340, 6, lin(ctx, 1730, 0, 1890, 0, [[0, '#c9ced6'], [1, '#9aa1ad']]), '#555', 2);
  for (let i = 0; i < 5; i++) {
    fillRR(ctx, 1744, 316 + i * 62, 132, 50, 3, 'rgba(255,255,255,0.4)', '#666', 1.5);
    fillRR(ctx, 1756, 306 + i * 62, 108, 40, 2, '#ffffff', '#aaa', 1);
    text(ctx, ['RH-01', 'RH-07', 'B-42 ?', 'RH-118', 'RH-∞'][i]!, 1810, 330 + i * 62, { size: 13, color: '#333', weight: 800, align: 'center' });
  }
  groundShadow(ctx, 1810, 812, 200, 18);
  line(ctx, 1810, 640, 1810, 800, '#555', 8);
  plant(ctx, 470, 810, 260, 29, '#f0d6dd');
  lamp(ctx, 900, 0, 120);
  floorExit(ctx, 20, 950, 'Couloir');
  mood(ctx, W, H, { warmX: 800, warmY: 300, warm: 0.45, vignette: 0.4 });
  grain(ctx, W, H, 0.03, 105);
}

function lamp(ctx: Ctx, x: number, y: number, h: number): void {
  line(ctx, x, y, x, y + h, '#555', 3);
  poly(ctx, [x - 60, y + h, x + 60, y + h, x + 40, y + h + 30, x - 40, y + h + 30], '#f6e9d8', '#a08a70', 2);
  ctx.fillStyle = rad(ctx, x, y + h + 40, 0, 360, [[0, 'rgba(255,230,190,0.3)'], [1, 'rgba(255,230,190,0)']]);
  ctx.fillRect(x - 360, y + h, 720, 500);
}

/** Bureau d'Isabelle (calque), 560×200. */
export function paintRhDesk(ctx: Ctx): void {
  const w = 560;
  groundShadow(ctx, w / 2, 192, w, 22, 0.35);
  poly(ctx, [0, 40, w, 40, w - 12, 66, 12, 66], lin(ctx, 0, 40, 0, 66, [[0, '#ead8bf'], [1, '#c9b190']]), '#6b5236', 2);
  fillRR(ctx, 20, 66, w - 40, 126, 4, lin(ctx, 0, 66, 0, 192, [[0, '#d9c09c'], [1, '#b39670']]), '#6b5236', 2);
  fillRR(ctx, 40, 86, 140, 90, 3, 'rgba(0,0,0,0.06)', 'rgba(0,0,0,0.15)', 1.5);
  fillRR(ctx, w - 180, 86, 140, 90, 3, 'rgba(0,0,0,0.06)', 'rgba(0,0,0,0.15)', 1.5);
  // objets sur le bureau
  for (let i = 0; i < 6; i++) fillRR(ctx, 70 + i * 2, 30 - i * 5, 110, 12, 2, '#ffffff', '#aaa', 1);
  fillRR(ctx, 390, 8, 34, 34, 4, '#ffffff', '#7a3a4a', 2);
  text(ctx, '♥ RH', 407, 30, { size: 10, color: '#7a3a4a', weight: 800, align: 'center' });
  plantSmall(ctx, 480, 40);
  fillRR(ctx, 240, 14, 80, 26, 3, '#f7c6d2', '#7a3a4a', 1.5);
  text(ctx, 'Bienvenue !', 280, 32, { size: 11, color: '#7a3a4a', weight: 800, align: 'center' });
}

function plantSmall(ctx: Ctx, x: number, y: number): void {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.35;
    ellipse(ctx, x + Math.cos(a) * 22, y - 28 + Math.sin(a) * 22, 8, 14, i % 2 ? '#3d9460' : '#2f7a4a');
  }
  poly(ctx, [x - 18, y - 22, x + 18, y - 22, x + 13, y, x - 13, y], '#e7e1d6', '#888', 1.5);
}

// ======================================================================= CODIR
export function paintCodir(ctx: Ctx): void {
  // boiseries sombres
  ctx.fillStyle = lin(ctx, 0, 0, 0, 820, [[0, '#2b1a10'], [0.5, '#4a2e1c'], [1, '#3a2416']]);
  ctx.fillRect(0, 0, W, 820);
  for (let x = 0; x < W; x += 160) {
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 3;
    rrect(ctx, x + 14, 470, 132, 300, 4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,200,140,0.08)';
    rrect(ctx, x + 18, 474, 124, 292, 4);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 440, W, 18);
  // moquette bleu nuit
  ctx.fillStyle = lin(ctx, 0, 820, 0, H, [[0, '#0f1b33'], [1, '#22345c']]);
  ctx.fillRect(0, 820, W, 260);
  carpet(ctx, 820, W, 260, '#1b2a4a', 51, false);
  // portraits des anciens présidents
  for (let i = 0; i < 3; i++) {
    const x = 70 + i * 124;
    frame(ctx, x, 170, 110, 150, (c) => {
      c.fillStyle = lin(c, 0, 170, 0, 320, [[0, '#5a4a3a'], [1, '#2a1e14']]);
      c.fillRect(x, 170, 110, 150);
      ellipse(c, x + 55, 225, 24, 30, '#d9b08c');
      ellipse(c, x + 55, 204, 24, 12, ['#cfcfcf', '#4a3a2a', '#9a9a9a'][i]!);
      poly(c, [x + 15, 320, x + 25, 270, x + 85, 270, x + 95, 320], '#1d1d22');
      line(c, x + 45, 235, x + 65, 235, '#6e3326', 2);
    });
    fillRR(ctx, x + 25, 330, 60, 14, 2, '#c9a227');
  }
  text(ctx, 'Nos présidents', 255, 380, { size: 16, color: '#e9c46a', weight: 700, align: 'center', italic: true });
  // écran de projection géant
  fillRR(ctx, 690, 80, 540, 350, 6, '#111', '#000', 3);
  ctx.fillStyle = lin(ctx, 700, 90, 1220, 420, [[0, '#f6f7f9'], [1, '#dfe4ec']]);
  ctx.fillRect(704, 94, 512, 322);
  fillRR(ctx, 704, 94, 512, 46, 0, PAL.navy);
  text(ctx, 'CODIR EXTRAORDINAIRE — 18 h 30', 960, 124, { size: 20, color: '#fff', weight: 900, align: 'center' });
  text(ctx, 'Ordre du jour', 740, 180, { size: 22, color: PAL.night, weight: 900 });
  ['1. Validation de l’ordre du jour', '2. Divers', '3. Divers (suite)', '4. Demande de sortie — É. M.'].forEach((t, i) => {
    text(ctx, t, 760, 222 + i * 40, { size: 20, color: i === 3 ? PAL.orange : PAL.greyDark, weight: i === 3 ? 800 : 600 });
  });
  ctx.fillStyle = rad(ctx, 960, 260, 0, 700, [[0, 'rgba(200,220,255,0.18)'], [1, 'rgba(200,220,255,0)']]);
  ctx.fillRect(260, 0, 1400, 820);
  clock(ctx, 1345, 165, 52, 18, 31);
  // baie vitrée de nuit
  windowFrame(ctx, 1660, 100, 240, 520, 'night', 2, 33);
  // lustres / spots
  for (const x of [400, 960, 1520]) {
    ctx.fillStyle = rad(ctx, x, 0, 0, 300, [[0, 'rgba(255,220,170,0.25)'], [1, 'rgba(255,220,170,0)']]);
    ctx.fillRect(x - 300, 0, 600, 400);
  }
  floorExit(ctx, 20, 940, 'Couloir');
  mood(ctx, W, H, { warmX: 960, warmY: 300, warm: 0.4, vignette: 0.55 });
  grain(ctx, W, H, 0.03, 106);
}

/** Table du conseil (calque devant les membres), 1500×260. */
export function paintCodirTable(ctx: Ctx): void {
  const w = 1500;
  groundShadow(ctx, w / 2, 250, w, 30, 0.5);
  poly(ctx, [0, 60, w, 60, w - 30, 110, 30, 110], lin(ctx, 0, 60, 0, 110, [[0, '#6b4428'], [1, '#3e2414']]), '#1f1208', 3);
  ctx.fillStyle = lin(ctx, 0, 110, 0, 250, [[0, '#4a2e1c'], [1, '#2b1a10']]);
  ctx.fillRect(40, 110, w - 80, 140);
  ctx.strokeStyle = '#1f1208';
  ctx.lineWidth = 3;
  ctx.strokeRect(40, 110, w - 80, 140);
  for (let x = 120; x < w - 80; x += 270) {
    rrect(ctx, x, 130, 220, 100, 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.stroke();
  }
  // sous-mains, micros, pichets (positions alignées sur les membres)
  for (const cx of [350, 620, 890, 1160]) {
    poly(ctx, [cx - 70, 70, cx + 70, 70, cx + 76, 96, cx - 76, 96], '#1b2a4a', '#0b1222', 1.5);
    line(ctx, cx + 60, 70, cx + 80, 30, '#222', 3);
    ellipse(ctx, cx + 80, 28, 6, 6, '#333');
    ellipse(ctx, cx + 80, 28, 3, 3, '#ff3b30');
  }
  for (const cx of [480, 750, 1020]) {
    poly(ctx, [cx - 16, 70, cx + 16, 70, cx + 20, 20, cx + 10, 6, cx - 14, 6, cx - 20, 20], 'rgba(190,220,245,0.55)', 'rgba(255,255,255,0.7)', 2);
    ctx.fillStyle = 'rgba(120,180,230,0.35)';
    ctx.fillRect(cx - 16, 34, 32, 34);
    ellipse(ctx, cx + 34, 64, 10, 6, 'rgba(220,235,250,0.6)', 'rgba(255,255,255,0.6)', 1.5);
  }
  // reflet
  ctx.save();
  ctx.globalAlpha = 0.12;
  poly(ctx, [200, 62, 500, 62, 470, 108, 170, 108], '#fff');
  ctx.restore();
}

export function paintRemote(ctx: Ctx): void {
  ctx.save();
  ctx.translate(45, 22);
  ctx.rotate(-0.18);
  groundShadow(ctx, 0, 12, 80, 10, 0.4);
  fillRR(ctx, -38, -10, 76, 20, 9, lin(ctx, 0, -10, 0, 10, [[0, '#3a3f4a'], [1, '#111']]), '#000', 1.5);
  ellipse(ctx, -16, 0, 5, 5, '#888');
  ellipse(ctx, 0, 0, 5, 5, '#888');
  ellipse(ctx, 30, 0, 3, 3, '#ff3b30');
  ctx.restore();
}

// ======================================================================== HALL
export function paintHall(ctx: Ctx): void {
  // haut plafond, marbre
  ctx.fillStyle = lin(ctx, 0, 0, 0, 850, [[0, '#cfd3da'], [0.3, '#e9e6df'], [1, '#d6d0c4']]);
  ctx.fillRect(0, 0, W, 850);
  const r = rng(61);
  ctx.save();
  ctx.globalAlpha = 0.12;
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.moveTo(r() * W, r() * 850);
    ctx.bezierCurveTo(r() * W, r() * 850, r() * W, r() * 850, r() * W, r() * 850);
    ctx.strokeStyle = '#8a8478';
    ctx.lineWidth = 1 + r() * 2;
    ctx.stroke();
  }
  ctx.restore();
  // mezzanine
  ctx.fillStyle = lin(ctx, 0, 120, 0, 150, [[0, '#9aa1ad'], [1, '#6f7787']]);
  ctx.fillRect(0, 120, W, 26);
  for (let x = 0; x < W; x += 60) line(ctx, x, 90, x, 120, '#8a919e', 3);
  line(ctx, 0, 90, W, 90, '#8a919e', 4);
  // sol en marbre poli
  ctx.fillStyle = lin(ctx, 0, 850, 0, H, [[0, '#cfc8bb'], [1, '#e9e4da']]);
  ctx.fillRect(0, 850, W, 230);
  ctx.save();
  ctx.globalAlpha = 0.25;
  for (let x = -600; x < W + 600; x += 180) line(ctx, W / 2 + (x - W / 2) * 0.55, 850, x, H, '#8a8478', 2);
  for (const y of [880, 930, 1000]) line(ctx, 0, y, W, y, '#8a8478', 2);
  ctx.restore();
  // reflet des portes sur le sol
  ctx.fillStyle = lin(ctx, 0, 850, 0, H, [[0, 'rgba(255,180,120,0.35)'], [1, 'rgba(255,180,120,0)']]);
  ctx.fillRect(760, 850, 400, 230);
  // ascenseurs
  fillRR(ctx, 60, 200, 360, 640, 4, '#8a919e', '#5d6470', 3);
  elevatorDoors(ctx, 84, 300, 150, 540);
  elevatorDoors(ctx, 248, 300, 150, 540);
  text(ctx, 'ÉTAGES 1 — 42', 240, 232, { size: 18, color: '#fff', weight: 800, align: 'center' });
  // sculpture « L'Alignement »
  groundShadow(ctx, 545, 822, 200, 26, 0.4);
  fillRR(ctx, 470, 740, 150, 80, 3, lin(ctx, 470, 0, 620, 0, [[0, '#3a3f4a'], [1, '#1f232b']]), '#111', 2);
  text(ctx, "L'Alignement", 545, 788, { size: 15, color: '#e9c46a', weight: 700, align: 'center', italic: true });
  for (let i = 0; i < 3; i++) fillRR(ctx, 490 + i * 42, 380, 26, 360, 6, lin(ctx, 490 + i * 42, 0, 516 + i * 42, 0, [[0, '#f2f4f7'], [0.5, '#a9b0bb'], [1, '#e6e9ee']]), '#5d6470', 2);
  // grandes portes vitrées sur l'esplanade
  ctx.save();
  ctx.beginPath();
  ctx.rect(760, 160, 400, 390);
  ctx.clip();
  skyline(ctx, 760, 160, 400, 300, 'sunset', 71);
  ctx.fillStyle = lin(ctx, 0, 460, 0, 550, [[0, '#d9b48a'], [1, '#b99876']]);
  ctx.fillRect(760, 440, 400, 110);
  for (let i = 0; i < 5; i++) silhouette(ctx, 790 + i * 80, 540, 60 + (i % 2) * 10, '#2a2f3a', 80 + i);
  ctx.restore();
  glassWall(ctx, 760, 160, 400, 390, 4, 'rgba(255,200,150,0.12)');
  fillRR(ctx, 740, 140, 440, 22, 3, '#6f7787');
  lightRays(ctx, 760, 160, 400, 700, -0.15, 0.14);
  // écran d'accueil
  monitor(ctx, 1220, 220, 200, 110, (c, x, y, w, h) => {
    c.fillStyle = PAL.navy;
    c.fillRect(x, y, w, h);
    text(c, 'Bienvenue !', x + w / 2, y + 22, { size: 14, color: '#fff', weight: 900, align: 'center' });
    ['3 CODIR', '47 COPIL', '212 réunions'].forEach((t, i) => text(c, t, x + 12, y + 44 + i * 16, { size: 11, color: '#cfe0ff' }));
    text(c, 'Sorties validées : 0', x + w / 2, y + h - 8, { size: 11, color: PAL.orangeSoft, weight: 800, align: 'center' });
  });
  // borne de recharge exposée
  fillRR(ctx, 1690, 800, 190, 30, 4, '#3a3f4a');
  chargingStation(ctx, 1725, 440, 120, 360, 'Mise en service en attente de validation');
  plant(ctx, 1900, 850, 300, 63, '#c9c3b7');
  plant(ctx, 690, 850, 260, 64, '#c9c3b7');
  mood(ctx, W, H, { warmX: 960, warmY: 360, warm: 0.6, vignette: 0.45 });
  grain(ctx, W, H, 0.03, 107);
}

/** Comptoir du vigile (calque), 380×220. */
export function paintHallDesk(ctx: Ctx): void {
  const w = 380;
  groundShadow(ctx, w / 2, 212, w, 22, 0.4);
  poly(ctx, [0, 50, w, 50, w - 10, 76, 10, 76], lin(ctx, 0, 50, 0, 76, [[0, '#f0ece4'], [1, '#c9c3b7']]), '#6f6a60', 2);
  ctx.fillStyle = lin(ctx, 0, 76, 0, 212, [[0, '#e2dccf'], [1, '#bfb8aa']]);
  ctx.fillRect(14, 76, w - 28, 136);
  const r = rng(5);
  ctx.save();
  ctx.globalAlpha = 0.2;
  for (let i = 0; i < 10; i++) line(ctx, 14 + r() * (w - 28), 76, 14 + r() * (w - 28), 212, '#7a7468', 1.5);
  ctx.restore();
  ctx.strokeStyle = '#6f6a60';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 76, w - 28, 136);
  text(ctx, 'ACCUEIL — SÉCURITÉ', w / 2, 150, { size: 18, color: '#3a362e', weight: 900, align: 'center' });
  for (let i = 0; i < 3; i++) {
    fillRR(ctx, 40 + i * 104, 0, 92, 52, 4, '#1d2129', '#000', 2);
    ctx.fillStyle = ['#2b3a4f', '#33402b', '#3f2f2f'][i]!;
    ctx.fillRect(46 + i * 104, 6, 80, 40);
    text(ctx, 'CAM ' + (i + 1), 52 + i * 104, 20, { size: 9, color: '#9fdc9f' });
  }
}

/** Portiques de sécurité, 700×300. */
export function paintGates(ctx: Ctx, open: boolean): void {
  const w = 700;
  groundShadow(ctx, w / 2, 292, w, 26, 0.35);
  const n = 4;
  const gw = w / n;
  for (let i = 0; i < n; i++) {
    const x = i * gw;
    // borne
    fillRR(ctx, x + 6, 100, 40, 192, 6, lin(ctx, x + 6, 0, x + 46, 0, [[0, '#d9dde3'], [1, '#9aa1ad']]), '#4c5260', 2);
    fillRR(ctx, x + 12, 120, 28, 30, 3, '#2a2f3a');
    ellipse(ctx, x + 26, 168, 6, 6, open ? '#34c759' : '#ff3b30');
    ctx.fillStyle = rad(ctx, x + 26, 168, 0, 24, [[0, open ? 'rgba(52,199,89,0.6)' : 'rgba(255,59,48,0.6)'], [1, 'rgba(0,0,0,0)']]);
    ctx.fillRect(x - 10, 140, 72, 56);
    // battants vitrés
    if (open) {
      poly(ctx, [x + 46, 120, x + 66, 110, x + 66, 250, x + 46, 260], 'rgba(190,220,245,0.45)', 'rgba(255,255,255,0.7)', 2);
      poly(ctx, [x + gw - 6, 120, x + gw - 26, 110, x + gw - 26, 250, x + gw - 6, 260], 'rgba(190,220,245,0.45)', 'rgba(255,255,255,0.7)', 2);
    } else {
      fillRR(ctx, x + 46, 130, gw / 2 - 26, 120, 6, 'rgba(190,220,245,0.45)', 'rgba(255,255,255,0.7)', 2);
      fillRR(ctx, x + gw / 2 + 20, 130, gw / 2 - 26, 120, 6, 'rgba(190,220,245,0.45)', 'rgba(255,255,255,0.7)', 2);
    }
  }
  fillRR(ctx, w - 46, 100, 40, 192, 6, lin(ctx, w - 46, 0, w - 6, 0, [[0, '#d9dde3'], [1, '#9aa1ad']]), '#4c5260', 2);
  fillRR(ctx, w / 2 - 110, 40, 220, 40, 6, open ? '#1f9d55' : '#2a2f3a', '#111', 2);
  text(ctx, open ? 'SORTIE AUTORISÉE' : 'BADGEZ SVP', w / 2, 68, { size: 18, color: open ? '#fff' : '#ff9a52', weight: 900, align: 'center' });
}

// ===================================================================== PETITS CALQUES
export function paintKit(ctx: Ctx): void {
  groundShadow(ctx, 60, 64, 120, 10, 0.3);
  poly(ctx, [6, 22, 112, 14, 116, 60, 4, 66], lin(ctx, 0, 14, 0, 66, [[0, '#ffffff'], [1, '#e1e4ea']]), '#7a818e', 2);
  poly(ctx, [6, 22, 112, 14, 114, 26, 6, 34], PAL.orange);
  text(ctx, 'Bienvenue', 58, 52, { size: 13, color: PAL.night, weight: 900, align: 'center' });
  line(ctx, 88, 30, 100, 4, PAL.orange, 4);
  fillRR(ctx, 92, 0, 20, 14, 2, '#fff', '#555', 1);
}

export function paintPostit(ctx: Ctx): void {
  stickyNote(ctx, 4, 4, 48, 50, '42__', '#ffe66d', 0.06);
}

export function paintMug(ctx: Ctx): void {
  groundShadow(ctx, 32, 76, 60, 8, 0.35);
  ellipse(ctx, 58, 42, 12, 16, 'rgba(0,0,0,0)', '#d9dde3', 6);
  fillRR(ctx, 8, 14, 50, 62, 6, lin(ctx, 8, 0, 58, 0, [[0, '#ffffff'], [1, '#d5d9df']]), '#7a818e', 2);
  ellipse(ctx, 33, 14, 25, 6, '#5a3a22', '#7a818e', 2);
  text(ctx, "J'♥", 33, 42, { size: 13, color: PAL.orange, weight: 900, align: 'center' });
  text(ctx, 'réunions', 33, 58, { size: 9, color: PAL.night, weight: 800, align: 'center' });
}

export function paintCoffeeRing(ctx: Ctx): void {
  ellipse(ctx, 35, 16, 28, 10, 'rgba(0,0,0,0)', 'rgba(120,70,30,0.6)', 4);
  text(ctx, '17', 35, 22, { size: 16, color: '#3a2a1a', weight: 700, align: 'center', font: FONT_HAND });
}

export function paintCourgette(ctx: Ctx): void {
  ellipse(ctx, 26, 27, 22, 19, '#8fbf5a', '#2f4a1e', 2.5);
  for (const dx of [-12, -4, 4, 12]) ellipse(ctx, 26 + dx, 28, 2.5, 15, 'rgba(70,110,40,0.35)', 'rgba(0,0,0,0)', 0);
  ellipse(ctx, 20, 20, 6, 4, 'rgba(255,255,255,0.35)', 'rgba(0,0,0,0)', 0);
  fillRR(ctx, 23, 2, 7, 9, 2, '#5f7f2e', '#2f4a1e', 2);
}

export type RoomPainter = (ctx: Ctx) => void;

export const ROOM_PAINTERS: Record<string, RoomPainter> = {
  bg_bureau: paintBureau,
  bg_couloir: paintCouloir,
  bg_dsi: paintDsi,
  bg_openspace: paintOpenspace,
  bg_rh: paintRh,
  bg_codir: paintCodir,
  bg_hall: paintHall,
  prop_dsi_counter: paintDsiCounter,
  prop_orgchart_wall: paintOrgchartWall,
  prop_rh_desk: paintRhDesk,
  prop_codir_table: paintCodirTable,
  prop_remote: paintRemote,
  prop_hall_desk: paintHallDesk,
  prop_gates: (c) => paintGates(c, false),
  prop_gates_open: (c) => paintGates(c, true),
  prop_kit: paintKit,
  prop_postit: paintPostit,
  prop_mug: paintMug,
  prop_coffee_ring: paintCoffeeRing,
  prop_courgette: paintCourgette,
};
