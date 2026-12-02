import type { GameState, Profile, Settings } from '../types';
import { SAVE_VERSION } from './GameEngine';

/** Abstraction du stockage (localStorage en jeu, mémoire en test). */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export class MemoryStore implements KeyValueStore {
  private m = new Map<string, string>();
  getItem(k: string): string | null {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string): void {
    this.m.set(k, v);
  }
  removeItem(k: string): void {
    this.m.delete(k);
  }
}

export function browserStore(): KeyValueStore {
  try {
    const t = '__efe_test__';
    window.localStorage.setItem(t, '1');
    window.localStorage.removeItem(t);
    return window.localStorage;
  } catch {
    return new MemoryStore();
  }
}

const KEY_GAME = 'efe.save.game';
const KEY_CHECKPOINT = 'efe.save.checkpoint';
const KEY_PROFILE = 'efe.profile';
export const PROFILE_VERSION = 1;

export const DEFAULT_SETTINGS: Settings = {
  musicVolume: 0.55,
  sfxVolume: 0.8,
  textSpeed: 'normal',
  reducedMotion: 'auto',
  showHotspots: false,
};

interface Envelope<T> {
  version: number;
  savedAt: number;
  data: T;
}

type Migration = (data: Record<string, unknown>) => Record<string, unknown>;

/**
 * Migrations successives des sauvegardes de partie. La clé est la version
 * SOURCE : migrations[1] transforme une sauvegarde v1 en v2.
 */
const GAME_MIGRATIONS: Record<number, Migration> = {
  1: (d) => ({ ...d, seenChapters: (d.seenChapters as string[] | undefined) ?? [] }),
  2: (d) => ({
    ...d,
    stats: { hintsUsed: 0, ...(d.stats as Record<string, number>) },
  }),
};

/**
 * Sauvegarde automatique locale, versionnée.
 * - partie en cours (écrasée à chaque autosave),
 * - point de reprise « moment décisif » (avant un choix de fin),
 * - profil persistant (succès, fins découvertes, paramètres) jamais effacé par une nouvelle partie.
 */
export class SaveManager {
  constructor(private readonly store: KeyValueStore) {}

  // -- Partie -------------------------------------------------------------------

  saveGame(state: GameState): void {
    this.write(KEY_GAME, state);
  }

  loadGame(): GameState | undefined {
    return this.readGame(KEY_GAME);
  }

  hasGame(): boolean {
    return !!this.loadGame();
  }

  clearGame(): void {
    this.store.removeItem(KEY_GAME);
    this.store.removeItem(KEY_CHECKPOINT);
  }

  saveCheckpoint(state: GameState, label: string): void {
    this.write(KEY_CHECKPOINT, { label, state });
  }

  loadCheckpoint(): { label: string; state: GameState } | undefined {
    const raw = this.read<{ label: string; state: Record<string, unknown> }>(KEY_CHECKPOINT);
    if (!raw) return undefined;
    const state = this.migrate(raw.version, raw.data.state);
    return state ? { label: raw.data.label, state } : undefined;
  }

  private readGame(key: string): GameState | undefined {
    const raw = this.read<Record<string, unknown>>(key);
    if (!raw) return undefined;
    return this.migrate(raw.version, raw.data);
  }

  private migrate(version: number, data: Record<string, unknown>): GameState | undefined {
    let v = version;
    let d = data;
    if (v > SAVE_VERSION) return undefined; // sauvegarde d'une version future : ignorée
    while (v < SAVE_VERSION) {
      const m = GAME_MIGRATIONS[v];
      if (!m) return undefined;
      d = m(d);
      v++;
    }
    const s = { ...d, version: SAVE_VERSION } as unknown as GameState;
    if (typeof s.room !== 'string' || !Array.isArray(s.inventory) || typeof s.gauges !== 'object') return undefined;
    return s;
  }

  // -- Profil -------------------------------------------------------------------

  loadProfile(): Profile {
    const raw = this.read<Profile>(KEY_PROFILE);
    const base: Profile = {
      version: PROFILE_VERSION,
      achievements: {},
      endings: {},
      settings: { ...DEFAULT_SETTINGS },
      gamesStarted: 0,
    };
    if (!raw) return base;
    const p = raw.data;
    return {
      ...base,
      ...p,
      settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) },
      achievements: { ...(p.achievements ?? {}) },
      endings: { ...(p.endings ?? {}) },
    };
  }

  saveProfile(p: Profile): void {
    this.write(KEY_PROFILE, p, PROFILE_VERSION);
  }

  /** Efface TOUT (y compris succès) — utilisé uniquement par le mode développeur. */
  wipeAll(): void {
    [KEY_GAME, KEY_CHECKPOINT, KEY_PROFILE].forEach((k) => this.store.removeItem(k));
  }

  // -- Bas niveau -----------------------------------------------------------------

  private write<T>(key: string, data: T, version = SAVE_VERSION): void {
    const env: Envelope<T> = { version, savedAt: Date.now(), data };
    try {
      this.store.setItem(key, JSON.stringify(env));
    } catch {
      /* quota dépassé ou stockage indisponible : on continue sans sauvegarde */
    }
  }

  private read<T>(key: string): Envelope<T> | undefined {
    const s = this.store.getItem(key);
    if (!s) return undefined;
    try {
      const env = JSON.parse(s) as Envelope<T>;
      if (typeof env !== 'object' || env === null || typeof env.version !== 'number') return undefined;
      return env;
    } catch {
      return undefined;
    }
  }
}
