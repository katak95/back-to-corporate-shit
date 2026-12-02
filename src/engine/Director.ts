import type { Effect, Line } from '../types';
import type { ChoiceView } from './DialogueEngine';
import { DialogueEngine } from './DialogueEngine';
import type { GameEngine } from './GameEngine';

/**
 * Interface que la couche de présentation (Phaser + DOM, ou un stub de test)
 * doit implémenter. Toutes les méthodes asynchrones se résolvent lorsque
 * l'action est terminée à l'écran.
 */
export interface Presenter {
  say(lines: Line[]): Promise<void>;
  dialogueOpen(npc: string): void;
  dialogueChoose(choices: ChoiceView[]): Promise<number>;
  dialogueClose(): void;
  openPuzzle(id: string): Promise<void>;
  gotoRoom(room: string, spawn?: string): Promise<void>;
  showEnding(id: string): Promise<void>;
  playAnim(id: string): Promise<void>;
  chapterCard(id: string): Promise<void>;
  sfx(id: string): void;
  music(id: string): void;
  notify(text: string): void;
  checkpoint(label: string): void;
  wait(ms: number): Promise<void>;
}

const DEFERRED_IN_DIALOGUE = new Set<Effect['type']>(['puzzle', 'goto', 'ending', 'dialogue', 'chapter']);

/**
 * Orchestrateur : exécute séquentiellement une liste d'effets, applique
 * l'état via le GameEngine et délègue l'affichage au Presenter.
 */
export class Director {
  readonly dialogue: DialogueEngine;
  private depth = 0;
  /** Une fin a été déclenchée : on interrompt les effets restants. */
  private halted = false;
  inDialogue = false;

  constructor(private readonly engine: GameEngine, public presenter: Presenter) {
    this.dialogue = new DialogueEngine(engine);
  }

  get busy(): boolean {
    return this.depth > 0;
  }

  async run(effects: Effect[], deferred?: Effect[]): Promise<void> {
    this.depth++;
    try {
      for (const e of effects) {
        if (this.halted) break;
        if (deferred && DEFERRED_IN_DIALOGUE.has(e.type)) {
          deferred.push(e);
          continue;
        }
        await this.exec(e);
      }
    } finally {
      this.depth--;
      if (this.depth === 0) this.halted = false;
    }
  }

  private async exec(e: Effect): Promise<void> {
    if (this.engine.applyState(e)) {
      if (e.type === 'give' && !e.silent) this.presenter.sfx('pickup');
      if (e.type === 'chapter') await this.presenter.chapterCard(e.id);
      return;
    }
    const p = this.presenter;
    switch (e.type) {
      case 'say':
        await p.say(e.lines);
        break;
      case 'dialogue':
        await this.runDialogue(e.id);
        break;
      case 'puzzle':
        await p.openPuzzle(e.id);
        break;
      case 'goto':
        await p.gotoRoom(e.room, e.spawn);
        break;
      case 'ending':
        this.engine.state.endingReached = e.id;
        this.halted = true;
        await p.showEnding(e.id);
        break;
      case 'anim':
        await p.playAnim(e.id);
        break;
      case 'sfx':
        p.sfx(e.id);
        break;
      case 'music':
        p.music(e.id);
        break;
      case 'notify':
        p.notify(e.text);
        break;
      case 'checkpoint':
        p.checkpoint(e.label);
        break;
      case 'wait':
        await p.wait(e.ms);
        break;
      default:
        break;
    }
  }

  async runDialogue(id: string): Promise<void> {
    const def = this.engine.content.dialogues[id];
    if (!def) throw new Error(`Dialogue inconnu : ${id}`);
    const deferred: Effect[] = [];
    this.inDialogue = true;
    this.presenter.dialogueOpen(def.npc);
    try {
      let step = this.dialogue.begin(id);
      while (!step.ended) {
        if (step.lines.length) await this.presenter.say(step.lines);
        await this.run(step.effects, deferred);
        const choices = this.dialogue.refreshChoices();
        if (!choices.length) {
          step = this.dialogue.advance();
          continue;
        }
        const idx = await this.presenter.dialogueChoose(choices);
        const r = this.dialogue.choose(idx);
        await this.run(r.effects, deferred);
        step = r.step;
      }
    } finally {
      this.dialogue.end();
      this.inDialogue = false;
      this.presenter.dialogueClose();
    }
    await this.run(deferred);
  }
}
