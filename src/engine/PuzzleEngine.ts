import type {
  CodirPuzzle,
  Effect,
  KeypadPuzzle,
  PuzzleDef,
  QuizPuzzle,
  Rule,
  SlotPuzzle,
} from '../types';
import type { GameEngine } from './GameEngine';

export interface KeypadResult {
  matched: boolean;
  effects: Effect[];
  closes: boolean;
  message?: string;
}

export interface QuizAnswerResult {
  correct: boolean;
  feedback: string;
  done: boolean;
}

export interface SlotResult {
  ok: boolean;
  feedback: string[];
}

export interface CodirResult {
  ok: boolean;
  speaker: string;
  text: string;
  /** Objection supplémentaire déclenchée par l'erreur. */
  extra?: CodirExtraView;
  solved: boolean;
}

export interface CodirExtraView {
  index: number;
  speaker: string;
  text: string;
  options: string[];
}

/**
 * Logique des énigmes « spéciales » : pavés numériques, quiz, déduction par
 * emplacements, et la présentation au CODIR. Aucune UI ici.
 */
export class PuzzleEngine {
  constructor(private readonly engine: GameEngine) {}

  get<T extends PuzzleDef['type']>(id: string, type: T): Extract<PuzzleDef, { type: T }> {
    const p = this.engine.content.puzzles[id];
    if (!p) throw new Error(`Énigme inconnue : ${id}`);
    if (p.type !== type) throw new Error(`L'énigme ${id} n'est pas de type ${type}`);
    return p as Extract<PuzzleDef, { type: T }>;
  }

  isSolved(id: string): boolean {
    return this.engine.flag(`solved:${id}`);
  }

  private solvedEffects(p: PuzzleDef, extra: Effect[] = []): Effect[] {
    return [{ type: 'flag', flag: `solved:${p.id}` }, ...extra];
  }

  private ruleEffects(rules: Rule[]): Effect[] {
    const r = this.engine.resolve(rules);
    return r ? this.engine.ruleToEffects(r) : [];
  }

  // -- Pavé numérique ----------------------------------------------------------

  keypad(id: string, code: string): KeypadResult {
    const p: KeypadPuzzle = this.get(id, 'keypad');
    const entry = p.entries.find((e) => e.code === code);
    if (!entry) {
      const n = this.bump(`wrong:${id}`);
      return { matched: false, effects: [], closes: false, message: p.wrong[n % p.wrong.length] };
    }
    let effects = this.ruleEffects(entry.rule);
    if (p.solveCode === code && !this.isSolved(id)) effects = this.solvedEffects(p, [...effects, ...(p.onSolve ?? [])]);
    return { matched: true, effects, closes: !!entry.closes };
  }

  // -- Quiz -------------------------------------------------------------------

  quizProgress(id: string): number {
    return this.engine.state.counters[`quiz:${id}`] ?? 0;
  }

  quizQuestion(id: string): QuizPuzzle['questions'][number] | undefined {
    const p: QuizPuzzle = this.get(id, 'quiz');
    return p.questions[this.quizProgress(id)];
  }

  quizAnswer(id: string, answerIndex: number): QuizAnswerResult & { effects: Effect[] } {
    const p: QuizPuzzle = this.get(id, 'quiz');
    const qi = this.quizProgress(id);
    const q = p.questions[qi];
    const a = q?.answers[answerIndex];
    if (!q || !a) throw new Error(`Réponse invalide ${answerIndex} au quiz ${id}`);
    if (!a.correct) {
      this.bump(`quizWrong:${id}`);
      return { correct: false, feedback: a.feedback, done: false, effects: p.onWrong ?? [] };
    }
    this.engine.state.counters[`quiz:${id}`] = qi + 1;
    const done = qi + 1 >= p.questions.length;
    return { correct: true, feedback: a.feedback, done, effects: done ? this.solvedEffects(p, p.onSolve) : [] };
  }

  resetQuiz(id: string): void {
    this.engine.state.counters[`quiz:${id}`] = 0;
  }

  // -- Emplacements (déduction) -------------------------------------------------

  slots(id: string, values: Record<string, string>): SlotResult & { effects: Effect[] } {
    const p: SlotPuzzle = this.get(id, 'slots');
    const feedback: string[] = [];
    for (const s of p.slots) {
      const v = values[s.id];
      if (v !== s.answer) {
        const fb = v ? p.feedback[`${s.id}:${v}`] : undefined;
        feedback.push(fb ?? `${s.label} : ${p.genericWrong}`);
      }
    }
    if (feedback.length) {
      this.bump(`slotsWrong:${id}`);
      return { ok: false, feedback, effects: [] };
    }
    return { ok: true, feedback: [p.success], effects: this.solvedEffects(p, p.onSolve) };
  }

  // -- CODIR --------------------------------------------------------------------

  codirState(id: string): { opened: boolean; step: number; pendingExtra: number } {
    const c = this.engine.state.counters;
    return {
      opened: (c[`codir:${id}:opened`] ?? 0) > 0,
      step: c[`codir:${id}:step`] ?? 0,
      pendingExtra: c[`codir:${id}:extra`] ?? -1,
    };
  }

  codirCurrentObjection(id: string): { speaker: string; text: string } {
    const p: CodirPuzzle = this.get(id, 'codir');
    const st = this.codirState(id);
    if (st.pendingExtra >= 0) {
      const e = p.extra[st.pendingExtra]!;
      return { speaker: e.speaker, text: e.text };
    }
    if (!st.opened) return { speaker: 'codir_president', text: p.intro };
    const step = p.steps[st.step];
    if (step) return { speaker: step.speaker, text: step.objection };
    return { speaker: 'codir_president', text: 'Bien. Il ne nous manque plus que le document à valider formellement.' };
  }

  codirPendingExtra(id: string): CodirExtraView | undefined {
    const p: CodirPuzzle = this.get(id, 'codir');
    const st = this.codirState(id);
    if (st.pendingExtra < 0) return undefined;
    const e = p.extra[st.pendingExtra]!;
    return { index: st.pendingExtra, speaker: e.speaker, text: e.text, options: e.options.map((o) => o.text) };
  }

  codirPresent(id: string, item: string): CodirResult & { effects: Effect[] } {
    const p: CodirPuzzle = this.get(id, 'codir');
    const st = this.codirState(id);
    const c = this.engine.state.counters;
    if (st.pendingExtra >= 0) {
      return { ok: false, speaker: 'codir_president', text: "Répondez d'abord à l'objection en cours, je vous prie.", solved: false, effects: [] };
    }
    const fail = (speaker: string, text: string) => this.codirError(p, speaker, text);

    if (!st.opened) {
      if (item === p.opening.item) {
        c[`codir:${id}:opened`] = 1;
        return { ok: true, speaker: 'codir_president', text: p.opening.success, solved: false, effects: [] };
      }
      if (item === p.closing.item) return fail('codir_president', p.closing.tooEarly);
      return fail('codir_president', p.opening.tooEarly);
    }
    const step = p.steps[st.step];
    if (step) {
      if (step.accept.includes(item)) {
        c[`codir:${id}:step`] = st.step + 1;
        return { ok: true, speaker: step.speaker, text: step.success, solved: false, effects: [{ type: 'gauge', gauge: 'compliance', delta: 4 }] };
      }
      const reaction = step.reactions[item];
      if (reaction) return fail(step.speaker, reaction);
      if (item === p.closing.item) return fail('codir_president', p.closing.tooEarly);
      const n = this.bump(`codirWrong:${id}`);
      return fail(step.speaker, p.genericWrong[n % p.genericWrong.length]!);
    }
    // Clôture
    if (item !== p.closing.item) {
      const n = this.bump(`codirWrong:${id}`);
      return fail('codir_president', p.genericWrong[n % p.genericWrong.length]!);
    }
    const missing = p.closing.requires.filter((r) => !this.engine.state.inventory.includes(r));
    if (missing.length) return { ok: false, speaker: 'codir_president', text: p.closing.missing, solved: false, effects: [] };
    return { ok: true, speaker: 'codir_president', text: p.closing.success, solved: true, effects: this.solvedEffects(p, p.onSolve) };
  }

  codirAnswerExtra(id: string, option: number): { ok: boolean; speaker: string; text: string; effects: Effect[] } {
    const p: CodirPuzzle = this.get(id, 'codir');
    const st = this.codirState(id);
    const e = p.extra[st.pendingExtra];
    const o = e?.options[option];
    if (!e || !o) throw new Error('Aucune objection supplémentaire en cours');
    if (o.correct) {
      this.engine.state.counters[`codir:${id}:extra`] = -1;
      return { ok: true, speaker: e.speaker, text: o.reply, effects: [{ type: 'gauge', gauge: 'acronyms', delta: 3 }] };
    }
    return { ok: false, speaker: e.speaker, text: o.reply, effects: [{ type: 'time', minutes: 2 }] };
  }

  private codirError(p: CodirPuzzle, speaker: string, text: string): CodirResult & { effects: Effect[] } {
    const n = this.bump(`codirErrors:${p.id}`);
    const idx = n % p.extra.length;
    this.engine.state.counters[`codir:${p.id}:extra`] = idx;
    const e = p.extra[idx]!;
    return {
      ok: false,
      speaker,
      text,
      solved: false,
      extra: { index: idx, speaker: e.speaker, text: e.text, options: e.options.map((o) => o.text) },
      effects: [
        { type: 'time', minutes: 3 },
        { type: 'gauge', gauge: 'meetingTolerance', delta: 2 },
      ],
    };
  }

  private bump(key: string): number {
    const n = this.engine.state.counters[key] ?? 0;
    this.engine.state.counters[key] = n + 1;
    return n;
  }
}
