/**
 * Génère les documents dérivés des données du jeu (jamais à éditer à la main) :
 *  - docs/ASSET_GENERATION.md  ← src/art/manifest.ts
 *  - docs/PUZZLE_GRAPH.md      ← src/content/puzzles/graph.ts
 * Usage : npm run docs
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

interface A { key: string; kind: string; file: string; width: number; height: number; transparent: boolean; brief: string; frames?: { frameWidth: number; frameHeight: number; layout: string } }
interface Au { key: string; kind: string; file: string; brief: string }
interface N { id: string; chapter: string; label: string; requires: string[]; proof: { flag?: string; item?: string } }

const BIBLE = `Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.`;

const KIND_RULES: Record<string, string> = {
  background: "Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.",
  illustration: 'Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.',
  prop: 'Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.',
  npc: 'Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).',
  sprite: 'Planche de sprites, fond transparent, grille régulière sans marge entre cases.',
  portrait: 'Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.',
  item: "Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.",
};

const ERIC = `**Éric (personnage principal)** — homme d'environ 40 ans, cheveux châtains courts coiffés vers l'avant avec un léger épi, barbe de trois jours, yeux gris-bleu, sourire en coin. Tenue jeu : blazer bleu marine, chemise blanche col ouvert, pantalon gris anthracite, chaussures marron, cordon de badge orange. Flash-back startup : sweat à capuche blanc. Utiliser les photos de référence de \`docs/reference/eric/\` (non versionnées si privées) pour la ressemblance, en restant dans le style illustré, sans photoréalisme.`;

function assetDoc(assets: A[], audio: Au[]): string {
  const out: string[] = [];
  out.push('# Génération des assets', '', '> Document **généré** par `npm run docs` depuis `src/art/manifest.ts`. Ne pas éditer à la main.', '');
  out.push(
    '## Principe',
    '',
    "Chaque asset existe d'abord sous forme de **placeholder procédural** (dessiné en Canvas 2D par `src/art/`). Pour le remplacer, il suffit de déposer le fichier définitif au chemin indiqué dans `public/` : il est détecté au build (`virtual:available-assets`). Pour les visuels opaques (décors, illustrations), on peut déposer à la place la même image en `.webp` (même chemin, extension changée), bien plus légère et utilisé automatiquement à la place du placeholder. Aucune autre modification n'est nécessaire. La liste des fichiers encore manquants est visible dans le panneau développeur (`?debug=1`, section « Assets manquants ») et dans la galerie (`/gallery.html`, en développement).",
    '',
    'Respecter **exactement** les dimensions : les zones cliquables, la profondeur et la zone de marche sont calées sur une scène de 1920×1080.',
    '',
    '## Bible artistique (à coller en tête de chaque prompt)',
    '',
    '```text',
    BIBLE,
    '```',
    '',
    ERIC,
    '',
    '## Règles par type',
    '',
    ...Object.entries(KIND_RULES).map(([k, v]) => `- **${k}** : ${v}`),
    '',
  );
  const kinds = [...new Set(assets.map((a) => a.kind))];
  for (const k of kinds) {
    out.push(`## ${k}`, '');
    for (const a of assets.filter((x) => x.kind === k)) {
      out.push(`### \`${a.key}\``, '');
      out.push(`- Fichier : \`public/${a.file}\``, `- Dimensions : ${a.width}×${a.height} px${a.transparent ? ', fond transparent' : ''}`);
      if (a.frames) out.push(`- Planche : cases de ${a.frames.frameWidth}×${a.frames.frameHeight}, ${a.frames.layout}`);
      out.push('', 'Prompt :', '', '```text', `${BIBLE}\n\n${KIND_RULES[a.kind] ?? ''}\n\nSujet : ${a.brief}\n\nFormat : ${a.width}×${a.height} px${a.transparent ? ', PNG avec transparence' : ''}.`, '```', '');
    }
  }
  out.push('## Audio', '', 'Fichiers MP3 (ou OGG renommé) déposés dans `public/assets/audio/`. En leur absence, la musique et les bruitages sont synthétisés en WebAudio (`src/audio/AudioManager.ts`). Musiques : pistes instrumentales de 100 à 160 s jouées en boucle (fondu d’entrée et de sortie), mixées à -16 LUFS, MP3 112 kb/s. Bruitages : 0,3 à 3 s, mono, crête à -3,5 dBFS, sans silence initial.', '');
  out.push('| Clé | Type | Fichier | Description |', '|---|---|---|---|');
  for (const a of audio) out.push(`| \`${a.key}\` | ${a.kind} | \`public/${a.file}\` | ${a.brief} |`);
  out.push('');
  return out.join('\n');
}

function graphDoc(nodes: N[]): string {
  const out: string[] = ['# Graphe des énigmes', '', '> Document **généré** par `npm run docs` depuis `src/content/puzzles/graph.ts`. Le test `content.test.ts` vérifie que ce graphe est acyclique et que le parcours principal atteint chaque preuve (objet/drapeau).', ''];
  out.push('```mermaid', 'flowchart TD');
  const chapters = [...new Set(nodes.map((n) => n.chapter))];
  for (const ch of chapters) {
    out.push(`  subgraph ${ch}`);
    for (const n of nodes.filter((x) => x.chapter === ch)) out.push(`    ${n.id}["${n.label.replace(/"/g, "'")}"]`);
    out.push('  end');
  }
  for (const n of nodes) for (const r of n.requires) out.push(`  ${r} --> ${n.id}`);
  out.push('```', '');
  out.push('| Nœud | Chapitre | Étape | Prérequis | Preuve |', '|---|---|---|---|---|');
  for (const n of nodes) out.push(`| \`${n.id}\` | ${n.chapter} | ${n.label} | ${n.requires.map((r) => `\`${r}\``).join(', ') || '—'} | ${n.proof.item ? `objet \`${n.proof.item}\`` : `drapeau \`${n.proof.flag}\``} |`);
  out.push('');
  return out.join('\n');
}

const root = resolve(import.meta.dirname, '..');
const server = await createServer({ root, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
  const m = await server.ssrLoadModule('/src/art/manifest.ts');
  const g = await server.ssrLoadModule('/src/content/puzzles/graph.ts');
  writeFileSync(resolve(root, 'docs/ASSET_GENERATION.md'), assetDoc(m.ASSETS, m.AUDIO));
  writeFileSync(resolve(root, 'docs/PUZZLE_GRAPH.md'), graphDoc(g.puzzleGraph));
  console.log('docs/ASSET_GENERATION.md, docs/PUZZLE_GRAPH.md');
} finally {
  await server.close();
}

