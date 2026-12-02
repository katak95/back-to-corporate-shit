import type { Effect, RecipeDef } from '../types';
import type { GameEngine } from './GameEngine';

/**
 * Gestion de l'inventaire : examen, combinaison d'objets.
 * Toutes les recettes sont déclarées dans le contenu (content/items/recipes.ts).
 */
export class InventoryEngine {
  constructor(private readonly engine: GameEngine) {}

  get items(): string[] {
    return this.engine.state.inventory;
  }

  has(id: string): boolean {
    return this.engine.state.inventory.includes(id);
  }

  findRecipe(a: string, b: string): { recipe: RecipeDef; swapped: boolean } | undefined {
    for (const r of this.engine.content.recipes) {
      if (r.a === a && r.b === b) return { recipe: r, swapped: false };
      if (r.a === b && r.b === a) return { recipe: r, swapped: true };
    }
    return undefined;
  }

  /** Examiner un objet. */
  examine(id: string): Effect[] {
    const item = this.engine.content.items[id];
    if (!item) return [];
    const rule = this.engine.resolve(item.description);
    const effects: Effect[] = [{ type: 'stat', stat: 'documentsExamined' }];
    if (rule) effects.push(...this.engine.ruleToEffects(rule, `item:${id}`));
    return effects;
  }

  /** Combine deux objets. Retourne la séquence d'effets à jouer. */
  combine(a: string, b: string): Effect[] {
    if (a === b) {
      return [say("Combiner un objet avec lui-même. C'est presque une réorganisation.")];
    }
    if (!this.has(a) || !this.has(b)) return [];
    const found = this.findRecipe(a, b);
    if (!found || !this.engine.check(found.recipe.if)) {
      if (found?.recipe.blocked) return [say(found.recipe.blocked)];
      this.engine.addStat('wrongCombos');
      return [say(this.combineFailLine(a, b))];
    }
    const { recipe, swapped } = found;
    const effects: Effect[] = [];
    const consume = recipe.consume ?? ['a', 'b'];
    for (const which of consume) {
      const realId = (which === 'a') !== swapped ? recipe.a : recipe.b;
      effects.push({ type: 'take', item: realId });
    }
    if (recipe.result) effects.push({ type: 'give', item: recipe.result });
    if (recipe.say !== undefined) {
      const arr = Array.isArray(recipe.say) ? recipe.say : [recipe.say];
      effects.push({ type: 'say', lines: arr.map((text) => ({ who: 'eric', text })) });
    }
    if (recipe.effects) effects.push(...recipe.effects);
    return effects;
  }

  private combineFailLine(a: string, b: string): string {
    const pool = this.engine.content.generic.combineFail;
    const n = this.engine.state.stats.wrongCombos;
    const ia = this.engine.content.items[a]?.name ?? a;
    const ib = this.engine.content.items[b]?.name ?? b;
    return fill(pool[n % pool.length] ?? 'Non.', { a: ia, b: ib });
  }
}

export function say(text: string): Effect {
  return { type: 'say', lines: [{ who: 'eric', text }] };
}

/** Remplace {a}, {b}, {item}, {target} dans une phrase. */
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
}

/** Article défini adapté : « le badge », « l'organigramme ». */
export function lower(name: string): string {
  return name.charAt(0).toLowerCase() + name.slice(1);
}
