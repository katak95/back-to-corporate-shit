/** Petits utilitaires DOM sans framework. */

type Child = Node | string | null | undefined | false;
type Attrs = Record<string, string | number | boolean | EventListener | undefined>;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Attrs = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') e.className = String(v);
    else if (k === 'html') e.innerHTML = String(v);
    else if (v === true) e.setAttribute(k, '');
    else e.setAttribute(k, String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}

export function clear(e: HTMLElement): HTMLElement {
  e.replaceChildren();
  return e;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => window.setTimeout(r, ms));
}

/** Échappe le HTML (pour les rares insertions innerHTML). */
export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/** Met le focus sur le premier élément interactif (accessibilité clavier). */
export function focusFirst(root: HTMLElement): void {
  const f = root.querySelector<HTMLElement>('button:not([disabled]), [href], input, select, [tabindex]:not([tabindex="-1"])');
  f?.focus({ preventScroll: true });
}

export const isTouch = (): boolean => window.matchMedia('(pointer: coarse)').matches;
