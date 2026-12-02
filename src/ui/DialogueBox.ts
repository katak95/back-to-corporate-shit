import type { CharacterDef, Line, Settings } from '../types';
import type { ChoiceView } from '../engine/DialogueEngine';
import { assetUrlSync } from '../art/registry';
import { h } from './dom';

const SPEED: Record<Settings['textSpeed'], number> = { slow: 28, normal: 55, fast: 120, instant: Infinity };

/**
 * Boîte de dialogue : répliques avec portrait et effet machine à écrire,
 * choix multiples (souris, toucher, clavier 1-9).
 */
export class DialogueBox {
  readonly root: HTMLElement;
  private portraitL: HTMLImageElement;
  private portraitR: HTMLImageElement;
  private nameEl: HTMLElement;
  private textEl: HTMLElement;
  private choicesEl: HTMLElement;
  private nextEl: HTMLElement;
  private npc?: string;
  private advance?: () => void;
  speed: Settings['textSpeed'] = 'normal';
  /** Journal des dernières répliques (consultable). */
  readonly history: Line[] = [];

  constructor(parent: HTMLElement, private readonly characters: Record<string, CharacterDef>) {
    this.portraitL = h('img', { class: 'portrait left', alt: '' });
    this.portraitR = h('img', { class: 'portrait right', alt: '' });
    this.nameEl = h('div', { class: 'speaker' });
    this.textEl = h('div', { class: 'line', 'aria-live': 'polite' });
    this.nextEl = h('div', { class: 'next', 'aria-hidden': 'true' }, '▼');
    this.choicesEl = h('div', { class: 'choices', role: 'list' });
    const panel = h('div', { class: 'panel' }, this.nameEl, this.textEl, this.nextEl, this.choicesEl);
    this.root = h('div', { class: 'dialogue hidden', id: 'dialogue' }, this.portraitL, this.portraitR, panel);
    this.root.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement).closest('.choice')) return;
      e.stopPropagation();
      this.advance?.();
    });
    parent.append(this.root);
    window.addEventListener('keydown', (e) => {
      if (this.root.classList.contains('hidden')) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (this.advance) {
          e.preventDefault();
          this.advance();
        }
      } else if (/^[1-9]$/.test(e.key)) {
        const btn = this.choicesEl.querySelectorAll<HTMLButtonElement>('.choice')[Number(e.key) - 1];
        btn?.click();
      }
    });
  }

  get visible(): boolean {
    return !this.root.classList.contains('hidden');
  }

  private portraitKey(who: string, expr?: string): string | undefined {
    const c = this.characters[who];
    if (!c?.portrait) return undefined;
    if (who === 'eric' && expr && expr !== 'neutral') return `${c.portrait}_${expr}`;
    return c.portrait;
  }

  private setPortrait(img: HTMLImageElement, key: string | undefined, active: boolean): void {
    if (!key) {
      img.classList.add('gone');
      return;
    }
    img.classList.remove('gone');
    const src = assetUrlSync(key);
    if (img.dataset.key !== key) {
      img.src = src;
      img.dataset.key = key;
    }
    img.classList.toggle('dim', !active);
  }

  open(npc: string): void {
    this.npc = npc;
    this.root.classList.remove('hidden');
    this.root.classList.add('conversation');
    this.setPortrait(this.portraitR, this.portraitKey(npc), false);
  }

  close(): void {
    this.npc = undefined;
    this.root.classList.add('hidden');
    this.root.classList.remove('conversation');
    this.choicesEl.replaceChildren();
  }

  async say(lines: Line[]): Promise<void> {
    const wasHidden = !this.visible;
    this.root.classList.remove('hidden');
    this.choicesEl.replaceChildren();
    for (const l of lines) {
      this.history.push(l);
      if (this.history.length > 200) this.history.shift();
      await this.showLine(l);
    }
    if (wasHidden && !this.npc) this.root.classList.add('hidden');
  }

  private showLine(l: Line): Promise<void> {
    const c = this.characters[l.who];
    const narrator = l.who === 'narrator' || !c?.name;
    this.root.classList.toggle('narration', narrator);
    this.nameEl.textContent = narrator ? '' : c!.name;
    this.nameEl.style.color = c?.color ?? '#fff';
    const isEric = l.who === 'eric';
    this.setPortrait(this.portraitL, isEric ? this.portraitKey('eric', l.expr) : this.npc ? this.portraitKey('eric') : undefined, isEric);
    if (!isEric && !narrator) this.setPortrait(this.portraitR, this.portraitKey(l.who, l.expr), true);
    else if (this.npc) this.setPortrait(this.portraitR, this.portraitKey(this.npc), false);
    else if (!isEric) this.setPortrait(this.portraitR, undefined, false);
    if (!this.npc && isEric) this.setPortrait(this.portraitR, undefined, false);
    this.nextEl.classList.remove('ready');
    const full = l.text;
    const cps = SPEED[this.speed];
    return new Promise<void>((resolve) => {
      let i = cps === Infinity ? full.length : 0;
      let timer = 0;
      const render = () => {
        this.textEl.textContent = full.slice(0, i);
      };
      const finish = () => {
        window.clearInterval(timer);
        i = full.length;
        render();
        this.nextEl.classList.add('ready');
        this.advance = () => {
          this.advance = undefined;
          resolve();
        };
      };
      render();
      if (i >= full.length) {
        finish();
        return;
      }
      this.advance = finish;
      const step = Math.max(1, Math.round(cps / 30));
      timer = window.setInterval(() => {
        i += step;
        if (i >= full.length) finish();
        else render();
      }, 1000 / 30);
    });
  }

  choose(choices: ChoiceView[]): Promise<number> {
    this.root.classList.remove('hidden');
    this.nextEl.classList.remove('ready');
    this.advance = undefined;
    return new Promise<number>((resolve) => {
      this.choicesEl.replaceChildren(
        ...choices.map((c, n) =>
          h(
            'button',
            {
              class: `choice${c.seen ? ' seen' : ''}`,
              role: 'listitem',
              'data-choice': c.text,
              // Le tap qui fait avancer la dernière réplique ne doit pas valider le choix
              // apparu sous le doigt : un clic pointeur n'est accepté que si l'appui a
              // commencé sur ce bouton (clavier et activation programmatique : detail = 0).
              onpointerdown: (e: Event) => ((e.currentTarget as HTMLElement).dataset.pressed = '1'),
              onclick: (e: Event) => {
                e.stopPropagation();
                if ((e as MouseEvent).detail > 0 && (e.currentTarget as HTMLElement).dataset.pressed !== '1') return;
                this.choicesEl.replaceChildren();
                resolve(c.index);
              },
            },
            h('span', { class: 'num' }, String(n + 1)),
            c.text,
          ),
        ),
      );
      this.choicesEl.querySelector<HTMLButtonElement>('.choice')?.focus({ preventScroll: true });
    });
  }
}
