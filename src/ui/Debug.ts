import type { GameContent } from '../engine/GameEngine';
import type { GameState, GaugeId } from '../types';
import { missingAssets } from '../art/registry';
import { h } from './dom';

export interface DebugHooks {
  state(): GameState;
  content: GameContent;
  goto(room: string, spawn?: string): Promise<void>;
  give(item: string): void;
  setGauge(g: GaugeId, v: number): void;
  setFlag(flag: string, v: boolean): void;
  runDialogue(id: string): Promise<void>;
  openPuzzle(id: string): Promise<void>;
  ending(id: string): Promise<void>;
  resetSave(): void;
  setSceneDebug(v: boolean): void;
  setClickTeleport(v: boolean): void;
  refresh(): void;
}

/** Panneau développeur (?debug=1). */
export class DebugPanel {
  private root: HTMLElement;
  private body: HTMLElement;
  private open = false;

  constructor(parent: HTMLElement, private readonly d: DebugHooks) {
    this.body = h('div', { class: 'debug-body' });
    this.root = h(
      'div',
      { class: 'debug-panel collapsed', id: 'debug' },
      h('button', { class: 'debug-toggle', onclick: (e: Event) => { e.stopPropagation(); this.toggle(); } }, 'DEV'),
      this.body,
    );
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    parent.append(this.root);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'F2' || (e.key === 'd' && e.ctrlKey && e.shiftKey)) this.toggle();
    });
  }

  toggle(): void {
    this.open = !this.open;
    this.root.classList.toggle('collapsed', !this.open);
    if (this.open) this.render();
  }

  render(): void {
    if (!this.open) return;
    const s = this.d.state();
    const c = this.d.content;
    const sel = (opts: string[], id: string) => h('select', { id }, ...opts.map((o) => h('option', { value: o }, o)));
    const roomSel = sel(Object.keys(c.rooms), 'dbg-room');
    const spawnSel = h('select', { id: 'dbg-spawn' });
    const fillSpawns = () => spawnSel.replaceChildren(...Object.keys(c.rooms[roomSel.value]?.spawns ?? {}).map((o) => h('option', { value: o }, o)));
    roomSel.value = s.room;
    roomSel.addEventListener('change', fillSpawns);
    fillSpawns();
    const itemSel = sel(Object.keys(c.items), 'dbg-item');
    const dlgSel = sel(Object.keys(c.dialogues), 'dbg-dialogue');
    const pzSel = sel(Object.keys(c.puzzles), 'dbg-puzzle');
    const endSel = sel(Object.keys(c.endings), 'dbg-ending');
    const flagInput = h('input', { type: 'text', placeholder: 'nom du drapeau', id: 'dbg-flag' });
    const miss = missingAssets();
    const section = (title: string, ...kids: (Node | string)[]) => h('details', { class: 'dbg-sec', open: title === 'Navigation' }, h('summary', {}, title), ...kids);
    this.body.replaceChildren(
      h('div', { class: 'dbg-head' }, `Pièce : ${s.room} · pos ${Math.round(s.pos.x)},${Math.round(s.pos.y)} · ${s.chapter}`),
      section(
        'Navigation',
        h('label', {}, h('input', { type: 'checkbox', checked: true, onchange: (e: Event) => this.d.setSceneDebug((e.target as HTMLInputElement).checked) }), ' hotspots / zones praticables / coordonnées'),
        h('label', {}, h('input', { type: 'checkbox', onchange: (e: Event) => this.d.setClickTeleport((e.target as HTMLInputElement).checked) }), ' téléporter Éric au clic'),
        h('div', { class: 'dbg-row' }, roomSel, spawnSel, h('button', { onclick: async () => { await this.d.goto(roomSel.value, spawnSel.value || undefined); this.render(); } }, 'Aller')),
      ),
      section('Inventaire', h('div', { class: 'dbg-row' }, itemSel, h('button', { onclick: () => { this.d.give(itemSel.value); this.render(); } }, 'Ajouter')), h('div', { class: 'dbg-list' }, s.inventory.join(', ') || '(vide)')),
      section(
        'Jauges',
        ...(Object.keys(s.gauges) as GaugeId[]).map((g) =>
          h('label', { class: 'dbg-row' }, h('span', {}, g), h('input', { type: 'number', min: 0, max: 100, value: s.gauges[g], onchange: (e: Event) => { this.d.setGauge(g, Number((e.target as HTMLInputElement).value)); } })),
        ),
      ),
      section(
        'Drapeaux',
        h('div', { class: 'dbg-row' }, flagInput, h('button', { onclick: () => { if (flagInput.value) { this.d.setFlag(flagInput.value, true); this.render(); } } }, 'Activer')),
        h(
          'div',
          { class: 'dbg-flags' },
          ...Object.entries(s.flags)
            .filter(([k]) => !k.startsWith('seen:'))
            .map(([k, v]) => h('label', {}, h('input', { type: 'checkbox', checked: v, onchange: (e: Event) => this.d.setFlag(k, (e.target as HTMLInputElement).checked) }), ` ${k}`)),
        ),
      ),
      section('Dialogues & énigmes', h('div', { class: 'dbg-row' }, dlgSel, h('button', { onclick: () => void this.d.runDialogue(dlgSel.value) }, 'Tester')), h('div', { class: 'dbg-row' }, pzSel, h('button', { onclick: () => void this.d.openPuzzle(pzSel.value) }, 'Ouvrir'))),
      section('Fins', h('div', { class: 'dbg-row' }, endSel, h('button', { onclick: () => void this.d.ending(endSel.value) }, 'Déclencher'))),
      section(`Assets manquants (${miss.visuals.length} visuels, ${miss.audio.length} sons)`, h('ul', { class: 'dbg-missing' }, ...miss.visuals.map((a) => h('li', {}, `${a.file} (${a.width}×${a.height})`)), ...miss.audio.map((f) => h('li', {}, f)))),
      section('Sauvegarde', h('button', { class: 'danger', onclick: () => this.d.resetSave() }, 'Réinitialiser toutes les sauvegardes')),
    );
  }
}
