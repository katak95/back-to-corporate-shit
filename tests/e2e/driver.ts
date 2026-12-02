import { expect, type Page } from '@playwright/test';

/**
 * Pilote de bout en bout : déclenche les actions du joueur via l'API de test
 * (`window.__EFE__`, active avec ?test=1), puis traverse l'interface réelle :
 * clics sur les répliques, boutons de choix, pavés, quiz, organigramme,
 * CODIR et cartons de chapitre. Aucun raccourci sur la logique de jeu.
 */
export type Step =
  | { op: 'use' | 'look'; id: string; choices?: string[] }
  | { op: 'useItem'; item: string; id: string; choices?: string[] }
  | { op: 'combine'; a: string; b: string };

const KEYPAD_CODES: Record<string, string> = { phone_bureau: '4217', cabinet_code: '1984' };
const CODIR_SEQUENCE = ['ppt_full', 'ppt_full', 'chart_enriched', 'orgchart_fixed', 'hr_cert', 'it_ticket', 'badge_temp', 'b42_stamped'];

interface Probe {
  mode: string;
  busy: boolean;
  dialogue: boolean;
  choices: string[];
  chapterCard: boolean;
  ending: boolean;
  puzzle?: { kind: string; id: string; quizFinish: boolean; nextQ: boolean; extra: boolean };
  errors: string[];
}

export class Driver {
  choiceQueue: string[] = [];
  private codirIdx = 0;
  readonly pageErrors: string[] = [];
  private t0 = Date.now();

  constructor(readonly page: Page, readonly touch = false) {
    page.on('pageerror', (e) => this.pageErrors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') this.pageErrors.push(m.text());
    });
  }

  async open(query = '?test=1'): Promise<void> {
    await this.page.goto(`/${query}`);
    await this.page.waitForSelector('html[data-ready]', { timeout: 30_000 });
    // Réglages réels du jeu : texte instantané, animations réduites (plus rapide, même parcours).
    await this.page.evaluate(() => {
      const app = (window as any).__EFE__.app;
      app.applySettings({ ...app.profile.settings, textSpeed: 'instant', reducedMotion: true, musicVolume: 0, sfxVolume: 0 });
    });
  }

  private async press(selector: string): Promise<void> {
    const loc = this.page.locator(selector).first();
    if (this.touch) await loc.tap();
    else await loc.click();
  }

  probe(): Promise<Probe> {
    return this.page.evaluate(() => {
      const t = (window as any).__EFE__;
      const visible = (sel: string) => {
        const el = document.querySelector(sel);
        return !!el && !el.classList.contains('hidden');
      };
      const card = document.querySelector('#puzzle:not(.hidden) .puzzle-card');
      let puzzle: Probe['puzzle'];
      if (card) {
        const ids = Object.keys(t.app.engine.content.puzzles);
        const id = [...card.classList].find((c) => ids.includes(c)) ?? '';
        const kind = card.classList.contains('keypad') ? 'keypad' : card.classList.contains('quiz') ? 'quiz' : card.classList.contains('slots-puzzle') ? 'slots' : 'codir';
        puzzle = { kind, id, quizFinish: !!card.querySelector('#quiz-finish'), nextQ: !!card.querySelector('.next-q'), extra: !!card.querySelector('.codir-objection + .codir-zone .answer, .codir-zone .answer') };
      }
      return {
        mode: t.mode(),
        busy: t.busy(),
        dialogue: visible('#dialogue'),
        choices: [...document.querySelectorAll('#dialogue .choice')].map((b) => b.textContent ?? ''),
        chapterCard: !!document.querySelector('#screen.chapter-card'),
        ending: !!document.querySelector('#end-restart'),
        puzzle,
        errors: [...t.errors],
      } as Probe;
    });
  }

  /** Fait avancer l'interface jusqu'au retour du contrôle au joueur. */
  async settle(maxSteps = 600): Promise<Probe> {
    let idle = 0;
    for (let i = 0; i < maxSteps; i++) {
      const p = await this.probe();
      expect(p.errors, 'erreurs applicatives').toEqual([]);
      if (p.ending) return p;
      if (p.dialogue && p.choices.length) {
        const want = this.choiceQueue[0];
        let idx = want ? p.choices.findIndex((c) => c.includes(want)) : -1;
        if (idx >= 0) this.choiceQueue.shift();
        else idx = p.choices.length - 1;
        if (process.env.E2E_LOG_CHOICES) {
          console.log(`   choix « ${p.choices[idx]} » parmi ${JSON.stringify(p.choices)}`);
          const r = await this.page.locator('#dialogue .choice').nth(idx).boundingBox();
          console.log(`   position ${JSON.stringify(r)} / fenêtre ${JSON.stringify(this.page.viewportSize())}`);
        }
        await this.press(`#dialogue .choice >> nth=${idx}`);
        idle = 0;
        continue;
      }
      if (p.dialogue) {
        await this.press('#dialogue .panel');
        idle = 0;
        continue;
      }
      if (p.chapterCard) {
        await this.press('#screen');
        continue;
      }
      if (p.puzzle) {
        await this.solve(p.puzzle);
        idle = 0;
        continue;
      }
      if (!p.busy && p.mode === 'play') {
        if (++idle >= 2) return p;
      }
      await this.page.waitForTimeout(60);
    }
    throw new Error(`L'interface ne rend pas la main : ${JSON.stringify(await this.probe())}`);
  }

  private async solve(pz: NonNullable<Probe['puzzle']>): Promise<void> {
    const page = this.page;
    if (pz.kind === 'keypad') {
      for (const d of KEYPAD_CODES[pz.id] ?? '') await this.press(`#puzzle [data-key="${d}"]`);
      await this.press('#puzzle [data-key="OK"]');
      await page.waitForTimeout(150);
      return;
    }
    if (pz.kind === 'quiz') {
      if (pz.quizFinish) return this.press('#quiz-finish');
      if (pz.nextQ) return this.press('#puzzle .next-q');
      const idx = await page.evaluate((id) => (window as any).__EFE__.app.puzzles.quizQuestion(id).answers.findIndex((a: { correct: boolean }) => a.correct), pz.id);
      await this.press(`#puzzle .quiz-answers .answer >> nth=${idx}`);
      return;
    }
    if (pz.kind === 'slots') {
      const answers: [string, string][] = await page.evaluate((id) => (window as any).__EFE__.app.engine.content.puzzles[id].slots.map((s: { id: string; answer: string }) => [s.id, s.answer]), pz.id);
      for (const [slot, value] of answers) await page.selectOption(`#puzzle select[data-slot="${slot}"]`, value);
      await this.press('#slots-validate');
      // Réussite : la fiche reste affichée un instant puis se ferme ; échec : retour expliqué.
      await page.waitForFunction(() => document.querySelector('#puzzle')!.classList.contains('hidden') || !!document.querySelector('.slots-feedback .ko'), undefined, { timeout: 10_000 });
      return;
    }
    // CODIR
    const extra = await page.evaluate((id) => {
      const app = (window as any).__EFE__.app;
      const pending = app.puzzles.codirPendingExtra(id);
      if (!pending) return -1;
      return app.engine.content.puzzles[id].extra[pending.index].options.findIndex((o: { correct: boolean }) => o.correct);
    }, pz.id);
    if (extra >= 0) {
      await this.press(`#puzzle .codir-zone .answer >> nth=${extra}`);
      return;
    }
    const item = CODIR_SEQUENCE[this.codirIdx++];
    if (!item) throw new Error('Séquence CODIR épuisée');
    await this.press(`#puzzle .codir-item[data-item="${item}"]`);
  }

  async step(s: Step): Promise<Probe> {
    await this.settle();
    if (process.env.E2E_LOG) console.log(`[${((Date.now() - this.t0) / 1000).toFixed(1)}s] ${JSON.stringify(s)}`);
    this.choiceQueue = 'choices' in s && s.choices ? [...s.choices] : [];
    await this.page.evaluate((st) => {
      const t = (window as any).__EFE__;
      if (st.op === 'use') void t.use(st.id);
      else if (st.op === 'look') void t.look(st.id);
      else if (st.op === 'useItem') void t.useItem(st.item, st.id);
      else if (st.op === 'combine') void t.combine(st.a, st.b);
    }, s);
    const p = await this.settle();
    this.choiceQueue = [];
    return p;
  }

  async run(steps: Step[]): Promise<Probe> {
    let p = await this.settle();
    for (const s of steps) p = await this.step(s);
    return p;
  }

  state<T = any>(): Promise<T> {
    return this.page.evaluate(() => JSON.parse(JSON.stringify((window as any).__EFE__.state())));
  }

  /** Démarre une nouvelle partie depuis l'écran-titre (intro passée). */
  async newGame(): Promise<void> {
    await this.press('#menu-new');
    const confirm = this.page.locator('#confirm-yes');
    if (await confirm.isVisible().catch(() => false)) await this.press('#confirm-yes');
    await this.press('#intro-skip');
    await this.settle();
  }
}

const u = (id: string, ...choices: string[]): Step => ({ op: 'use', id, choices });
const l = (id: string): Step => ({ op: 'look', id });
const c = (a: string, b: string): Step => ({ op: 'combine', a, b });
const ui = (item: string, id: string, ...choices: string[]): Step => ({ op: 'useItem', item, id, choices });

export const CH1: Step[] = [u('kit'), u('door'), u('postit'), u('mug'), u('drawer'), u('carton'), u('phone'), u('door')];
export const CH2: Step[] = [
  u('door_dsi'), u('gerard', 'Mon badge'), l('poster_cyber'), u('binders', 'PRA'), u('gerard', 'PRA-7'), u('cabinet'),
  c('form_blank', 'pencil'), u('gerard', 'ticket papier'), u('training_pc'), u('gerard'), u('exit'),
  u('elevator'), u('vigile', 'Comment'), u('elevator'),
];
export const CH3: Step[] = [
  u('door_openspace'), u('printer', 'B-42', 'NOTE_REORG', 'FINAL_V12'), c('b42', 'pencil'), u('sophie', 'Qui peut signer', 'tampon'),
  ui('mug', 'sophie'), c('stamp', 'b42_filled'), u('orgchart'), c('orgchart_old', 'pencil'), u('philippe', 'signer'),
  u('marc', 'sortir du bâtiment', 'PowerPoint'), u('bruno', 'conseil'), c('excel_chart', 'pencil'), c('ppt', 'chart_enriched'), u('exit'),
];
export const CH4: Step[] = [u('door_rh'), u('isabelle'), u('nathalie', 'module'), u('training_pc'), u('isabelle'), u('exit'), u('door_openspace'), u('sophie', 'CODIR'), u('exit')];
export const CH5: Step[] = [u('door_codir'), u('remote'), u('president', 'Commencer', 'Non merci'), u('exit')];
export const CH6: Step[] = [u('elevator'), ui('exit_auth', 'vigile')];
export const MAIN_PATH: Step[] = [...CH1, ...CH2, ...CH3, ...CH4, ...CH5, ...CH6];
