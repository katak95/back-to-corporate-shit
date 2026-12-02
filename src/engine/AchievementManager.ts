import type { AchievementDef, Profile } from '../types';

/**
 * Succès persistants entre les parties (stockés dans le profil).
 */
export class AchievementManager {
  constructor(
    private readonly defs: Record<string, AchievementDef>,
    private readonly profile: Profile,
    private readonly persist: () => void,
  ) {}

  has(id: string): boolean {
    return !!this.profile.achievements[id];
  }

  /** Débloque un succès. Retourne true s'il est nouveau. */
  unlock(id: string): boolean {
    if (!this.defs[id]) throw new Error(`Succès inconnu : ${id}`);
    if (this.has(id)) return false;
    this.profile.achievements[id] = Date.now();
    this.persist();
    return true;
  }

  recordEnding(id: string): boolean {
    const isNew = !this.profile.endings[id];
    this.profile.endings[id] = Date.now();
    this.persist();
    return isNew;
  }

  get unlockedCount(): number {
    return Object.keys(this.profile.achievements).filter((k) => this.defs[k]).length;
  }

  get total(): number {
    return Object.keys(this.defs).length;
  }

  list(): (AchievementDef & { unlockedAt?: number })[] {
    return Object.values(this.defs).map((d) => ({ ...d, unlockedAt: this.profile.achievements[d.id] }));
  }
}
