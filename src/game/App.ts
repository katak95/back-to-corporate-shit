import Phaser from 'phaser';
import { content } from '../content';
import type { Effect, GameState, GaugeId, HotspotDef, Line, Point, Profile, Settings } from '../types';
import { AchievementManager } from '../engine/AchievementManager';
import type { ChoiceView } from '../engine/DialogueEngine';
import { Director, type Presenter } from '../engine/Director';
import { GameEngine } from '../engine/GameEngine';
import { InteractionEngine, type Verb } from '../engine/InteractionEngine';
import { InventoryEngine } from '../engine/InventoryEngine';
import { PuzzleEngine } from '../engine/PuzzleEngine';
import { QuestEngine } from '../engine/QuestEngine';
import { SaveManager, browserStore, type KeyValueStore } from '../engine/SaveManager';
import { AudioManager } from '../audio/AudioManager';
import { RoomScene, WORLD_H, WORLD_W } from '../scenes/RoomScene';
import { DialogueBox } from '../ui/DialogueBox';
import { Hud } from '../ui/Hud';
import { PuzzleUI } from '../ui/Puzzles';
import { Screens } from '../ui/Screens';
import { DebugPanel } from '../ui/Debug';
import { h, sleep } from '../ui/dom';

export interface AppOptions {
  debug: boolean;
  test: boolean;
  store?: KeyValueStore;
}

type Mode = 'title' | 'intro' | 'play' | 'ending' | 'closed';

/**
 * Contrôleur principal : relie les moteurs (logique pure), la scène Phaser
 * (monde) et l'interface DOM. Implémente le Presenter du Director.
 */
export class App implements Presenter {
  readonly saves: SaveManager;
  readonly profile: Profile;
  readonly ach: AchievementManager;
  readonly engine: GameEngine;
  readonly director: Director;
  readonly inv: InventoryEngine;
  readonly inter: InteractionEngine;
  readonly puzzles: PuzzleEngine;
  readonly quests: QuestEngine;
  readonly audio = new AudioManager();
  readonly frame: HTMLElement;
  readonly ui: HTMLElement;
  readonly hud: Hud;
  readonly dialogue: DialogueBox;
  readonly puzzleUI: PuzzleUI;
  readonly screens: Screens;
  private fade: HTMLElement;
  private game!: Phaser.Game;
  scene!: RoomScene;
  mode: Mode = 'title';
  private locked = false;
  private clickTeleport = false;
  private debugPanel?: DebugPanel;
  private lastTick = performance.now();
  private uiDirty = false;
  readonly errors: string[] = [];

  constructor(host: HTMLElement, readonly opts: AppOptions) {
    this.saves = new SaveManager(opts.store ?? browserStore());
    this.profile = this.saves.loadProfile();
    this.ach = new AchievementManager(content.achievements, this.profile, () => this.saves.saveProfile(this.profile));
    this.engine = new GameEngine(content);
    this.engine.hasAchievement = (id) => this.ach.has(id);
    this.engine.unlockAchievement = (id) => this.unlock(id);
    this.engine.endingsFound = () => Object.keys(this.profile.endings).length;
    this.director = new Director(this.engine, this);
    this.inv = new InventoryEngine(this.engine);
    this.inter = new InteractionEngine(this.engine);
    this.puzzles = new PuzzleEngine(this.engine);
    this.quests = new QuestEngine(this.engine);

    const stage = h('div', { id: 'stage' });
    this.ui = h('div', { id: 'ui' });
    this.fade = h('div', { class: 'fade' });
    this.frame = h('div', { id: 'frame' }, stage, this.ui);
    const rotateHint = h('div', { class: 'rotate-hint', id: 'rotate-hint' }, h('span', {}, '⟳'), ' Plus confortable en paysage (le portrait reste jouable).', h('button', { onclick: () => rotateHint.remove() }, 'OK'));
    host.append(this.frame, rotateHint);
    window.setTimeout(() => {
      rotateHint.classList.add('out');
      window.setTimeout(() => rotateHint.remove(), 500);
    }, 7000);
    this.hud = new Hud(this.ui, content.items, {
      journal: () => void this.openJournal(),
      hint: () => void this.giveHint(),
      menu: () => void this.pauseMenu(),
      toggleHotspots: () => this.applySettings({ ...this.profile.settings, showHotspots: !this.profile.settings.showHotspots }),
      itemClick: (id) => void this.onItemClick(id),
      itemExamine: (id) => void this.act(async () => this.runFx(this.inv.examine(id))),
      deselect: () => this.select(undefined),
    });
    this.dialogue = new DialogueBox(this.ui, content.characters);
    this.puzzleUI = new PuzzleUI(this.ui, {
      puzzles: this.puzzles,
      defs: content.puzzles,
      run: (fx) => this.director.run(fx),
      inventory: () => this.engine.state.inventory,
      items: content.items,
      characters: content.characters,
      sfx: (k) => this.audio.sfx(k),
    });
    this.screens = new Screens(this.ui);
    this.ui.append(this.fade);

    this.engine.events.on('change', () => this.markDirty());
    this.engine.events.on('gauge', (g) => this.mode === 'play' && this.hud.gaugeDelta(g.gauge, g.delta));
    this.engine.events.on('itemAdded', (e) => {
      if (!e.silent) this.flashInventory(e.item);
    });

    const unlockAudio = () => this.audio.unlock();
    window.addEventListener('pointerdown', unlockAudio, { capture: true });
    window.addEventListener('keydown', unlockAudio, { capture: true });
    window.addEventListener('keydown', (e) => this.onKey(e));
    document.addEventListener('visibilitychange', () => document.hidden && this.autosave());
    window.addEventListener('pagehide', () => this.autosave());
    window.addEventListener('error', (e) => this.errors.push(String(e.message)));
    window.setInterval(() => this.tick(), 1000);
  }

  async boot(): Promise<void> {
    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'stage',
      width: WORLD_W,
      height: WORLD_H,
      backgroundColor: '#0f1b33',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      input: { activePointers: 2 },
      render: { antialias: true, powerPreference: 'high-performance' },
      banner: false,
      scene: [],
    });
    const scene = new RoomScene();
    scene.cb = {
      onHotspotDown: (hs, p, button, touch) => void this.onHotspot(hs, p, button, touch),
      onFloorDown: (p) => void this.onFloor(p),
      onHover: (hs, p) => this.onHover(hs, p),
      isVisible: (hs) => this.engine.check(hs.visibleIf),
      isPropVisible: (pr) => this.engine.check(pr.visibleIf),
    };
    const ready = new Promise<void>((r) => this.game.events.once('room-ready', r));
    this.game.scene.add('room', scene, true);
    await ready;
    this.scene = scene;
    this.applySettings(this.profile.settings, false);
    if (this.opts.debug) this.setupDebug();
    await this.showTitle();
  }

  // =================================================================== Écrans
  async showTitle(): Promise<void> {
    this.mode = 'title';
    this.hud.show(false);
    this.dialogue.close();
    this.audio.music('title');
    await this.screens.title(
      this.saves.hasGame(),
      {
        newGame: () => void this.newGame(),
        continueGame: () => void this.continueGame(),
        settings: () => void this.openSettings(),
        credits: () => void this.screens.credits(),
        achievements: () => void this.screens.achievements(this.ach.list()),
        quit: () => void this.quit(),
      },
      { achievements: `${this.ach.unlockedCount}/${this.ach.total}`, endings: `${Object.keys(this.profile.endings).length}/${Object.keys(content.endings).length}` },
    );
  }

  async newGame(): Promise<void> {
    if (this.saves.hasGame()) {
      const ok = await this.screens.confirm('Nouvelle partie', 'Une partie est en cours. La recommencer ? (Vos succès et fins découvertes sont conservés.)', 'Recommencer', 'Annuler');
      if (!ok) return;
    }
    this.saves.clearGame();
    this.engine.reset();
    this.profile.gamesStarted++;
    this.saves.saveProfile(this.profile);
    this.mode = 'intro';
    await this.screens.intro((k) => this.audio.music(k));
    await this.enterGame(true);
  }

  async continueGame(): Promise<void> {
    const s = this.saves.loadGame();
    if (!s) return;
    this.engine.reset(s);
    await this.enterGame(false);
  }

  /** Reprend au dernier moment décisif (avant un choix de fin). */
  async loadCheckpoint(): Promise<void> {
    const cp = this.saves.loadCheckpoint();
    if (!cp) return;
    const s = structuredClone(cp.state);
    delete s.endingReached;
    this.engine.reset(s);
    await this.enterGame(false);
    this.hud.toast('Moment décisif', cp.label, 'info');
  }

  private async enterGame(fresh: boolean): Promise<void> {
    this.screens.hideScreen();
    this.screens.closeModal();
    this.mode = 'play';
    const s = this.engine.state;
    const room = content.rooms[s.room]!;
    await this.scene.showRoom(room, s.pos, s.facing);
    this.audio.music(room.music ?? 'elevator');
    this.hud.show(true);
    this.refreshUi();
    if (fresh) this.hud.toast('Commandes', this.touch ? 'Touchez une zone pour agir. Touchez un objet de l’inventaire puis une zone pour l’utiliser.' : 'Clic gauche : agir · Clic droit : examiner · Objet sélectionné + clic : l’utiliser.', 'info');
    await this.act(async () => this.runFx(this.engine.roomEnterEffects(s.room)));
  }

  async quit(): Promise<void> {
    if (!this.ach.has('quit_attempt')) this.unlock('quit_attempt');
    const r = await this.screens.quitForm();
    if (r === 'close') {
      this.autosave();
      this.mode = 'closed';
      this.audio.stopMusic();
      window.close();
      // Si le navigateur refuse la fermeture d'un onglet non ouvert par script :
      this.screens.closedScreen(() => void this.showTitle());
    }
  }

  async openSettings(): Promise<void> {
    await this.screens.settings(structuredClone(this.profile.settings), (s) => this.applySettings(s), {
      wipe: async () => {
        const ok = await this.screens.confirm('Tout effacer', 'Effacer la partie, les succès, les fins et les paramètres ?', 'Tout effacer', 'Annuler');
        if (ok) {
          this.saves.wipeAll();
          location.reload();
        }
      },
    });
  }

  applySettings(s: Settings, persist = true): void {
    Object.assign(this.profile.settings, s);
    if (persist) this.saves.saveProfile(this.profile);
    this.audio.setVolumes(s.musicVolume, s.sfxVolume);
    this.dialogue.speed = s.textSpeed;
    const rm = s.reducedMotion === 'auto' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : s.reducedMotion;
    this.screens.reducedMotion = rm;
    document.documentElement.classList.toggle('reduced-motion', rm);
    if (this.scene) {
      this.scene.reducedMotion = rm;
      this.scene.setShowHotspots(s.showHotspots);
    }
    this.hud.setHotspotsActive(s.showHotspots);
  }

  private async pauseMenu(): Promise<void> {
    if (this.mode !== 'play' || this.screens.modalOpen) return;
    const item = (label: string, fn: () => void, id: string) => h('button', { class: 'menu-item', id, onclick: () => { this.screens.closeModal(); fn(); } }, label);
    await this.screens.showModal('pause', 'Pause', [
      h(
        'nav',
        { class: 'pause-menu' },
        item('Reprendre', () => undefined, 'pause-resume'),
        item('Journal de mission', () => void this.openJournal(), 'pause-journal'),
        item('Succès', () => void this.screens.achievements(this.ach.list()), 'pause-ach'),
        item('Paramètres', () => void this.openSettings(), 'pause-settings'),
        this.saves.loadCheckpoint() ? item('Revenir au dernier moment décisif', () => void this.loadCheckpoint(), 'pause-checkpoint') : '',
        item('Sauvegarder et revenir au menu', () => { this.autosave(); void this.showTitle(); }, 'pause-title'),
      ),
      h('p', { class: 'muted small' }, 'La partie est sauvegardée automatiquement après chaque action.'),
    ], 'Reprendre');
  }

  private async openJournal(): Promise<void> {
    if (this.mode !== 'play' || this.locked) return;
    await this.screens.journal(this.quests.journal(), () => this.quests.nextHint()?.text);
    this.autosave();
  }

  private async giveHint(): Promise<void> {
    if (this.mode !== 'play') return;
    await this.act(async () => {
      const hint = this.quests.nextHint();
      await this.say([{ who: 'narrator', text: hint ? `Indice ${hint.level}/3 — ${hint.text}` : 'Plus aucune mission en cours.' }]);
    });
  }

  // =================================================================== Entrées
  get touch(): boolean {
    return window.matchMedia('(pointer: coarse)').matches;
  }

  busyReason(): Record<string, boolean | string> {
    return { mode: this.mode, locked: this.locked, director: this.director.busy, modal: this.screens.modalOpen, screen: this.screens.screenOpen, puzzle: this.puzzleUI.open, dialogue: this.dialogue.visible };
  }

  private get blocked(): boolean {
    return this.mode !== 'play' || this.locked || this.director.busy || this.screens.modalOpen || this.screens.screenOpen || this.puzzleUI.open || this.dialogue.visible;
  }

  /** Exécute une action joueur en exclusivité, puis sauvegarde. */
  async act(fn: () => Promise<void>): Promise<void> {
    if (this.blocked) return;
    this.locked = true;
    this.hud.closeMenu();
    this.hud.hover(null, 0, 0);
    try {
      await fn();
      this.engine.checkAutoAchievements();
    } catch (err) {
      console.error(err);
      this.errors.push(String(err));
    } finally {
      this.locked = false;
      this.refreshUi();
      this.autosave();
    }
  }

  private async runFx(effects: Effect[]): Promise<void> {
    await this.director.run(effects);
  }

  private onHover(hs: HotspotDef | null, p: Point): void {
    if (this.blocked || !hs) {
      this.frame.dataset.cursor = this.blocked ? 'wait' : 'walk';
      this.hud.hover(null, 0, 0);
      return;
    }
    const sel = this.hud.selected ? content.items[this.hud.selected] : undefined;
    const label = sel ? `Utiliser ${sel.name} → ${hs.name}` : `${hs.name}`;
    this.frame.dataset.cursor = sel ? 'item' : hs.kind === 'exit' ? 'exit' : hs.kind === 'character' ? 'talk' : hs.kind === 'pickup' ? 'take' : 'use';
    if (!this.touch) this.hud.hover(label, p.x, p.y);
  }

  private async onHotspot(hs: HotspotDef, p: Point, button: 'left' | 'right', touch: boolean): Promise<void> {
    if (this.clickTeleport) return this.onFloor(p);
    if (this.blocked) return;
    if (this.hud.menuOpen) this.hud.closeMenu();
    const sel = this.hud.selected;
    if (sel) return this.useItemOn(sel, hs);
    if (button === 'right') return this.interact(hs, 'look');
    if (touch && hs.kind !== 'exit') {
      this.hud.actionMenu(hs, p.x, p.y, [
        { label: 'Examiner', fn: () => void this.interact(hs, 'look') },
        { label: this.inter.primaryVerbLabel(hs), fn: () => void this.interact(hs, 'use'), primary: true },
      ]);
      return;
    }
    return this.interact(hs, 'use');
  }

  private async onFloor(p: Point): Promise<void> {
    if (this.clickTeleport && this.mode === 'play') {
      this.scene.teleport(p);
      this.syncPos();
      return;
    }
    if (this.hud.menuOpen) {
      this.hud.closeMenu();
      return;
    }
    if (this.blocked) return;
    if (this.hud.selected) {
      this.select(undefined);
      return;
    }
    await this.scene.walkTo(p);
    this.syncPos();
    this.autosave();
  }

  private walkTarget(hs: HotspotDef): Point {
    if (hs.walkTo) return hs.walkTo;
    return this.scene.nearestWalkable({ x: hs.rect.x + hs.rect.w / 2, y: hs.rect.y + hs.rect.h + 40 });
  }

  private async approach(hs: HotspotDef): Promise<void> {
    await this.scene.walkTo(this.walkTarget(hs));
    if (hs.facing) this.scene.setFacing(hs.facing);
    this.syncPos();
  }

  /** Interaction avec une zone (chemin identique pour souris, toucher et API de test). */
  async interact(hs: HotspotDef, verb: Verb): Promise<void> {
    await this.act(async () => {
      if (verb === 'use') await this.approach(hs);
      else this.faceTowards(hs);
      await this.runFx(this.inter.interact(hs, verb));
    });
  }

  async useItemOn(item: string, hs: HotspotDef): Promise<void> {
    await this.act(async () => {
      await this.approach(hs);
      const fx = this.inter.useItemOn(item, hs);
      this.select(undefined);
      await this.runFx(fx);
    });
  }

  private faceTowards(hs: HotspotDef): void {
    const pos = this.scene.position;
    const cx = hs.rect.x + hs.rect.w / 2;
    if (Math.abs(cx - pos.x) > 120) this.scene.setFacing(cx < pos.x ? 'left' : 'right');
    else this.scene.setFacing('back');
  }

  private async onItemClick(id: string): Promise<void> {
    if (this.blocked) return;
    const sel = this.hud.selected;
    if (!sel) return this.select(id);
    if (sel === id) return this.select(undefined);
    this.select(undefined);
    await this.act(async () => this.runFx(this.inv.combine(sel, id)));
  }

  select(id: string | undefined): void {
    this.hud.selected = id;
    this.frame.classList.toggle('item-selected', !!id);
    this.refreshUi();
  }

  private flashInventory(item: string): void {
    window.setTimeout(() => {
      const el = this.ui.querySelector(`.slot[data-item="${item}"]`);
      el?.classList.add('new');
      window.setTimeout(() => el?.classList.remove('new'), 1600);
    }, 50);
  }

  private onKey(e: KeyboardEvent): void {
    if (this.mode !== 'play') return;
    if ((e.target as HTMLElement).closest('input, select, textarea')) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      if (this.hud.selected) this.select(undefined);
      else if (!this.screens.modalOpen && !this.puzzleUI.open && !this.dialogue.visible) void this.pauseMenu();
    } else if (this.blocked) return;
    else if (k === 'j') void this.openJournal();
    else if (k === 'i') void this.giveHint();
    else if (k === 'g') this.hud.toggleGauges();
    else if (k === 'h') this.applySettings({ ...this.profile.settings, showHotspots: !this.profile.settings.showHotspots });
  }

  // =================================================================== Boucle / état
  private tick(): void {
    const now = performance.now();
    const dt = now - this.lastTick;
    this.lastTick = now;
    if (this.mode === 'play' && !document.hidden && !this.engine.state.endingReached) {
      this.engine.state.playTimeMs += Math.min(dt, 5000);
      if (Math.round(now / 1000) % 15 === 0) this.autosave();
    }
  }

  private syncPos(): void {
    if (!this.scene?.room) return;
    this.engine.state.pos = this.scene.position;
    this.engine.state.facing = this.scene.facing;
  }

  autosave(): void {
    if (this.mode !== 'play' || this.engine.state.endingReached) return;
    this.syncPos();
    this.saves.saveGame(this.engine.state);
  }

  private markDirty(): void {
    if (this.uiDirty) return;
    this.uiDirty = true;
    requestAnimationFrame(() => {
      this.uiDirty = false;
      this.refreshUi();
    });
  }

  refreshUi(): void {
    const s = this.engine.state;
    const ch = content.chapters.find((c) => c.id === s.chapter);
    this.hud.update(s, this.engine.clockLabel(), ch ? `Chapitre ${ch.number} — ${ch.title}` : '');
    this.scene?.refreshProps();
    this.debugPanel?.render();
  }

  private unlock(id: string): boolean {
    const isNew = this.ach.unlock(id);
    if (isNew) {
      const a = content.achievements[id]!;
      this.hud.toast(a.title, a.description);
      this.audio.sfx('achievement');
    }
    return isNew;
  }

  // =================================================================== Presenter
  say(lines: Line[]): Promise<void> {
    this.hud.closeMenu();
    return this.dialogue.say(lines);
  }
  dialogueOpen(npc: string): void {
    this.dialogue.open(npc);
  }
  dialogueChoose(choices: ChoiceView[]): Promise<number> {
    return this.dialogue.choose(choices);
  }
  dialogueClose(): void {
    this.dialogue.close();
  }
  openPuzzle(id: string): Promise<void> {
    return this.puzzleUI.show(id);
  }

  async gotoRoom(room: string, spawn?: string): Promise<void> {
    const def = content.rooms[room];
    if (!def) throw new Error(`Pièce inconnue : ${room}`);
    const rm = this.screens.reducedMotion;
    this.fade.classList.add('on');
    await sleep(rm ? 60 : 320);
    this.engine.enterRoom(room, spawn);
    await this.scene.showRoom(def, this.engine.state.pos, this.engine.state.facing);
    if (def.music) this.audio.music(def.music);
    this.refreshUi();
    this.fade.classList.remove('on');
    await sleep(rm ? 30 : 250);
    this.autosave();
    await this.director.run(this.engine.roomEnterEffects(room));
  }

  async showEnding(id: string): Promise<void> {
    const e = content.endings[id];
    if (!e) throw new Error(`Fin inconnue : ${id}`);
    const s = this.engine.state;
    s.endingReached = id;
    this.mode = 'ending';
    this.saves.clearGame();
    this.ach.recordEnding(id);
    this.unlock(e.achievement);
    if (s.stats.hintsUsed === 0) this.unlock('hint_free');
    this.engine.checkAutoAchievements();
    this.dialogue.close();
    this.hud.show(false);
    this.audio.music(e.music);
    const snapshot = structuredClone(s);
    await this.screens.ending(
      e,
      snapshot,
      {
        endingsFound: Object.keys(this.profile.endings).length,
        endingsTotal: Object.keys(content.endings).length,
        achievements: `${this.ach.unlockedCount}/${this.ach.total}`,
        hasCheckpoint: !!this.saves.loadCheckpoint(),
      },
      {
        certificate: () => void this.screens.downloadCertificate(e, snapshot),
        survey: () => void this.screens.survey(() => this.unlock('survey')),
        checkpoint: () => void this.loadCheckpoint(),
        restart: () => void this.newGame(),
        menu: () => void this.showTitle(),
      },
    );
  }

  playAnim(id: string): Promise<void> {
    return this.scene.playAnim(id);
  }

  async chapterCard(id: string): Promise<void> {
    const ch = content.chapters.find((c) => c.id === id);
    if (!ch) return;
    if (!this.engine.state.seenChapters.includes(id)) this.engine.state.seenChapters.push(id);
    this.refreshUi();
    await this.screens.chapterCard(ch);
  }

  sfx(id: string): void {
    this.audio.sfx(id);
  }
  music(id: string): void {
    this.audio.music(id);
  }
  notify(text: string): void {
    this.hud.notify(text);
  }
  checkpoint(label: string): void {
    this.syncPos();
    this.saves.saveCheckpoint(structuredClone(this.engine.state), label);
  }
  wait(ms: number): Promise<void> {
    return sleep(this.screens.reducedMotion ? Math.min(ms, 150) : ms);
  }

  // =================================================================== Debug & tests
  private setupDebug(): void {
    this.scene.setDebug(true);
    this.debugPanel = new DebugPanel(this.ui, {
      state: () => this.engine.state,
      content,
      goto: async (room, spawn) => {
        if (this.mode !== 'play') {
          this.engine.reset();
          await this.enterGame(false);
        }
        await this.gotoRoom(room, spawn);
      },
      give: (item) => {
        this.engine.addItem(item);
        this.refreshUi();
      },
      setGauge: (g: GaugeId, v) => {
        this.engine.changeGauge(g, v - this.engine.state.gauges[g]);
        this.refreshUi();
      },
      setFlag: (f, v) => {
        this.engine.state.flags[f] = v;
        this.refreshUi();
      },
      runDialogue: (id) => this.act(() => this.director.runDialogue(id)),
      openPuzzle: (id) => this.act(() => this.puzzleUI.show(id)),
      ending: (id) => this.act(() => this.director.run([{ type: 'ending', id }])),
      resetSave: () => {
        this.saves.wipeAll();
        location.reload();
      },
      setSceneDebug: (v) => this.scene.setDebug(v),
      setClickTeleport: (v) => (this.clickTeleport = v),
      refresh: () => this.refreshUi(),
    });
  }

  /** API exposée en mode test/debug : les actions passent par les mêmes chemins que l'interface. */
  testApi(): Record<string, unknown> {
    const hs = (id: string) => {
      const x = this.inter.hotspot(id);
      if (!x) throw new Error(`Hotspot ${id} absent/invisible dans ${this.engine.state.room}`);
      return x;
    };
    // Une action de test lancée pendant que le jeu est occupé serait ignorée en silence : on la refuse.
    const ready = (fn: () => Promise<void>) => {
      if (this.blocked) throw new Error(`Action refusée : jeu occupé (${JSON.stringify(this.busyReason())})`);
      return fn();
    };
    return {
      app: this,
      state: () => this.engine.state,
      mode: () => this.mode,
      busy: () => this.blocked,
      errors: this.errors,
      use: (id: string) => ready(() => this.interact(hs(id), 'use')),
      look: (id: string) => ready(() => this.interact(hs(id), 'look')),
      useItem: (item: string, id: string) => ready(() => this.useItemOn(item, hs(id))),
      combine: (a: string, b: string) => ready(() => this.act(async () => this.runFx(this.inv.combine(a, b)))),
      hotspotCenter: (id: string) => {
        const x = hs(id);
        return { x: x.rect.x + x.rect.w / 2, y: x.rect.y + x.rect.h / 2 };
      },
      achievements: () => Object.keys(this.profile.achievements),
      endings: () => Object.keys(this.profile.endings),
    };
  }
}

export type { GameState };
