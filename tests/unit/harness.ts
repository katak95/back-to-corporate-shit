import { content } from '../../src/content';
import { AchievementManager } from '../../src/engine/AchievementManager';
import type { ChoiceView } from '../../src/engine/DialogueEngine';
import { Director, type Presenter } from '../../src/engine/Director';
import { GameEngine } from '../../src/engine/GameEngine';
import { InteractionEngine } from '../../src/engine/InteractionEngine';
import { InventoryEngine } from '../../src/engine/InventoryEngine';
import { PuzzleEngine } from '../../src/engine/PuzzleEngine';
import { QuestEngine } from '../../src/engine/QuestEngine';
import { MemoryStore, SaveManager } from '../../src/engine/SaveManager';
import type { Effect, Line, Profile } from '../../src/types';

/**
 * Harnais « sans écran » : rejoue le jeu à travers les mêmes moteurs que
 * l'interface, avec un Presenter scripté.
 */
export class Harness implements Presenter {
  engine: GameEngine;
  director: Director;
  inv: InventoryEngine;
  inter: InteractionEngine;
  puzzles: PuzzleEngine;
  quests: QuestEngine;
  saves: SaveManager;
  profile: Profile;
  ach: AchievementManager;
  log: Line[] = [];
  choiceQueue: string[] = [];
  endingShown?: string;
  checkpoints: string[] = [];
  /** Solutions des énigmes, consommées à l'ouverture. */
  puzzleScripts: Record<string, () => Promise<void>> = {};
  strictChoices = true;

  constructor(store = new MemoryStore()) {
    this.saves = new SaveManager(store);
    this.profile = this.saves.loadProfile();
    this.ach = new AchievementManager(content.achievements, this.profile, () => this.saves.saveProfile(this.profile));
    this.engine = new GameEngine(content);
    this.engine.hasAchievement = (id) => this.ach.has(id);
    this.engine.unlockAchievement = (id) => this.ach.unlock(id);
    this.engine.endingsFound = () => Object.keys(this.profile.endings).length;
    this.director = new Director(this.engine, this);
    this.inv = new InventoryEngine(this.engine);
    this.inter = new InteractionEngine(this.engine);
    this.puzzles = new PuzzleEngine(this.engine);
    this.quests = new QuestEngine(this.engine);
    this.installDefaultScripts();
  }

  // -- Presenter ---------------------------------------------------------
  async say(lines: Line[]) {
    this.log.push(...lines);
  }
  dialogueOpen() {}
  dialogueClose() {}
  async dialogueChoose(choices: ChoiceView[]): Promise<number> {
    const want = this.choiceQueue[0];
    if (want !== undefined) {
      const c = choices.find((x) => x.text.includes(want));
      if (c) {
        this.choiceQueue.shift();
        return c.index;
      }
      if (this.strictChoices && !/(merci|revoir|plus tard|Rien|Reposer|Quitter|Bonne soirée|prêt|Au revoir)/i.test(choices.map((c) => c.text).join('|'))) {
        throw new Error(`Choix introuvable « ${want} » parmi : ${choices.map((c) => c.text).join(' | ')}`);
      }
    }
    // Sortie par défaut : dernier choix (« au revoir »)
    return choices[choices.length - 1]!.index;
  }
  async openPuzzle(id: string) {
    const s = this.puzzleScripts[id];
    if (!s) throw new Error(`Pas de script pour l'énigme ${id}`);
    await s();
  }
  async gotoRoom(room: string, spawn?: string) {
    this.engine.enterRoom(room, spawn);
    await this.director.run(this.engine.roomEnterEffects(room));
  }
  async showEnding(id: string) {
    this.endingShown = id;
    const e = content.endings[id]!;
    this.ach.recordEnding(id);
    this.ach.unlock(e.achievement);
    this.engine.checkAutoAchievements();
  }
  async playAnim() {}
  async chapterCard() {}
  sfx() {}
  music() {}
  notify() {}
  checkpoint(label: string) {
    this.checkpoints.push(label);
    this.saves.saveCheckpoint(structuredClone(this.engine.state), label);
  }
  async wait() {}

  // -- Actions joueur -------------------------------------------------------
  private hs(id: string) {
    const h = this.inter.hotspot(id);
    if (!h) throw new Error(`Hotspot ${id} invisible ou absent dans ${this.engine.state.room}`);
    return h;
  }
  async run(effects: Effect[]) {
    await this.director.run(effects);
    this.engine.checkAutoAchievements();
  }
  async use(id: string, ...choices: string[]) {
    this.choiceQueue.push(...choices);
    await this.run(this.inter.interact(this.hs(id), 'use'));
    this.choiceQueue = [];
  }
  async look(id: string) {
    await this.run(this.inter.interact(this.hs(id), 'look'));
  }
  async useItem(item: string, id: string, ...choices: string[]) {
    if (!this.inv.has(item)) throw new Error(`Objet absent : ${item}`);
    this.choiceQueue.push(...choices);
    await this.run(this.inter.useItemOn(item, this.hs(id)));
    this.choiceQueue = [];
  }
  async combine(a: string, b: string) {
    await this.run(this.inv.combine(a, b));
  }
  async talk(id: string, ...choices: string[]) {
    await this.use(id, ...choices);
  }
  has(item: string) {
    return this.engine.state.inventory.includes(item);
  }
  get room() {
    return this.engine.state.room;
  }
  lastText(n = 1) {
    return this.log.slice(-n).map((l) => l.text).join('\n');
  }

  /** Scripts par défaut : la bonne réponse. */
  private installDefaultScripts() {
    const keypad = (id: string, code: string) => async () => {
      const r = this.puzzles.keypad(id, code);
      await this.director.run(r.effects);
    };
    const quiz = (id: string) => async () => {
      const p = content.puzzles[id];
      if (p?.type !== 'quiz') throw new Error();
      while (!this.puzzles.isSolved(id)) {
        const q = this.puzzles.quizQuestion(id)!;
        const idx = q.answers.findIndex((a) => a.correct);
        const r = this.puzzles.quizAnswer(id, idx);
        await this.director.run(r.effects);
      }
    };
    this.puzzleScripts = {
      phone_bureau: keypad('phone_bureau', '4217'),
      cabinet_code: keypad('cabinet_code', '1984'),
      cyber_quiz: quiz('cyber_quiz'),
      hr_quiz: quiz('hr_quiz'),
      org_chart: async () => {
        const p = content.puzzles.org_chart;
        if (p?.type !== 'slots') throw new Error();
        const r = this.puzzles.slots('org_chart', Object.fromEntries(p.slots.map((s) => [s.id, s.answer])));
        await this.director.run(r.effects);
      },
      codir: async () => {
        for (const item of ['ppt_full', 'ppt_full', 'chart_enriched', 'orgchart_fixed', 'hr_cert', 'it_ticket', 'badge_temp', 'b42_stamped']) {
          const r = this.puzzles.codirPresent('codir', item);
          if (!r.ok) throw new Error(`CODIR a refusé ${item} : ${r.text}`);
          await this.director.run(r.effects);
        }
      },
    };
  }
}

/** Parcours principal jusqu'au hall, autorisation validée. Retourne le harnais. */
export async function playMainPath(h = new Harness()): Promise<Harness> {
  // Chapitre 1
  await h.use('kit');
  await h.use('door');
  await h.use('postit');
  await h.use('mug');
  await h.use('drawer');
  await h.use('carton');
  await h.use('phone');
  await h.use('door');
  // Chapitre 2
  await h.use('door_dsi');
  await h.talk('gerard', 'Mon badge');
  await h.look('poster_cyber');
  await h.use('binders', 'PRA');
  await h.talk('gerard', 'PRA-7');
  await h.use('cabinet');
  await h.combine('form_blank', 'pencil');
  await h.talk('gerard', 'ticket papier');
  await h.use('training_pc');
  await h.talk('gerard');
  await h.use('exit');
  // Hall : consignes du vigile
  await h.use('elevator');
  await h.talk('vigile', 'Comment');
  await h.use('elevator');
  // Chapitre 3
  await h.use('door_openspace');
  await h.use('printer', 'B-42', 'NOTE_REORG', 'FINAL_V12');
  await h.combine('b42', 'pencil');
  await h.talk('sophie', 'Qui peut signer', 'tampon');
  await h.useItem('mug', 'sophie');
  await h.combine('stamp', 'b42_filled');
  await h.use('orgchart');
  await h.combine('orgchart_old', 'pencil');
  await h.talk('philippe', 'signer');
  await h.talk('marc', 'sortir du bâtiment', 'PowerPoint');
  await h.talk('bruno', 'conseil');
  await h.combine('excel_chart', 'pencil');
  await h.combine('ppt', 'chart_enriched');
  await h.use('exit');
  // Chapitre 4
  await h.use('door_rh');
  await h.talk('isabelle');
  await h.talk('nathalie', 'module');
  await h.use('training_pc');
  await h.talk('isabelle');
  await h.use('exit');
  // Inscription CODIR
  await h.use('door_openspace');
  await h.talk('sophie', 'CODIR');
  await h.use('exit');
  // Chapitre 5
  await h.use('door_codir');
  await h.use('remote');
  await h.talk('president', 'Commencer', 'Non merci');
  await h.use('exit');
  // Chapitre 6
  await h.use('elevator');
  await h.useItem('exit_auth', 'vigile');
  return h;
}
