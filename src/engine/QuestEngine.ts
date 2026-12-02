import type { QuestDef, QuestStep } from '../types';
import type { GameEngine } from './GameEngine';

export interface QuestView {
  quest: QuestDef;
  done: boolean;
  steps: { step: QuestStep; done: boolean }[];
}

/**
 * Journal de quêtes et indices progressifs (3 niveaux par étape).
 */
export class QuestEngine {
  constructor(private readonly engine: GameEngine) {}

  journal(): QuestView[] {
    return this.engine.content.quests
      .filter((q) => this.engine.check(q.visibleIf))
      .map((quest) => {
        const steps = quest.steps
          .filter((s) => this.engine.check(s.visibleIf) || this.engine.check(s.doneIf))
          .map((step) => ({ step, done: this.engine.check(step.doneIf) }));
        return { quest, steps, done: steps.length > 0 && steps.every((s) => s.done) && quest.steps.every((s) => this.engine.check(s.doneIf)) };
      });
  }

  /** Étape actuellement prioritaire (première étape visible non terminée). */
  currentStep(): { quest: QuestDef; step: QuestStep } | undefined {
    for (const q of this.journal()) {
      if (q.done) continue;
      const s = q.steps.find((x) => !x.done);
      if (s) return { quest: q.quest, step: s.step };
    }
    return undefined;
  }

  /** Renvoie l'indice suivant (de plus en plus précis) pour l'étape courante. */
  nextHint(): { text: string; level: number; quest: string } | undefined {
    const cur = this.currentStep();
    if (!cur) return undefined;
    const key = `hint:${cur.step.id}`;
    const lvl = Math.min(this.engine.state.counters[key] ?? 0, 2);
    this.engine.state.counters[key] = lvl + 1;
    this.engine.addStat('hintsUsed');
    return { text: cur.step.hints[lvl] ?? cur.step.hints[0], level: lvl + 1, quest: cur.quest.title };
  }
}
