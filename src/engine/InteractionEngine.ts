import type { Effect, HotspotDef, RoomDef } from '../types';
import type { GameEngine } from './GameEngine';
import { fill, lower, say } from './InventoryEngine';

export type Verb = 'look' | 'use';

/**
 * Résout les interactions joueur ↔ décor en séquences d'effets.
 * Aucune règle de jeu n'est codée ici : tout provient des définitions de pièces.
 */
export class InteractionEngine {
  constructor(private readonly engine: GameEngine) {}

  room(id?: string): RoomDef {
    const r = this.engine.content.rooms[id ?? this.engine.state.room];
    if (!r) throw new Error(`Pièce inconnue : ${id ?? this.engine.state.room}`);
    return r;
  }

  /** Hotspots visibles dans la pièce courante. */
  visibleHotspots(roomId?: string): HotspotDef[] {
    return this.room(roomId).hotspots.filter((h) => this.engine.check(h.visibleIf));
  }

  hotspot(id: string, roomId?: string): HotspotDef | undefined {
    return this.visibleHotspots(roomId).find((h) => h.id === id);
  }

  primaryVerbLabel(h: HotspotDef): string {
    if (h.verb) return h.verb;
    switch (h.kind) {
      case 'character':
        return 'Parler';
      case 'exit':
        return 'Aller';
      case 'pickup':
        return 'Prendre';
      default:
        return 'Utiliser';
    }
  }

  interact(h: HotspotDef, verb: Verb): Effect[] {
    this.engine.addStat('interactions');
    if (verb === 'look') {
      const rule = this.engine.resolve(h.look);
      return rule ? this.engine.ruleToEffects(rule, `look:${h.id}`) : [say(this.pick('lookNothing'))];
    }
    // Action principale
    if (h.exit) {
      const ex = h.exit;
      if (this.engine.check(ex.if)) {
        return [...(ex.effects ?? []), { type: 'time', minutes: 1 }, { type: 'goto', room: ex.to, spawn: ex.spawn }];
      }
      const rule = this.engine.resolve(ex.blocked);
      return rule ? this.engine.ruleToEffects(rule, `exit:${h.id}`) : [say("C'est fermé. Comme beaucoup de choses ici.")];
    }
    const rule = this.engine.resolve(h.use);
    if (rule) return this.engine.ruleToEffects(rule, `use:${h.id}`);
    return [say(this.pick('useNothing'))];
  }

  useItemOn(itemId: string, h: HotspotDef): Effect[] {
    this.engine.addStat('interactions');
    const item = this.engine.content.items[itemId];
    if (!item) return [];
    const specific = h.items?.[itemId];
    if (specific !== undefined) {
      const rule = this.engine.resolve(specific);
      if (rule) return this.engine.ruleToEffects(rule, `item:${itemId}:${h.id}`);
    }
    if (h.itemFallback !== undefined) {
      const rule = this.engine.resolve(h.itemFallback);
      if (rule) return this.engine.ruleToEffects(rule, `itemfb:${h.id}`);
    }
    const vars = { item: lower(item.name), target: lower(h.name) };
    if (item.useFallback && item.useFallback.length) {
      const n = this.bump(`fb:${itemId}`);
      return [say(fill(item.useFallback[n % item.useFallback.length]!, vars))];
    }
    const pool = h.kind === 'character' ? 'itemOnCharacter' : 'itemOnHotspot';
    return [say(fill(this.pick(pool), vars))];
  }

  private bump(key: string): number {
    const n = this.engine.state.counters[key] ?? 0;
    this.engine.state.counters[key] = n + 1;
    return n;
  }

  private pick(pool: keyof GameEngine['content']['generic']): string {
    const arr = this.engine.content.generic[pool];
    const n = this.bump(`generic:${pool}`);
    return arr[n % arr.length] ?? '…';
  }
}
