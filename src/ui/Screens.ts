import type { AchievementDef, ChapterDef, EndingDef, GameState, Settings } from '../types';
import type { QuestView } from '../engine/QuestEngine';
import { GAUGE_LABELS } from '../engine/GameEngine';
import { assetUrl } from '../art/registry';
import { CERTIFICATE, CREDITS, GAME_EDITION, GAME_SLOGAN, GAME_SUBTITLE, GAME_TITLE, INTRO, QUIT_FORM, SURVEY } from '../content/screens';
import { drawCertificate } from './certificate';
import { focusFirst, h, sleep, isTouch } from './dom';

export interface TitleActions {
  newGame(): void;
  continueGame(): void;
  settings(): void;
  credits(): void;
  achievements(): void;
  quit(): void;
}

/** Écrans plein cadre et fenêtres modales (hors jeu). */
export class Screens {
  private layer: HTMLElement;
  private modal: HTMLElement;
  reducedMotion = false;

  constructor(parent: HTMLElement) {
    this.layer = h('div', { class: 'screen-layer hidden', id: 'screen' });
    this.modal = h('div', { class: 'modal-layer hidden', id: 'modal' });
    parent.append(this.layer, this.modal);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.modal.classList.contains('hidden')) {
        const c = this.modal.querySelector<HTMLButtonElement>('[data-close]');
        c?.click();
      }
    });
  }

  get modalOpen(): boolean {
    return !this.modal.classList.contains('hidden');
  }

  get screenOpen(): boolean {
    return !this.layer.classList.contains('hidden');
  }

  hideScreen(): void {
    this.layer.classList.add('hidden');
    this.layer.replaceChildren();
    this.layer.className = 'screen-layer hidden';
  }

  private showScreen(cls: string, ...children: (Node | string)[]): HTMLElement {
    this.layer.className = `screen-layer ${cls}`;
    this.layer.replaceChildren(...children);
    return this.layer;
  }

  closeModal(): void {
    this.modal.classList.add('hidden');
    this.modal.replaceChildren();
  }

  /** Fenêtre modale générique ; se résout à la fermeture. */
  showModal(cls: string, title: string, body: (Node | string)[], closeLabel = 'Fermer'): Promise<void> {
    return new Promise((resolve) => {
      const close = () => {
        this.closeModal();
        resolve();
      };
      const card = h(
        'div',
        { class: `modal-card ${cls}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        h('div', { class: 'modal-head' }, h('h2', {}, title), h('button', { class: 'x', 'aria-label': 'Fermer', 'data-close': '1', onclick: close }, '×')),
        h('div', { class: 'modal-body' }, ...body),
        h('div', { class: 'modal-foot' }, h('button', { class: 'primary', onclick: close }, closeLabel)),
      );
      this.modal.replaceChildren(card);
      this.modal.classList.remove('hidden');
      focusFirst(card);
    });
  }

  confirm(title: string, text: string, yes: string, no: string): Promise<boolean> {
    return new Promise((resolve) => {
      const done = (v: boolean) => {
        this.closeModal();
        resolve(v);
      };
      const card = h(
        'div',
        { class: 'modal-card confirm', role: 'alertdialog', 'aria-modal': 'true' },
        h('div', { class: 'modal-head' }, h('h2', {}, title), h('button', { class: 'x', 'data-close': '1', 'aria-label': 'Annuler', onclick: () => done(false) }, '×')),
        h('div', { class: 'modal-body' }, h('p', {}, text)),
        h('div', { class: 'modal-foot' }, h('button', { class: 'ghost', onclick: () => done(false) }, no), h('button', { class: 'primary', id: 'confirm-yes', onclick: () => done(true) }, yes)),
      );
      this.modal.replaceChildren(card);
      this.modal.classList.remove('hidden');
      focusFirst(card);
    });
  }

  // ------------------------------------------------------------------ Titre
  async title(canContinue: boolean, a: TitleActions, stats: { achievements: string; endings: string }): Promise<void> {
    const bg = h('img', { class: 'screen-bg', alt: '' });
    void assetUrl('bg_title').then((u) => (bg.src = u));
    const item = (label: string, fn: () => void, id: string, disabled = false) => h('button', { class: 'menu-item', id, disabled, onclick: fn }, label);
    this.showScreen(
      'title-screen',
      bg,
      h('div', { class: 'title-shade' }),
      h(
        'div',
        { class: 'title-block' },
        h('div', { class: 'title-kicker' }, GAME_EDITION),
        h('h1', { class: 'game-title' }, h('span', { class: 't1' }, GAME_TITLE), h('span', { class: 't2' }, '— ' + GAME_SUBTITLE + ' —')),
        h('div', { class: 'slogan' }, GAME_SLOGAN),
        h(
          'nav',
          { class: 'title-menu', 'aria-label': 'Menu principal' },
          item('Nouvelle partie', a.newGame, 'menu-new'),
          item('Continuer', a.continueGame, 'menu-continue', !canContinue),
          item('Paramètres', a.settings, 'menu-settings'),
          item('Succès', a.achievements, 'menu-achievements'),
          item('Crédits', a.credits, 'menu-credits'),
          item('Quitter', a.quit, 'menu-quit'),
        ),
        h('div', { class: 'title-stats' }, `Succès ${stats.achievements} · Fins découvertes ${stats.endings}`),
      ),
      h('div', { class: 'pegi' }, h('b', {}, 'PEGI'), h('span', {}, 'Réunions'), h('small', {}, 'Contient : acronymes, comités, process')),
    );
    focusFirst(this.layer.querySelector('.title-menu')!);
  }

  // ------------------------------------------------------------------ Paramètres
  settings(s: Settings, onChange: (s: Settings) => void, extra: { wipe(): void }): Promise<void> {
    const range = (label: string, key: 'musicVolume' | 'sfxVolume') =>
      h('label', { class: 'set-row' }, h('span', {}, label), h('input', { type: 'range', min: 0, max: 100, value: Math.round(s[key] * 100), 'data-setting': key, oninput: (e: Event) => { s[key] = Number((e.target as HTMLInputElement).value) / 100; onChange(s); } }));
    const select = <K extends keyof Settings>(label: string, key: K, opts: [string, string][]) =>
      h('label', { class: 'set-row' }, h('span', {}, label), h('select', { 'data-setting': key, onchange: (e: Event) => { const v = (e.target as HTMLSelectElement).value; (s as unknown as Record<string, unknown>)[key] = v === 'true' ? true : v === 'false' ? false : v; onChange(s); } }, ...opts.map(([v, t]) => h('option', { value: v, selected: String(s[key]) === v }, t))));
    return this.showModal('settings', 'Paramètres', [
      range('Volume de la musique', 'musicVolume'),
      range('Volume des effets', 'sfxVolume'),
      select('Vitesse du texte', 'textSpeed', [['slow', 'Lente'], ['normal', 'Normale'], ['fast', 'Rapide'], ['instant', 'Instantanée']]),
      select('Animations réduites', 'reducedMotion', [['auto', 'Selon le système'], ['true', 'Oui'], ['false', 'Non']]),
      select('Afficher les zones interactives', 'showHotspots', [['false', 'Non'], ['true', 'Oui']]),
      h('div', { class: 'set-row' }, h('span', {}, 'Plein écran'), h('button', { class: 'mini', onclick: () => void toggleFullscreen() }, 'Basculer')),
      h('div', { class: 'set-row danger' }, h('span', {}, 'Effacer toutes les données (partie, succès, paramètres)'), h('button', { class: 'mini danger', onclick: () => extra.wipe() }, 'Tout effacer')),
      h('p', { class: 'muted small' }, 'Raccourcis : J journal · I indice · G jauges · H zones · Échap menu · 1-9 choix de dialogue.'),
    ]);
  }

  credits(): Promise<void> {
    return this.showModal('credits', 'Crédits', CREDITS.map((c) => h('div', { class: 'credit' }, h('div', { class: 'role' }, c.role), ...c.names.map((n) => h('div', { class: 'name' }, n)))));
  }

  achievements(list: (AchievementDef & { unlockedAt?: number })[]): Promise<void> {
    const got = list.filter((a) => a.unlockedAt).length;
    return this.showModal('achievements', `Succès — ${got} / ${list.length}`, [
      h(
        'div',
        { class: 'ach-grid' },
        ...list.map((a) => {
          const hidden = a.secret && !a.unlockedAt;
          return h('div', { class: `ach ${a.unlockedAt ? 'got' : 'locked'}` }, h('div', { class: 'ach-title' }, hidden ? '???' : a.title), h('div', { class: 'ach-desc' }, hidden ? 'Succès secret.' : a.description));
        }),
      ),
    ]);
  }

  // ------------------------------------------------------------------ Quitter (faux formulaire)
  quitForm(): Promise<'close' | 'back'> {
    return new Promise((resolve) => {
      const status = h('div', { class: 'quit-status', 'aria-live': 'polite' });
      const fields = QUIT_FORM.fields.map((f) => {
        if (f.type === 'select') return h('label', { class: 'form-row' }, h('span', {}, f.label), h('select', {}, ...(f.options ?? []).map((o) => h('option', {}, o))));
        if (f.type === 'checkbox') return h('label', { class: 'form-row check' }, h('input', { type: 'checkbox', id: `q-${f.id}` }), h('span', {}, f.label));
        return h('label', { class: 'form-row' }, h('span', {}, f.label), h('input', { type: 'text', placeholder: f.placeholder ?? '' }));
      });
      const done = (v: 'close' | 'back') => {
        this.closeModal();
        resolve(v);
      };
      const actions = h('div', { class: 'modal-foot' });
      const submit = h(
        'button',
        {
          class: 'primary',
          id: 'quit-submit',
          onclick: async () => {
            submit.disabled = true;
            status.textContent = QUIT_FORM.pending;
            await sleep(this.reducedMotion ? 200 : 1400);
            status.textContent = QUIT_FORM.approved;
            actions.replaceChildren(h('button', { class: 'ghost', id: 'quit-back', onclick: () => done('back') }, 'Finalement, je reste'), h('button', { class: 'primary danger', id: 'quit-close', onclick: () => done('close') }, 'Fermer le jeu'));
          },
        },
        'Soumettre pour validation',
      );
      actions.append(h('button', { class: 'ghost', 'data-close': '1', onclick: () => done('back') }, 'Annuler'), submit);
      const card = h('div', { class: 'modal-card form-paper quit', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'modal-head' }, h('h2', {}, QUIT_FORM.title)), h('div', { class: 'modal-body' }, h('p', { class: 'muted' }, QUIT_FORM.intro), ...fields, status), actions);
      this.modal.replaceChildren(card);
      this.modal.classList.remove('hidden');
      focusFirst(card);
    });
  }

  closedScreen(onBack: () => void): void {
    this.showScreen('closed-screen', h('div', { class: 'closed' }, h('h1', {}, 'Session fermée'), h('p', {}, 'Vous pouvez fermer cet onglet. Votre progression est sauvegardée.'), h('button', { class: 'menu-item', onclick: onBack }, 'Revenir au menu')));
  }

  // ------------------------------------------------------------------ Introduction
  intro(onMusic: (k: string) => void): Promise<void> {
    return new Promise<void>((resolve) => {
      let i = 0;
      let lineIdx = 0;
      let skipping = false;
      const img = h('img', { class: 'screen-bg kenburns', alt: '' });
      const text = h('div', { class: 'intro-text', 'aria-live': 'polite' });
      const finish = () => {
        if (skipping) return;
        skipping = true;
        window.removeEventListener('keydown', onKey);
        resolve();
      };
      const show = async () => {
        const slide = INTRO[i]!;
        if (slide.music) onMusic(slide.music);
        img.classList.remove('kenburns');
        void img.offsetWidth;
        if (!this.reducedMotion) img.classList.add('kenburns');
        img.src = await assetUrl(slide.illustration);
        lineIdx = 0;
        text.replaceChildren(h('p', { class: 'in' }, slide.lines[0]!));
      };
      const next = () => {
        if (skipping) return;
        const slide = INTRO[i]!;
        if (lineIdx < slide.lines.length - 1) {
          lineIdx++;
          text.append(h('p', { class: 'in' }, slide.lines[lineIdx]!));
          return;
        }
        i++;
        if (i >= INTRO.length) finish();
        else void show();
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') finish();
        else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          next();
        }
      };
      window.addEventListener('keydown', onKey);
      this.showScreen(
        'intro-screen',
        img,
        h('div', { class: 'intro-shade' }),
        text,
        h('div', { class: 'intro-hint' }, isTouch() ? 'Touchez l’écran pour continuer' : 'Cliquez pour continuer'),
        h('button', { class: 'skip', id: 'intro-skip', onclick: (e: Event) => { e.stopPropagation(); finish(); } }, 'Passer l’introduction ›'),
      );
      this.layer.onclick = () => next();
      void show();
    }).finally(() => {
      this.layer.onclick = null;
    });
  }

  chapterCard(ch: ChapterDef): Promise<void> {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        this.layer.onclick = null;
        this.hideScreen();
        resolve();
      };
      this.showScreen(
        'chapter-card',
        h('div', { class: 'chapter-inner' }, h('div', { class: 'ch-num' }, `CHAPITRE ${ch.number}`), h('div', { class: 'ch-title' }, ch.title.toUpperCase()), h('div', { class: 'ch-sub' }, ch.subtitle)),
      );
      this.layer.onclick = finish;
      window.setTimeout(finish, this.reducedMotion ? 1400 : 2600);
    });
  }

  journal(quests: QuestView[], hint: () => string | undefined): Promise<void> {
    const hintBox = h('div', { class: 'hint-box', 'aria-live': 'polite' });
    return this.showModal('journal', 'Journal de mission', [
      ...quests.map((q) =>
        h('section', { class: `quest ${q.done ? 'done' : ''}` }, h('h3', {}, q.quest.title), h('ul', {}, ...q.steps.map((s) => h('li', { class: s.done ? 'done' : '' }, s.step.text)))),
      ),
      quests.length ? '' : h('p', { class: 'muted' }, 'Aucune mission pour le moment.'),
      h('div', { class: 'hint-row' }, h('button', { class: 'mini', id: 'journal-hint', onclick: () => { hintBox.textContent = hint() ?? 'Plus rien à indiquer : direction la sortie.'; } }, 'Demander un indice'), hintBox),
    ]);
  }

  // ------------------------------------------------------------------ Fin
  ending(
    e: EndingDef,
    s: GameState,
    meta: { endingsFound: number; endingsTotal: number; achievements: string; hasCheckpoint: boolean },
    a: { certificate(): void; survey(): void; checkpoint(): void; restart(): void; menu(): void },
  ): Promise<void> {
    return new Promise((resolve) => {
      const img = h('img', { class: 'screen-bg', alt: e.title });
      void assetUrl(e.illustration).then((u) => (img.src = u));
      const narr = h('div', { class: 'ending-narration' });
      const panel = h('div', { class: 'ending-panel hidden' });
      const mins = Math.round(s.playTimeMs / 60000);
      const stat = (k: string, v: string | number) => h('div', { class: 'stat' }, h('span', {}, k), h('b', {}, String(v)));
      panel.append(
        h('div', { class: 'ending-kicker' }, `Fin ${meta.endingsFound} / ${meta.endingsTotal} découverte`),
        h('h2', {}, e.title),
        h(
          'div',
          { class: 'stats' },
          stat('Temps de jeu', `${mins} min`),
          stat('Heure de sortie', clock(s.clock)),
          stat('Réunions subies', s.stats.meetings),
          stat('Documents examinés', s.stats.documentsExamined),
          stat('Validations obtenues', s.stats.validations),
          stat('Initiatives prises', s.stats.initiatives),
          stat('Combinaisons absurdes', s.stats.wrongCombos),
          stat('Indices utilisés', s.stats.hintsUsed),
          stat('Succès', meta.achievements),
        ),
        h('div', { class: 'gauges-final' }, ...Object.entries(s.gauges).map(([g, v]) => h('div', { class: 'gauge' }, h('span', { class: 'gname' }, GAUGE_LABELS[g as keyof typeof GAUGE_LABELS]), h('span', { class: 'bar' }, h('span', { class: 'fill', style: `width:${v}%` })), h('span', { class: 'gval' }, String(v))))),
        h(
          'div',
          { class: 'ending-actions' },
          h('button', { class: 'primary', id: 'end-certificate', onclick: a.certificate }, 'Télécharger le certificat'),
          h('button', { class: 'ghost', id: 'end-survey', onclick: a.survey }, 'Enquête de satisfaction'),
          meta.hasCheckpoint ? h('button', { class: 'ghost', id: 'end-checkpoint', onclick: a.checkpoint }, 'Revenir au dernier moment décisif') : '',
          h('button', { class: 'ghost', id: 'end-restart', onclick: a.restart }, 'Nouvelle partie'),
          h('button', { class: 'ghost', id: 'end-menu', onclick: a.menu }, 'Menu principal'),
        ),
      );
      this.showScreen('ending-screen', img, h('div', { class: 'ending-shade' }), narr, panel);
      let i = 0;
      const step = () => {
        if (i < e.narration.length) {
          narr.append(h('p', { class: 'in' }, e.narration[i]!));
          i++;
          if (i === e.narration.length) {
            window.setTimeout(() => {
              panel.classList.remove('hidden');
              narr.classList.add('up');
              focusFirst(panel);
              resolve();
            }, this.reducedMotion ? 300 : 1400);
          }
        }
      };
      step();
      const timer = window.setInterval(() => {
        if (i >= e.narration.length) window.clearInterval(timer);
        else step();
      }, this.reducedMotion ? 600 : 2600);
      this.layer.onclick = (ev) => {
        if ((ev.target as HTMLElement).closest('button')) return;
        step();
      };
    });
  }

  async downloadCertificate(e: EndingDef, s: GameState): Promise<void> {
    const canvas = await drawCertificate(e, s);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    const url = blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png');
    const a = h('a', { href: url, download: CERTIFICATE.file });
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => blob && URL.revokeObjectURL(url), 5000);
  }

  survey(onDone: () => void): Promise<void> {
    const answers: Record<string, string> = {};
    const out = h('div', { class: 'survey-out', 'aria-live': 'polite' });
    const body = [
      h('p', { class: 'muted' }, SURVEY.intro),
      ...SURVEY.questions.map((q) =>
        h('fieldset', { class: 'survey-q' }, h('legend', {}, q.text), ...q.answers.map((a) => h('label', { class: 'radio' }, h('input', { type: 'radio', name: q.id, value: a, onchange: () => (answers[q.id] = a) }), h('span', {}, a)))),
      ),
      h(
        'button',
        {
          class: 'primary',
          id: 'survey-send',
          onclick: (ev: Event) => {
            (ev.currentTarget as HTMLButtonElement).disabled = true;
            out.textContent = SURVEY.outro;
            onDone();
          },
        },
        'Envoyer mes réponses',
      ),
      out,
    ];
    return this.showModal('survey form-paper', SURVEY.title, body);
  }
}

function clock(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}

export async function toggleFullscreen(): Promise<void> {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    if (document.fullscreenElement && o?.lock) await o.lock('landscape').catch(() => undefined);
  } catch {
    /* plein écran refusé : rien à faire */
  }
}
