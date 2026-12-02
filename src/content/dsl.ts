/**
 * Petits constructeurs pour écrire le contenu de façon lisible.
 * Ils ne produisent que des données (aucune logique).
 */
import type { Condition, Effect, Expression, GaugeId, Line, Rule, StatId } from '../types';

export const L = (who: string, text: string, expr?: Expression): Line => (expr ? { who, text, expr } : { who, text });
export const E = (text: string, expr?: Expression): Line => L('eric', text, expr);
export const N = (text: string): Line => L('narrator', text);

export const sayFx = (...lines: Line[]): Effect => ({ type: 'say', lines });
export const give = (item: string, silent = false): Effect => (silent ? { type: 'give', item, silent } : { type: 'give', item });
export const take = (item: string): Effect => ({ type: 'take', item });
export const flag = (f: string, value = true): Effect => ({ type: 'flag', flag: f, value });
export const gauge = (g: GaugeId, delta: number): Effect => ({ type: 'gauge', gauge: g, delta });
export const stat = (s: StatId, delta = 1): Effect => ({ type: 'stat', stat: s, delta });
export const time = (minutes: number): Effect => ({ type: 'time', minutes });
export const sfx = (id: string): Effect => ({ type: 'sfx', id });
export const music = (id: string): Effect => ({ type: 'music', id });
export const ach = (id: string): Effect => ({ type: 'achievement', id });
export const dialogue = (id: string): Effect => ({ type: 'dialogue', id });
export const puzzle = (id: string): Effect => ({ type: 'puzzle', id });
export const ending = (id: string): Effect => ({ type: 'ending', id });
export const notify = (text: string): Effect => ({ type: 'notify', text });
export const checkpoint = (label: string): Effect => ({ type: 'checkpoint', label });
export const anim = (id: string): Effect => ({ type: 'anim', id });
export const chapter = (id: string): Effect => ({ type: 'chapter', id });
export const goto = (room: string, spawn?: string): Effect => (spawn ? { type: 'goto', room, spawn } : { type: 'goto', room });
export const counter = (c: string, delta = 1): Effect => ({ type: 'counter', counter: c, delta });

export const has = (item: string): Condition => ({ has: item });
export const notHas = (item: string): Condition => ({ notHas: item });
export const had = (item: string): Condition => ({ hadItem: item });
export const isSet = (f: string): Condition => ({ flag: f });
export const notSet = (f: string): Condition => ({ notFlag: f });
export const all = (...c: Condition[]): Condition => ({ all: c });
export const any = (...c: Condition[]): Condition => ({ any: c });
export const not = (c: Condition): Condition => ({ not: c });
export const gte = (g: GaugeId, v: number): Condition => ({ gauge: g, gte: v });
export const lte = (g: GaugeId, v: number): Condition => ({ gauge: g, lte: v });

/** Règle « Éric dit » avec effets optionnels. */
export const R = (cond: Condition | undefined, say: string | string[], effects?: Effect[], expr?: Expression): Rule => {
  const r: Rule = { say };
  if (cond) r.if = cond;
  if (effects) r.effects = effects;
  if (expr) r.expr = expr;
  return r;
};

/** Règle multi-locuteurs. */
export const RL = (cond: Condition | undefined, lines: Line[], effects?: Effect[]): Rule => {
  const r: Rule = { lines };
  if (cond) r.if = cond;
  if (effects) r.effects = effects;
  return r;
};

/** Variantes alternées. */
export const cycle = (...variants: string[]): Rule[] => [{ cycle: variants }];

/** Effet de carte de chapitre déclenché une seule fois. */
export const chapterOnce = (id: string): Rule => ({
  if: { notFlag: `card:${id}` },
  effects: [flag(`card:${id}`), chapter(id)],
});
