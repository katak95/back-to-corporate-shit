import type { GaugeId, GameState, HotspotDef, ItemDef } from '../types';
import { GAUGE_LABELS } from '../engine/GameEngine';
import { assetUrlSync } from '../art/registry';
import { h } from './dom';

export interface HudActions {
  journal(): void;
  hint(): void;
  menu(): void;
  toggleHotspots(): void;
  itemClick(id: string): void;
  itemExamine(id: string): void;
  deselect(): void;
}

const GAUGE_ORDER: GaugeId[] = ['entrepreneurship', 'autonomy', 'pragmatism', 'compliance', 'acronyms', 'meetingTolerance'];

/** Interface de jeu permanente : horloge, jauges, inventaire, infobulles, notifications. */
export class Hud {
  readonly root: HTMLElement;
  private clockEl: HTMLElement;
  private chapterEl: HTMLElement;
  private gaugesEl: HTMLElement;
  private invEl: HTMLElement;
  private hoverEl: HTMLElement;
  private toastsEl: HTMLElement;
  private notifEl: HTMLElement;
  private popup: HTMLElement;
  private hotspotBtn: HTMLButtonElement;
  private gaugeOpen = false;
  selected?: string;

  constructor(parent: HTMLElement, private readonly items: Record<string, ItemDef>, private readonly act: HudActions) {
    this.clockEl = h('div', { class: 'clock', title: 'Heure' });
    this.chapterEl = h('div', { class: 'chapter-label' });
    const btn = (label: string, key: string, title: string, fn: () => void, id: string) =>
      h('button', { class: 'hud-btn', id, title: `${title} (${key})`, 'aria-label': title, onclick: (e: Event) => { e.stopPropagation(); fn(); } }, h('span', { class: 'glyph' }, label), h('span', { class: 'lbl' }, title));
    this.hotspotBtn = btn('◎', 'H', 'Zones', act.toggleHotspots, 'btn-hotspots');
    const top = h(
      'div',
      { class: 'hud-top' },
      h('div', { class: 'hud-left' }, this.clockEl, this.chapterEl),
      h(
        'div',
        { class: 'hud-right' },
        btn('▤', 'J', 'Journal', act.journal, 'btn-journal'),
        btn('?', 'I', 'Indice', act.hint, 'btn-hint'),
        btn('▥', 'G', 'Jauges', () => this.toggleGauges(), 'btn-gauges'),
        this.hotspotBtn,
        btn('≡', 'Échap', 'Menu', act.menu, 'btn-menu'),
      ),
    );
    this.gaugesEl = h('div', { class: 'gauges hidden', id: 'gauges' });
    this.invEl = h('div', { class: 'inventory', id: 'inventory', role: 'toolbar', 'aria-label': 'Inventaire' });
    this.hoverEl = h('div', { class: 'hover-label hidden' });
    this.toastsEl = h('div', { class: 'toasts', 'aria-live': 'polite' });
    this.notifEl = h('div', { class: 'notifs', 'aria-live': 'polite' });
    this.popup = h('div', { class: 'action-popup hidden', id: 'action-popup' });
    this.root = h('div', { class: 'hud hidden', id: 'hud' }, top, this.gaugesEl, this.invEl, this.hoverEl, this.toastsEl, this.notifEl, this.popup);
    parent.append(this.root);
  }

  show(v: boolean): void {
    this.root.classList.toggle('hidden', !v);
  }

  setHotspotsActive(v: boolean): void {
    this.hotspotBtn.classList.toggle('active', v);
  }

  update(s: GameState, clock: string, chapterTitle: string): void {
    this.clockEl.textContent = clock;
    this.chapterEl.textContent = chapterTitle;
    this.renderGauges(s);
    this.renderInventory(s.inventory);
  }

  toggleGauges(force?: boolean): void {
    this.gaugeOpen = force ?? !this.gaugeOpen;
    this.gaugesEl.classList.toggle('hidden', !this.gaugeOpen);
  }

  private renderGauges(s: GameState): void {
    this.gaugesEl.replaceChildren(
      h('div', { class: 'gauges-title' }, 'Indicateurs de transformation'),
      ...GAUGE_ORDER.map((g) =>
        h(
          'div',
          { class: `gauge g-${g}` },
          h('span', { class: 'gname' }, GAUGE_LABELS[g]),
          h('span', { class: 'bar' }, h('span', { class: 'fill', style: `width:${s.gauges[g]}%` })),
          h('span', { class: 'gval' }, String(s.gauges[g])),
        ),
      ),
    );
  }

  gaugeDelta(g: GaugeId, delta: number): void {
    const el = h('div', { class: `gauge-pop ${delta > 0 ? 'up' : 'down'}` }, `${GAUGE_LABELS[g]} ${delta > 0 ? '+' : ''}${delta}`);
    this.toastsEl.append(el);
    window.setTimeout(() => el.remove(), 2600);
  }

  private renderInventory(inv: string[]): void {
    if (this.selected && !inv.includes(this.selected)) this.selected = undefined;
    const slots = inv.map((id) => {
      const it = this.items[id]!;
      const b = h(
        'button',
        {
          class: `slot${this.selected === id ? ' selected' : ''}`,
          'data-item': id,
          title: it.name,
          'aria-label': it.name,
          onclick: (e: Event) => {
            e.stopPropagation();
            this.act.itemClick(id);
          },
          oncontextmenu: (e: Event) => {
            e.preventDefault();
            e.stopPropagation();
            this.act.itemExamine(id);
          },
        },
        h('img', { src: assetUrlSync(it.icon), alt: '' }),
        h('span', { class: 'slot-name' }, it.name),
      );
      return b;
    });
    const sel = this.selected ? this.items[this.selected] : undefined;
    const bar = h(
      'div',
      { class: 'inv-actions' },
      sel
        ? h('div', { class: 'inv-selected' }, h('b', {}, sel.name), h('span', {}, ' — touchez une zone ou un autre objet'))
        : h('div', { class: 'inv-selected muted' }, inv.length ? 'Choisissez un objet' : 'Inventaire vide'),
      sel ? h('button', { class: 'mini', id: 'btn-examine', onclick: (e: Event) => { e.stopPropagation(); this.act.itemExamine(sel.id); } }, 'Examiner') : null,
      sel ? h('button', { class: 'mini ghost', onclick: (e: Event) => { e.stopPropagation(); this.act.deselect(); } }, 'Reposer') : null,
    );
    this.invEl.replaceChildren(bar, h('div', { class: 'slots' }, ...slots));
  }

  hover(label: string | null, x: number, y: number): void {
    if (!label) {
      this.hoverEl.classList.add('hidden');
      return;
    }
    this.hoverEl.textContent = label;
    this.hoverEl.classList.remove('hidden');
    this.hoverEl.style.left = `${(x / 1920) * 100}%`;
    this.hoverEl.style.top = `${(y / 1080) * 100}%`;
  }

  /** Menu d'actions contextuel (écrans tactiles, ou clic sur un personnage). */
  actionMenu(hs: HotspotDef, x: number, y: number, actions: { label: string; fn: () => void; primary?: boolean }[]): void {
    this.popup.replaceChildren(
      h('div', { class: 'popup-title' }, hs.name),
      ...actions.map((a) =>
        h(
          'button',
          {
            class: a.primary ? 'primary' : '',
            // Même garde que les choix de dialogue : le tap qui ouvre le menu ne valide pas une action.
            onpointerdown: (e: Event) => ((e.currentTarget as HTMLElement).dataset.pressed = '1'),
            onclick: (e: Event) => {
              e.stopPropagation();
              if ((e as MouseEvent).detail > 0 && (e.currentTarget as HTMLElement).dataset.pressed !== '1') return;
              this.closeMenu();
              a.fn();
            },
          },
          a.label,
        ),
      ),
    );
    this.popup.style.left = `${Math.min(85, Math.max(8, (x / 1920) * 100))}%`;
    this.popup.style.top = `${Math.min(70, Math.max(12, (y / 1080) * 100))}%`;
    this.popup.classList.remove('hidden');
  }

  closeMenu(): void {
    this.popup.classList.add('hidden');
  }

  get menuOpen(): boolean {
    return !this.popup.classList.contains('hidden');
  }

  toast(title: string, desc: string, kind: 'achievement' | 'info' = 'achievement'): void {
    const el = h('div', { class: `toast ${kind}` }, h('div', { class: 'toast-kicker' }, kind === 'achievement' ? 'Succès débloqué' : 'Information'), h('div', { class: 'toast-title' }, title), h('div', { class: 'toast-desc' }, desc));
    this.toastsEl.append(el);
    window.setTimeout(() => el.classList.add('out'), 4200);
    window.setTimeout(() => el.remove(), 4800);
  }

  /** Notification façon messagerie interne (parodie générique, sans marque). */
  notify(text: string): void {
    const el = h('div', { class: 'notif' }, h('div', { class: 'notif-app' }, 'Messagerie interne · maintenant'), h('div', { class: 'notif-text' }, text));
    this.notifEl.append(el);
    window.setTimeout(() => el.classList.add('out'), 5200);
    window.setTimeout(() => el.remove(), 5800);
  }
}
