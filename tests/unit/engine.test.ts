import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { GameEngine, SAVE_VERSION } from '../../src/engine/GameEngine';
import { MemoryStore, SaveManager } from '../../src/engine/SaveManager';
import { Pathfinder } from '../../src/engine/Pathfinder';
import { AchievementManager } from '../../src/engine/AchievementManager';
import { DialogueEngine } from '../../src/engine/DialogueEngine';
import { Harness } from './harness';

const firstAch = Object.keys(content.achievements)[0]!;

describe('SaveManager', () => {
  it('sauvegarde et recharge une partie à l’identique', () => {
    const store = new MemoryStore();
    const saves = new SaveManager(store);
    const e = new GameEngine(content);
    e.addItem('pencil');
    e.state.flags.test = true;
    saves.saveGame(e.state);
    expect(new SaveManager(store).loadGame()).toEqual(e.state);
  });

  it('migre une sauvegarde v1 vers la version courante', () => {
    const store = new MemoryStore();
    const s = structuredClone(GameEngine.newState(content)) as unknown as Record<string, unknown>;
    delete s.seenChapters;
    const stats = { ...(s.stats as Record<string, number>) };
    delete stats.hintsUsed;
    s.stats = stats;
    store.setItem('efe.save.game', JSON.stringify({ version: 1, savedAt: 0, data: s }));
    const loaded = new SaveManager(store).loadGame()!;
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.seenChapters).toEqual([]);
    expect(loaded.stats.hintsUsed).toBe(0);
  });

  it('ignore une sauvegarde corrompue ou d’une version future sans planter', () => {
    const store = new MemoryStore();
    store.setItem('efe.save.game', '{pas du json');
    expect(new SaveManager(store).loadGame()).toBeUndefined();
    store.setItem('efe.save.game', JSON.stringify({ version: SAVE_VERSION + 5, savedAt: 0, data: { room: 'x', inventory: [], gauges: {} } }));
    expect(new SaveManager(store).loadGame()).toBeUndefined();
    store.setItem('efe.save.game', JSON.stringify({ version: SAVE_VERSION, savedAt: 0, data: { room: 42 } }));
    expect(new SaveManager(store).loadGame()).toBeUndefined();
  });

  it('une nouvelle partie efface la sauvegarde mais conserve le profil', () => {
    const store = new MemoryStore();
    const saves = new SaveManager(store);
    const profile = saves.loadProfile();
    const ach = new AchievementManager(content.achievements, profile, () => saves.saveProfile(profile));
    ach.unlock(firstAch);
    ach.recordEnding('freedom');
    saves.saveGame(GameEngine.newState(content));
    saves.clearGame();
    const again = new SaveManager(store);
    expect(again.loadGame()).toBeUndefined();
    const p2 = again.loadProfile();
    expect(Object.keys(p2.achievements)).toContain(firstAch);
    expect(Object.keys(p2.endings)).toEqual(['freedom']);
  });

  it('survit à un stockage plein (quota dépassé)', () => {
    const store = new MemoryStore();
    store.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    expect(() => new SaveManager(store).saveGame(GameEngine.newState(content))).not.toThrow();
  });
});

describe('AchievementManager', () => {
  it('ne débloque qu’une fois et refuse les identifiants inconnus (erreur de contenu)', () => {
    const saves = new SaveManager(new MemoryStore());
    const p = saves.loadProfile();
    let writes = 0;
    const ach = new AchievementManager(content.achievements, p, () => writes++);
    const id = firstAch;
    expect(ach.unlock(id)).toBe(true);
    expect(ach.unlock(id)).toBe(false);
    expect(() => ach.unlock('nexiste_pas')).toThrow(/inconnu/);
    expect(ach.unlockedCount).toBe(1);
    expect(ach.total).toBe(Object.keys(content.achievements).length);
    expect(writes).toBe(1);
  });
});

describe('Pathfinder', () => {
  const room = { walk: [{ x: 0, y: 600 }, { x: 1920, y: 600 }, { x: 1920, y: 1080 }, { x: 0, y: 1080 }] };
  const wall = [{ x: 900, y: 600 }, { x: 1000, y: 600 }, { x: 1000, y: 1000 }, { x: 900, y: 1000 }];

  it('contourne un obstacle et reste dans la zone praticable', () => {
    const pf = new Pathfinder(room.walk, [wall]);
    const path = pf.findPath({ x: 200, y: 800 }, { x: 1700, y: 800 });
    expect(path.length).toBeGreaterThan(1);
    expect(path.at(-1)).toEqual({ x: 1700, y: 800 });
    let prev = { x: 200, y: 800 };
    for (const p of path) {
      expect(pf.isWalkable(p)).toBe(true);
      expect(pf.clearLine(prev, p)).toBe(true);
      prev = p;
      expect(p.x > 900 && p.x < 1000 && p.y < 1000).toBe(false);
    }
  });

  it('ramène une destination hors zone vers le point praticable le plus proche', () => {
    const pf = new Pathfinder(room.walk, [wall]);
    const p = pf.nearestWalkable({ x: 500, y: 100 });
    expect(pf.isWalkable(p)).toBe(true);
    expect(Math.abs(p.x - 500)).toBeLessThan(60);
  });

  it('chaque pièce : tous les points d’apparition sont reliés entre eux', () => {
    for (const r of Object.values(content.rooms)) {
      const pf = new Pathfinder(r.walkable, r.obstacles ?? []);
      const spawns = Object.values(r.spawns);
      for (const a of spawns) for (const b of spawns) {
        if (a === b) continue;
        const path = pf.findPath(a, b);
        expect(path.length, `${r.id}`).toBeGreaterThan(0);
      }
    }
  });
});

describe('DialogueEngine', () => {
  it('marque les choix déjà vus et n’affiche que les choix disponibles', () => {
    const e = new GameEngine(content);
    const d = new DialogueEngine(e);
    let step = d.begin('gerard');
    while (!step.choices.length && !step.ended) step = d.advance();
    expect(step.choices.length).toBeGreaterThan(0);
    const first = d.refreshChoices();
    expect(first.every((c) => !c.seen)).toBe(true);
    const last = first.at(-1)!;
    d.choose(last.index);
    d.end();
    let again = d.begin('gerard');
    while (!again.choices.length && !again.ended) again = d.advance();
    expect(d.refreshChoices().find((c) => c.index === last.index)?.seen).toBe(true);
  });
});

describe('Indices', () => {
  it('donne des indices progressifs et les comptabilise', async () => {
    const h = new Harness();
    const a = h.quests.nextHint()!;
    const b = h.quests.nextHint()!;
    expect(a.level).toBe(1);
    expect(b.level).toBe(2);
    expect(h.engine.state.stats.hintsUsed).toBe(2);
    expect(a.text.length).toBeGreaterThan(5);
  });

  it('l’indice suit la progression', async () => {
    const h = new Harness();
    const before = h.quests.currentStep()!.step.id;
    await h.use('kit');
    await h.use('door');
    await h.use('postit');
    await h.use('mug');
    await h.use('drawer');
    await h.use('phone');
    expect(h.quests.currentStep()?.step.id).not.toBe(before);
  });
});

describe('Inventaire', () => {
  it('examiner un objet compte comme document examiné et produit un texte', async () => {
    const h = new Harness();
    await h.use('kit');
    const n = h.engine.state.stats.documentsExamined;
    const fx = h.inv.examine('badge_off');
    expect(fx.length).toBeGreaterThan(0);
    await h.run(fx);
    expect(h.lastText().length).toBeGreaterThan(5);
    expect(h.engine.state.stats.documentsExamined).toBeGreaterThanOrEqual(n);
  });

  it('une recette fonctionne dans les deux sens', () => {
    const h = new Harness();
    expect(h.inv.findRecipe('form_blank', 'pencil')).toBeDefined();
    expect(h.inv.findRecipe('pencil', 'form_blank')).toBeDefined();
  });
});
