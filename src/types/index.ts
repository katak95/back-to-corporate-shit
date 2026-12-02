/**
 * Types partagés entre le moteur et le contenu.
 * Le contenu (pièces, objets, dialogues, énigmes…) est purement déclaratif :
 * il ne contient aucune logique impérative, seulement des conditions et des effets.
 */

export type GaugeId =
  | 'entrepreneurship'
  | 'autonomy'
  | 'pragmatism'
  | 'compliance'
  | 'acronyms'
  | 'meetingTolerance';

export type StatId =
  | 'meetings'
  | 'documentsExamined'
  | 'validations'
  | 'initiatives'
  | 'interactions'
  | 'wrongCombos'
  | 'hintsUsed';

export type Expression = 'neutral' | 'surprised' | 'weary' | 'satisfied' | 'confused';

export type Facing = 'front' | 'back' | 'left' | 'right';

// ---------------------------------------------------------------------------
// Conditions
// ---------------------------------------------------------------------------

export type Condition =
  | { flag: string }
  | { notFlag: string }
  | { has: string }
  | { notHas: string }
  | { hadItem: string }
  | { gauge: GaugeId; gte?: number; lte?: number }
  | { counter: string; gte?: number; lte?: number }
  | { stat: StatId; gte?: number; lte?: number }
  | { endingsFound: number }
  | { room: string }
  | { achievement: string }
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition };

// ---------------------------------------------------------------------------
// Effets
// ---------------------------------------------------------------------------

export interface Line {
  /** 'eric', 'narrator' ou identifiant de personnage. */
  who: string;
  text: string;
  expr?: Expression;
}

export type Effect =
  | { type: 'flag'; flag: string; value?: boolean }
  | { type: 'give'; item: string; silent?: boolean }
  | { type: 'take'; item: string }
  | { type: 'gauge'; gauge: GaugeId; delta: number }
  | { type: 'stat'; stat: StatId; delta?: number }
  | { type: 'counter'; counter: string; delta?: number; set?: number }
  | { type: 'time'; minutes: number }
  | { type: 'goto'; room: string; spawn?: string }
  | { type: 'dialogue'; id: string }
  | { type: 'puzzle'; id: string }
  | { type: 'achievement'; id: string }
  | { type: 'ending'; id: string }
  | { type: 'sfx'; id: string }
  | { type: 'music'; id: string }
  | { type: 'say'; lines: Line[] }
  | { type: 'notify'; text: string }
  | { type: 'checkpoint'; label: string }
  | { type: 'anim'; id: string }
  | { type: 'chapter'; id: string }
  | { type: 'wait'; ms: number };

/** Une règle de réponse : première règle dont la condition est vraie gagne. */
export interface Rule {
  if?: Condition;
  /** Répliques d'Éric (raccourci). Chaîne ou suite de répliques. */
  say?: string | string[];
  /** Expression d'Éric pendant `say`. */
  expr?: Expression;
  /** Répliques multi-locuteurs. */
  lines?: Line[];
  /** Variantes alternées à chaque déclenchement (évite les répétitions). */
  cycle?: string[];
  effects?: Effect[];
}

export type Response = string | Rule[];

// ---------------------------------------------------------------------------
// Pièces
// ---------------------------------------------------------------------------

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Point {
  x: number;
  y: number;
}

export type HotspotKind = 'object' | 'character' | 'exit' | 'pickup';

export interface ExitDef {
  to: string;
  spawn?: string;
  /** Condition pour passer. Si absente : toujours ouvert. */
  if?: Condition;
  /** Réponse si la condition est fausse. */
  blocked?: Response;
  /** Effets exécutés lors du passage. */
  effects?: Effect[];
}

export interface HotspotDef {
  id: string;
  name: string;
  kind: HotspotKind;
  rect: Rect;
  /** Point où Éric se place avant d'interagir. */
  walkTo?: Point;
  facing?: Facing;
  visibleIf?: Condition;
  look: Response;
  /** Action principale (prendre / utiliser / parler). */
  use?: Response;
  /** Libellé du verbe principal (« Prendre », « Parler »…). */
  verb?: string;
  exit?: ExitDef;
  /** Réactions à l'utilisation d'un objet d'inventaire sur ce hotspot. */
  items?: Record<string, Response>;
  /** Réaction par défaut pour un objet non prévu. */
  itemFallback?: Response;
}

export interface PropDef {
  id: string;
  /** Clé de texture (voir manifest d'assets). */
  texture: string;
  x: number;
  /** Coordonnée y du « pied » (ancrage bas). */
  y: number;
  visibleIf?: Condition;
  /** Profondeur forcée ; sinon y. */
  depth?: number;
  /** Animation d'attente légère (respiration pour les PNJ). */
  idle?: 'breathe' | 'blink' | 'none';
  scale?: number;
  flipX?: boolean;
}

export interface RoomDef {
  id: string;
  name: string;
  chapter: string;
  background: string;
  foreground?: string;
  music?: string;
  ambience?: string;
  /** Polygone de la zone praticable. */
  walkable: Point[];
  /** Obstacles (polygones) à l'intérieur de la zone praticable. */
  obstacles?: Point[][];
  /** Échelle du personnage : y du fond (petit) → y du premier plan (grand). */
  scale: { yFar: number; far: number; yNear: number; near: number };
  spawns: Record<string, Point & { facing?: Facing }>;
  hotspots: HotspotDef[];
  props?: PropDef[];
  /** Effets à chaque entrée dans la pièce. */
  onEnter?: Rule[];
}

// ---------------------------------------------------------------------------
// Objets
// ---------------------------------------------------------------------------

export interface ItemDef {
  id: string;
  name: string;
  description: Response;
  /** Clé d'icône (manifest). */
  icon: string;
  origin: string;
  usage: string;
  /** Réplique quand l'objet est utilisé sur un hotspot non prévu. */
  useFallback?: string[];
}

export interface RecipeDef {
  a: string;
  b: string;
  if?: Condition;
  result?: string;
  consume?: ('a' | 'b')[];
  say?: string | string[];
  effects?: Effect[];
  /** Réponse quand la condition est fausse. */
  blocked?: string;
}

// ---------------------------------------------------------------------------
// Personnages
// ---------------------------------------------------------------------------

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  /** Couleur du nom dans les dialogues. */
  color: string;
  portrait: string;
  bio: string;
}

// ---------------------------------------------------------------------------
// Dialogues
// ---------------------------------------------------------------------------

export interface DialogueChoice {
  text: string;
  if?: Condition;
  /** Le choix disparaît après avoir été sélectionné. */
  once?: boolean;
  effects?: Effect[];
  next: string; // id de nœud ou 'end'
}

export interface DialogueNode {
  lines?: Line[];
  effects?: Effect[];
  choices?: DialogueChoice[];
  next?: string;
  /** Redirection conditionnelle avant affichage. */
  redirect?: { if: Condition; to: string }[];
}

export interface DialogueDef {
  id: string;
  npc: string;
  start: string;
  nodes: Record<string, DialogueNode>;
}

// ---------------------------------------------------------------------------
// Énigmes
// ---------------------------------------------------------------------------

export interface KeypadEntry {
  code: string;
  rule: Rule[];
  /** Si vrai, ferme le pavé après exécution. */
  closes?: boolean;
}

export interface KeypadPuzzle {
  type: 'keypad';
  id: string;
  title: string;
  prompt: string;
  digits: number;
  entries: KeypadEntry[];
  wrong: string[];
  onSolve?: Effect[];
  solveCode?: string;
}

export interface QuizQuestion {
  prompt: string;
  /** Contexte (ex : phrase startup à reformuler). */
  quote?: string;
  answers: { text: string; correct?: boolean; feedback: string }[];
}

export interface QuizPuzzle {
  type: 'quiz';
  id: string;
  title: string;
  intro: string;
  host: string;
  questions: QuizQuestion[];
  onSolve: Effect[];
  /** Effets à chaque mauvaise réponse. */
  onWrong?: Effect[];
  outro: string;
}

export interface SlotPuzzle {
  type: 'slots';
  id: string;
  title: string;
  intro: string;
  slots: { id: string; label: string; options: string[]; answer: string }[];
  /** Retour spécifique pour une option incorrecte (clé `slotId:option`). */
  feedback: Record<string, string>;
  genericWrong: string;
  onSolve: Effect[];
  success: string;
}

export interface CodirStep {
  id: string;
  speaker: string;
  objection: string;
  /** Objet attendu (ou alternatives). */
  accept: string[];
  success: string;
  /** Réactions spécifiques à certains objets. */
  reactions: Record<string, string>;
}

export interface CodirPuzzle {
  type: 'codir';
  id: string;
  title: string;
  intro: string;
  /** Objet à projeter avant toute réponse. */
  opening: { item: string; success: string; tooEarly: string };
  steps: CodirStep[];
  /** Document final, à présenter en dernier. */
  closing: { item: string; requires: string[]; success: string; tooEarly: string; missing: string };
  /** Objections supplémentaires (en cas d'erreur) : répondues par choix. */
  extra: { speaker: string; text: string; options: { text: string; correct?: boolean; reply: string }[] }[];
  genericWrong: string[];
  onSolve: Effect[];
}

export type PuzzleDef = KeypadPuzzle | QuizPuzzle | SlotPuzzle | CodirPuzzle;

// ---------------------------------------------------------------------------
// Quêtes, succès, fins
// ---------------------------------------------------------------------------

export interface QuestStep {
  id: string;
  text: string;
  visibleIf?: Condition;
  doneIf: Condition;
  hints: [string, string, string];
}

export interface QuestDef {
  id: string;
  chapter: string;
  title: string;
  visibleIf?: Condition;
  steps: QuestStep[];
}

export interface ChapterDef {
  id: string;
  number: number;
  title: string;
  subtitle: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  secret?: boolean;
  /** Déblocage automatique lorsque la condition devient vraie. */
  auto?: Condition;
}

export interface EndingDef {
  id: string;
  title: string;
  illustration: string;
  narration: string[];
  achievement: string;
  /** Mention en bas du certificat. */
  certificate: string;
  music: string;
}

// ---------------------------------------------------------------------------
// État de jeu
// ---------------------------------------------------------------------------

export type Gauges = Record<GaugeId, number>;
export type Stats = Record<StatId, number>;

export interface GameState {
  version: number;
  room: string;
  pos: Point;
  facing: Facing;
  inventory: string[];
  everHad: string[];
  flags: Record<string, boolean>;
  counters: Record<string, number>;
  gauges: Gauges;
  stats: Stats;
  /** Minutes depuis minuit (17 h 29 = 1049). */
  clock: number;
  chapter: string;
  playTimeMs: number;
  seenChapters: string[];
  endingReached?: string;
}

export interface Settings {
  musicVolume: number;
  sfxVolume: number;
  textSpeed: 'slow' | 'normal' | 'fast' | 'instant';
  reducedMotion: boolean | 'auto';
  showHotspots: boolean;
}

export interface Profile {
  version: number;
  achievements: Record<string, number>;
  endings: Record<string, number>;
  settings: Settings;
  gamesStarted: number;
}
