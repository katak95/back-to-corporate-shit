import type { Condition, GameState } from '../types';

export interface ConditionContext {
  state: GameState;
  hasAchievement: (id: string) => boolean;
  endingsFound?: () => number;
}

/** Évalue une condition déclarative. Une condition absente est vraie. */
export function evaluate(cond: Condition | undefined, ctx: ConditionContext): boolean {
  if (!cond) return true;
  const s = ctx.state;
  if ('flag' in cond) return !!s.flags[cond.flag];
  if ('notFlag' in cond) return !s.flags[cond.notFlag];
  if ('has' in cond) return s.inventory.includes(cond.has);
  if ('notHas' in cond) return !s.inventory.includes(cond.notHas);
  if ('hadItem' in cond) return s.everHad.includes(cond.hadItem);
  if ('gauge' in cond) return inRange(s.gauges[cond.gauge], cond.gte, cond.lte);
  if ('counter' in cond) return inRange(s.counters[cond.counter] ?? 0, cond.gte, cond.lte);
  if ('stat' in cond) return inRange(s.stats[cond.stat] ?? 0, cond.gte, cond.lte);
  if ('endingsFound' in cond) return (ctx.endingsFound?.() ?? 0) >= cond.endingsFound;
  if ('room' in cond) return s.room === cond.room;
  if ('achievement' in cond) return ctx.hasAchievement(cond.achievement);
  if ('all' in cond) return cond.all.every((c) => evaluate(c, ctx));
  if ('any' in cond) return cond.any.some((c) => evaluate(c, ctx));
  if ('not' in cond) return !evaluate(cond.not, ctx);
  return true;
}

function inRange(v: number, gte?: number, lte?: number): boolean {
  if (gte !== undefined && v < gte) return false;
  if (lte !== undefined && v > lte) return false;
  return true;
}

/** Collecte toutes les références (flags, objets) d'une condition — utile pour la validation du contenu. */
export function collectRefs(cond: Condition | undefined, acc: { flags: Set<string>; items: Set<string> }): void {
  if (!cond) return;
  if ('flag' in cond) acc.flags.add(cond.flag);
  else if ('notFlag' in cond) acc.flags.add(cond.notFlag);
  else if ('has' in cond) acc.items.add(cond.has);
  else if ('notHas' in cond) acc.items.add(cond.notHas);
  else if ('hadItem' in cond) acc.items.add(cond.hadItem);
  else if ('all' in cond) cond.all.forEach((c) => collectRefs(c, acc));
  else if ('any' in cond) cond.any.forEach((c) => collectRefs(c, acc));
  else if ('not' in cond) collectRefs(cond.not, acc);
}
