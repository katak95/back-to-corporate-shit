import type { CharacterDef, CodirPuzzle, Effect, ItemDef, KeypadPuzzle, PuzzleDef, QuizPuzzle, SlotPuzzle } from '../types';
import type { PuzzleEngine } from '../engine/PuzzleEngine';
import { assetUrlSync } from '../art/registry';
import { h } from './dom';

export interface PuzzleDeps {
  puzzles: PuzzleEngine;
  defs: Record<string, PuzzleDef>;
  run(effects: Effect[]): Promise<void>;
  inventory(): string[];
  items: Record<string, ItemDef>;
  characters: Record<string, CharacterDef>;
  sfx(id: string): void;
}

/**
 * Interfaces des énigmes. Chaque énigme s'ouvre dans une fenêtre modale,
 * peut être quittée à tout moment (la progression est conservée) et ne
 * bloque jamais la partie.
 */
export class PuzzleUI {
  private root: HTMLElement;

  constructor(parent: HTMLElement, private readonly d: PuzzleDeps) {
    this.root = h('div', { class: 'modal-layer puzzle-layer hidden', id: 'puzzle' });
    parent.append(this.root);
  }

  get open(): boolean {
    return !this.root.classList.contains('hidden');
  }

  async show(id: string): Promise<void> {
    const p = this.d.puzzles;
    const def = this.d.defs[id];
    if (!def) throw new Error(`Énigme inconnue : ${id}`);
    switch (def.type) {
      case 'keypad':
        return this.keypad(p.get(id, 'keypad'));
      case 'quiz':
        return this.quiz(p.get(id, 'quiz'));
      case 'slots':
        return this.slots(p.get(id, 'slots'));
      case 'codir':
        return this.codir(p.get(id, 'codir'));
      default:
        return undefined;
    }
  }

  private mount(cls: string, ...children: (Node | string)[]): HTMLElement {
    const card = h('div', { class: `puzzle-card ${cls}`, role: 'dialog', 'aria-modal': 'true' }, ...children);
    this.root.replaceChildren(card);
    this.root.classList.remove('hidden');
    return card;
  }

  private close(): void {
    this.root.classList.add('hidden');
    this.root.replaceChildren();
  }

  private portrait(who: string): HTMLElement {
    const c = this.d.characters[who];
    return c?.portrait ? h('img', { class: 'pz-portrait', src: assetUrlSync(c.portrait), alt: c.name }) : h('span');
  }

  // ------------------------------------------------------------------ Pavé numérique
  private keypad(p: KeypadPuzzle): Promise<void> {
    return new Promise<void>((resolve) => {
      let code = '';
      const display = h('div', { class: 'kp-display', 'aria-live': 'polite' });
      const msg = h('div', { class: 'kp-msg' });
      const render = () => {
        display.textContent = code.padEnd(p.digits, '·').split('').join(' ');
      };
      let finished = false;
      // Ferme la modale, joue les effets de la résolution, PUIS rend la main.
      const done = async (effects: Effect[] = []) => {
        if (finished) return;
        finished = true;
        window.removeEventListener('keydown', onKey);
        this.close();
        await this.d.run(effects);
        resolve();
      };
      const submit = async () => {
        if (!code) return;
        const r = this.d.puzzles.keypad(p.id, code);
        const solved = this.d.puzzles.isSolved(p.id);
        code = '';
        render();
        if (!r.matched) {
          this.d.sfx('wrong');
          msg.textContent = r.message ?? '';
          card.classList.remove('shake');
          void card.offsetWidth;
          card.classList.add('shake');
          return;
        }
        msg.textContent = '';
        if (r.closes || solved) {
          await done(r.effects);
        } else {
          await this.d.run(r.effects);
        }
      };
      const press = (k: string) => {
        this.d.sfx('keypad');
        if (k === 'C') code = '';
        else if (k === 'OK') void submit();
        else if (code.length < p.digits) code += k;
        render();
      };
      const onKey = (e: KeyboardEvent) => {
        if (/^[0-9]$/.test(e.key)) press(e.key);
        else if (e.key === 'Enter') press('OK');
        else if (e.key === 'Backspace') {
          code = code.slice(0, -1);
          render();
        } else if (e.key === 'Escape') void done();
      };
      window.addEventListener('keydown', onKey);
      const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
      const pad = h('div', { class: 'kp-keys' }, ...keys.map((k) => h('button', { class: `kp-key${k === 'OK' ? ' ok' : ''}`, 'data-key': k, onclick: () => press(k) }, k)));
      const card = this.mount(
        `keypad ${p.id}`,
        h('div', { class: 'pz-title' }, p.title),
        h('div', { class: 'pz-prompt' }, p.prompt),
        display,
        pad,
        msg,
        h('button', { class: 'pz-close', onclick: () => void done() }, 'Raccrocher / fermer'),
      );
      render();
    });
  }

  // ------------------------------------------------------------------ Quiz
  private quiz(p: QuizPuzzle): Promise<void> {
    return new Promise<void>((resolve) => {
      const body = h('div', { class: 'quiz-body' });
      const close = () => {
        this.close();
        resolve();
      };
      const header = h('div', { class: 'pz-head' }, this.portrait(p.host), h('div', {}, h('div', { class: 'pz-title' }, p.title), h('div', { class: 'pz-prompt' }, p.intro)));
      this.mount(`quiz ${p.id}`, header, body, h('button', { class: 'pz-close', onclick: close }, 'Quitter (progression conservée)'));
      const showQuestion = () => {
        const q = this.d.puzzles.quizQuestion(p.id);
        if (!q) {
          close();
          return;
        }
        const n = this.d.puzzles.quizProgress(p.id);
        const fb = h('div', { class: 'quiz-feedback', 'aria-live': 'polite' });
        body.replaceChildren(
          h('div', { class: 'quiz-progress' }, `Question ${n + 1} / ${p.questions.length}`),
          q.quote ? h('blockquote', { class: 'quiz-quote' }, `« ${q.quote} »`) : '',
          h('div', { class: 'quiz-q' }, q.prompt),
          h(
            'div',
            { class: 'quiz-answers' },
            ...q.answers.map((a, i) =>
              h(
                'button',
                {
                  class: 'answer',
                  onclick: async (e: Event) => {
                    const btn = e.currentTarget as HTMLButtonElement;
                    const r = this.d.puzzles.quizAnswer(p.id, i);
                    fb.textContent = r.feedback;
                    fb.className = `quiz-feedback ${r.correct ? 'ok' : 'ko'}`;
                    if (!r.correct) {
                      this.d.sfx('wrong');
                      btn.disabled = true;
                      btn.classList.add('wrong');
                      await this.d.run(r.effects);
                      return;
                    }
                    this.d.sfx('right');
                    for (const b of body.querySelectorAll<HTMLButtonElement>('.answer')) b.disabled = true;
                    btn.classList.add('right');
                    const next = h('button', { class: 'primary next-q' }, r.done ? 'Terminer le module' : 'Question suivante');
                    body.append(next);
                    next.focus();
                    next.addEventListener('click', async () => {
                      if (r.done) {
                        const outroFx = this.d.run(r.effects);
                        body.replaceChildren(h('div', { class: 'quiz-outro' }, p.outro), h('button', { class: 'primary', id: 'quiz-finish', onclick: async () => { await outroFx; this.close(); resolve(); } }, 'Fermer'));
                        await outroFx;
                      } else showQuestion();
                    });
                  },
                },
                a.text,
              ),
            ),
          ),
          fb,
        );
      };
      showQuestion();
    });
  }

  // ------------------------------------------------------------------ Emplacements
  private slots(p: SlotPuzzle): Promise<void> {
    return new Promise<void>((resolve) => {
      const values: Record<string, string> = {};
      let solving = false;
      const fb = h('ul', { class: 'slots-feedback', 'aria-live': 'polite' });
      const close = () => {
        this.close();
        resolve();
      };
      const rows = p.slots.map((s) => {
        const sel = h('select', { 'data-slot': s.id, onchange: (e: Event) => (values[s.id] = (e.target as HTMLSelectElement).value) }, h('option', { value: '' }, '— choisir —'), ...s.options.map((o) => h('option', { value: o }, o)));
        return h('label', { class: 'slot-row' }, h('span', {}, s.label), sel);
      });
      this.mount(
        `slots-puzzle ${p.id}`,
        h('div', { class: 'pz-title' }, p.title),
        h('div', { class: 'pz-prompt' }, p.intro),
        h('div', { class: 'org-sheet' }, ...rows),
        fb,
        h(
          'div',
          { class: 'pz-actions' },
          h(
            'button',
            {
              class: 'primary',
              id: 'slots-validate',
              onclick: async (e: Event) => {
                if (solving) return;
                const r = this.d.puzzles.slots(p.id, values);
                fb.replaceChildren(...r.feedback.map((f) => h('li', { class: r.ok ? 'ok' : 'ko' }, f)));
                if (r.ok) {
                  solving = true;
                  (e.currentTarget as HTMLButtonElement).disabled = true;
                  this.d.sfx('right');
                  window.setTimeout(async () => {
                    this.close();
                    await this.d.run(r.effects);
                    resolve();
                  }, 900);
                } else this.d.sfx('wrong');
              },
            },
            'Valider la version corrigée',
          ),
          h('button', { class: 'pz-close', onclick: close }, 'Plus tard'),
        ),
      );
    });
  }

  // ------------------------------------------------------------------ CODIR
  private codir(p: CodirPuzzle): Promise<void> {
    return new Promise<void>((resolve) => {
      const pz = this.d.puzzles;
      const objection = h('div', { class: 'codir-objection' });
      const log = h('div', { class: 'codir-log', 'aria-live': 'polite' });
      const zone = h('div', { class: 'codir-zone' });
      const progress = h('div', { class: 'codir-progress' });
      const close = () => {
        this.close();
        resolve();
      };
      const addLog = (who: string, text: string, ok?: boolean) => {
        const c = this.d.characters[who];
        log.prepend(h('div', { class: `codir-entry ${ok === undefined ? '' : ok ? 'ok' : 'ko'}` }, h('b', { style: `color:${c?.color ?? '#fff'}` }, `${c?.name ?? who} : `), text));
      };
      const render = () => {
        const st = pz.codirState(p.id);
        const cur = pz.codirCurrentObjection(p.id);
        const c = this.d.characters[cur.speaker];
        objection.replaceChildren(this.portrait(cur.speaker), h('div', {}, h('div', { class: 'who', style: `color:${c?.color ?? '#fff'}` }, c?.name ?? ''), h('div', { class: 'what' }, cur.text)));
        const total = p.steps.length + 2;
        const done = (st.opened ? 1 : 0) + st.step;
        progress.replaceChildren(h('span', {}, `Validation : ${done} / ${total}`), h('span', { class: 'bar' }, h('span', { class: 'fill', style: `width:${(done / total) * 100}%` })));
        const extra = pz.codirPendingExtra(p.id);
        if (extra) {
          zone.replaceChildren(
            h('div', { class: 'zone-title' }, 'Répondre à l’objection'),
            ...extra.options.map((o, i) =>
              h(
                'button',
                {
                  class: 'answer',
                  onclick: async () => {
                    const r = pz.codirAnswerExtra(p.id, i);
                    addLog(r.speaker, r.text, r.ok);
                    this.d.sfx(r.ok ? 'right' : 'wrong');
                    await this.d.run(r.effects);
                    render();
                  },
                },
                o,
              ),
            ),
          );
          return;
        }
        const inv = this.d.inventory();
        zone.replaceChildren(
          h('div', { class: 'zone-title' }, st.opened ? 'Présenter une pièce justificative' : 'Projeter votre support'),
          h(
            'div',
            { class: 'codir-items' },
            ...inv.map((id) => {
              const it = this.d.items[id]!;
              return h(
                'button',
                {
                  class: 'codir-item',
                  'data-item': id,
                  title: it.name,
                  onclick: async () => {
                    const r = pz.codirPresent(p.id, id);
                    addLog('eric', `[présente : ${it.name}]`);
                    addLog(r.speaker, r.text, r.ok);
                    this.d.sfx(r.ok ? 'right' : 'wrong');
                    if (r.solved) {
                      this.d.sfx('stamp');
                      this.close();
                      await this.d.run(r.effects);
                      resolve();
                      return;
                    }
                    await this.d.run(r.effects);
                    render();
                  },
                },
                h('img', { src: assetUrlSync(it.icon), alt: '' }),
                h('span', {}, it.name),
              );
            }),
          ),
        );
      };
      this.mount(
        `codir-puzzle ${p.id}`,
        h('div', { class: 'pz-title' }, p.title),
        progress,
        objection,
        zone,
        h('div', { class: 'codir-log-wrap' }, h('div', { class: 'zone-title' }, 'Compte rendu en direct'), log),
        h('button', { class: 'pz-close', onclick: close }, 'Demander une pause (progression conservée)'),
      );
      render();
    });
  }
}
