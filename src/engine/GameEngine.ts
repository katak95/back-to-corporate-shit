import type {
  AchievementDef,
  ChapterDef,
  CharacterDef,
  Condition,
  DialogueDef,
  Effect,
  EndingDef,
  GameState,
  GaugeId,
  Gauges,
  ItemDef,
  Line,
  PuzzleDef,
  QuestDef,
  RecipeDef,
  Response,
  RoomDef,
  Rule,
  StatId,
} from '../types';
import { evaluate } from './conditions';
import { EventBus } from './EventBus';

export interface GameContent {
  rooms: Record<string, RoomDef>;
  items: Record<string, ItemDef>;
  recipes: RecipeDef[];
  characters: Record<string, CharacterDef>;
  dialogues: Record<string, DialogueDef>;
  puzzles: Record<string, PuzzleDef>;
  quests: QuestDef[];
  chapters: ChapterDef[];
  achievements: Record<string, AchievementDef>;
  endings: Record<string, EndingDef>;
  /** Répliques génériques utilisées en dernier recours. */
  generic: {
    lookNothing: string[];
    useNothing: string[];
    itemOnHotspot: string[];
    itemOnCharacter: string[];
    combineFail: string[];
  };
  start: { room: string; spawn: string; clock: number };
  initialGauges: Gauges;
}

export const SAVE_VERSION = 3;

export const GAUGE_LABELS: Record<GaugeId, string> = {
  entrepreneurship: 'Esprit entrepreneurial',
  autonomy: 'Autonomie',
  pragmatism: 'Pragmatisme',
  compliance: 'Conformité corporate',
  acronyms: 'Maîtrise des acronymes',
  meetingTolerance: 'Tolérance aux réunions',
};

export interface EngineEvents extends Record<string, unknown> {
  change: { reason: string };
  itemAdded: { item: string; silent: boolean };
  itemRemoved: { item: string };
  gauge: { gauge: GaugeId; delta: number; value: number };
  achievement: { id: string };
  flag: { flag: string; value: boolean };
}

/**
 * Cœur du jeu : détient l'état, évalue les conditions et applique les effets
 * « d'état » (drapeaux, inventaire, jauges…). Les effets de présentation
 * (dialogue, énigme, changement de pièce…) sont orchestrés par le Director.
 */
export class GameEngine {
  state: GameState;
  readonly events = new EventBus<EngineEvents>();
  /** Fournisseur des succès persistants (profil). */
  hasAchievement: (id: string) => boolean = () => false;
  unlockAchievement: (id: string) => boolean = () => false;
  endingsFound: () => number = () => 0;

  constructor(public readonly content: GameContent, state?: GameState) {
    this.state = state ?? GameEngine.newState(content);
  }

  static newState(content: GameContent): GameState {
    const spawn = content.rooms[content.start.room]?.spawns[content.start.spawn];
    return {
      version: SAVE_VERSION,
      room: content.start.room,
      pos: { x: spawn?.x ?? 960, y: spawn?.y ?? 900 },
      facing: spawn?.facing ?? 'front',
      inventory: [],
      everHad: [],
      flags: {},
      counters: {},
      gauges: { ...content.initialGauges },
      stats: {
        meetings: 0,
        documentsExamined: 0,
        validations: 0,
        initiatives: 0,
        interactions: 0,
        wrongCombos: 0,
        hintsUsed: 0,
      },
      clock: content.start.clock,
      chapter: content.chapters[0]?.id ?? 'ch1',
      playTimeMs: 0,
      seenChapters: [],
    };
  }

  reset(state?: GameState): void {
    this.state = state ?? GameEngine.newState(this.content);
    this.events.emit('change', { reason: 'reset' });
  }

  // -- Conditions ------------------------------------------------------------

  check(cond: Condition | undefined): boolean {
    return evaluate(cond, { state: this.state, hasAchievement: this.hasAchievement, endingsFound: this.endingsFound });
  }

  /** Retourne la première règle applicable d'une réponse. */
  resolve(response: Response | undefined): Rule | undefined {
    if (response === undefined) return undefined;
    if (typeof response === 'string') return { say: response };
    return response.find((r) => this.check(r.if));
  }

  /** Transforme une règle en séquence d'effets (répliques comprises). */
  ruleToEffects(rule: Rule, cycleKey?: string): Effect[] {
    const out: Effect[] = [];
    const lines: Line[] = [];
    if (rule.say !== undefined) {
      const arr = Array.isArray(rule.say) ? rule.say : [rule.say];
      for (const t of arr) lines.push({ who: 'eric', text: t, expr: rule.expr });
    }
    if (rule.cycle && rule.cycle.length) {
      const key = `cycle:${cycleKey ?? rule.cycle[0]}`;
      const n = this.state.counters[key] ?? 0;
      this.state.counters[key] = n + 1;
      lines.push({ who: 'eric', text: rule.cycle[n % rule.cycle.length]!, expr: rule.expr });
    }
    if (rule.lines) lines.push(...rule.lines);
    if (lines.length) out.push({ type: 'say', lines });
    if (rule.effects) out.push(...rule.effects);
    return out;
  }

  // -- Effets d'état ---------------------------------------------------------

  /** Applique un effet d'état. Retourne false si l'effet est un effet de présentation. */
  applyState(effect: Effect): boolean {
    const s = this.state;
    switch (effect.type) {
      case 'flag': {
        const v = effect.value ?? true;
        s.flags[effect.flag] = v;
        this.events.emit('flag', { flag: effect.flag, value: v });
        break;
      }
      case 'give':
        this.addItem(effect.item, !!effect.silent);
        break;
      case 'take':
        this.removeItem(effect.item);
        break;
      case 'gauge':
        this.changeGauge(effect.gauge, effect.delta);
        break;
      case 'stat':
        this.addStat(effect.stat, effect.delta ?? 1);
        break;
      case 'counter':
        if (effect.set !== undefined) s.counters[effect.counter] = effect.set;
        else s.counters[effect.counter] = (s.counters[effect.counter] ?? 0) + (effect.delta ?? 1);
        break;
      case 'time':
        s.clock += effect.minutes;
        break;
      case 'achievement':
        if (this.unlockAchievement(effect.id)) this.events.emit('achievement', { id: effect.id });
        break;
      case 'chapter':
        s.chapter = effect.id;
        break;
      default:
        return false;
    }
    this.events.emit('change', { reason: effect.type });
    return true;
  }

  addItem(item: string, silent = false): void {
    if (!this.content.items[item]) throw new Error(`Objet inconnu : ${item}`);
    if (this.state.inventory.includes(item)) return;
    this.state.inventory.push(item);
    if (!this.state.everHad.includes(item)) this.state.everHad.push(item);
    this.events.emit('itemAdded', { item, silent });
  }

  removeItem(item: string): void {
    const i = this.state.inventory.indexOf(item);
    if (i >= 0) {
      this.state.inventory.splice(i, 1);
      this.events.emit('itemRemoved', { item });
    }
  }

  changeGauge(g: GaugeId, delta: number): void {
    const v = Math.max(0, Math.min(100, this.state.gauges[g] + delta));
    const real = v - this.state.gauges[g];
    this.state.gauges[g] = v;
    if (real !== 0) this.events.emit('gauge', { gauge: g, delta: real, value: v });
  }

  addStat(stat: StatId, delta = 1): void {
    this.state.stats[stat] += delta;
  }

  /** Débloque les succès automatiques dont la condition est remplie. */
  checkAutoAchievements(): string[] {
    const out: string[] = [];
    for (const a of Object.values(this.content.achievements)) {
      if (!a.auto || this.hasAchievement(a.id)) continue;
      if (this.check(a.auto) && this.unlockAchievement(a.id)) {
        out.push(a.id);
        this.events.emit('achievement', { id: a.id });
      }
    }
    return out;
  }

  /** Entrée dans une pièce (état uniquement). */
  enterRoom(room: string, spawn?: string): void {
    const def = this.content.rooms[room];
    if (!def) throw new Error(`Pièce inconnue : ${room}`);
    const sp = (spawn && def.spawns[spawn]) || Object.values(def.spawns)[0];
    this.state.room = room;
    if (sp) {
      this.state.pos = { x: sp.x, y: sp.y };
      this.state.facing = sp.facing ?? 'front';
    }
    this.state.flags[`visited:${room}`] = true;
    this.events.emit('change', { reason: 'room' });
  }

  /** Effets d'entrée de pièce : toutes les règles applicables (et non seulement la première). */
  roomEnterEffects(room: string): import('../types').Effect[] {
    const def = this.content.rooms[room];
    const out: import('../types').Effect[] = [];
    for (const r of def?.onEnter ?? []) if (this.check(r.if)) out.push(...this.ruleToEffects(r, `enter:${room}`));
    return out;
  }

  flag(name: string): boolean {
    return !!this.state.flags[name];
  }

  /** Heure affichée « 17 h 29 ». */
  clockLabel(): string {
    const m = ((this.state.clock % 1440) + 1440) % 1440;
    const h = Math.floor(m / 60);
    const mm = String(m % 60).padStart(2, '0');
    return `${h} h ${mm}`;
  }
}
