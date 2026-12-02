import type { DialogueChoice, DialogueDef, DialogueNode, Effect, Line } from '../types';
import type { GameEngine } from './GameEngine';

export interface ChoiceView {
  /** Index dans le nœud (stable). */
  index: number;
  text: string;
  /** Déjà choisi au moins une fois. */
  seen: boolean;
}

export interface DialogueStep {
  node: string;
  lines: Line[];
  /** Effets du nœud, à appliquer AVANT d'afficher les choix. */
  effects: Effect[];
  choices: ChoiceView[];
  ended: boolean;
}

/**
 * Moteur de dialogues à embranchements. Purement logique : il calcule les
 * étapes, la couche de présentation se charge de l'affichage.
 */
export class DialogueEngine {
  private def?: DialogueDef;
  private nodeId = '';

  constructor(private readonly engine: GameEngine) {}

  get active(): boolean {
    return !!this.def;
  }

  get dialogueId(): string | undefined {
    return this.def?.id;
  }

  begin(id: string): DialogueStep {
    const def = this.engine.content.dialogues[id];
    if (!def) throw new Error(`Dialogue inconnu : ${id}`);
    this.def = def;
    this.engine.state.counters[`talk:${id}`] = (this.engine.state.counters[`talk:${id}`] ?? 0) + 1;
    return this.enter(def.start);
  }

  choose(index: number): { effects: Effect[]; step: DialogueStep } {
    const node = this.node();
    const choice = node.choices?.[index];
    if (!choice || !this.choiceAvailable(choice, index)) throw new Error(`Choix invalide ${index} dans ${this.nodeId}`);
    this.engine.state.flags[this.seenKey(this.nodeId, index)] = true;
    const echo: Effect = { type: 'say', lines: [{ who: 'eric', text: choice.text }] };
    const effects: Effect[] = [echo, ...(choice.effects ?? [])];
    return { effects, step: this.enter(choice.next) };
  }

  /** Avance sur un nœud sans choix (bouton « suite »). */
  advance(): DialogueStep {
    const node = this.node();
    return this.enter(node.next ?? 'end');
  }

  end(): void {
    this.def = undefined;
    this.nodeId = '';
  }

  private enter(nodeId: string): DialogueStep {
    if (nodeId === 'end' || !this.def) {
      this.end();
      return { node: 'end', lines: [], effects: [], choices: [], ended: true };
    }
    let id = nodeId;
    // Redirections conditionnelles (max 10 sauts pour éviter les boucles)
    for (let i = 0; i < 10; i++) {
      const n = this.def.nodes[id];
      if (!n) throw new Error(`Nœud inconnu ${id} dans ${this.def.id}`);
      const r = n.redirect?.find((x) => this.engine.check(x.if));
      if (!r) break;
      id = r.to;
      if (id === 'end') return this.enter('end');
    }
    this.nodeId = id;
    const n = this.node();
    return {
      node: id,
      lines: n.lines ?? [],
      effects: n.effects ?? [],
      choices: this.choices(n),
      ended: false,
    };
  }

  /** Les choix sont recalculés après l'application des effets du nœud. */
  refreshChoices(): ChoiceView[] {
    return this.def ? this.choices(this.node()) : [];
  }

  private choices(n: DialogueNode): ChoiceView[] {
    const out: ChoiceView[] = [];
    (n.choices ?? []).forEach((c, index) => {
      if (this.choiceAvailable(c, index)) {
        out.push({ index, text: c.text, seen: !!this.engine.state.flags[this.seenKey(this.nodeId, index)] });
      }
    });
    return out;
  }

  private choiceAvailable(c: DialogueChoice, index: number): boolean {
    if (!this.engine.check(c.if)) return false;
    if (c.once && this.engine.state.flags[this.seenKey(this.nodeId, index)]) return false;
    return true;
  }

  private node(): DialogueNode {
    const n = this.def?.nodes[this.nodeId];
    if (!n) throw new Error(`Aucun nœud actif (${this.nodeId})`);
    return n;
  }

  private seenKey(node: string, index: number): string {
    return `seen:${this.def?.id}:${node}:${index}`;
  }
}
