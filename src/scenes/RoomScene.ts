import Phaser from 'phaser';
import type { Facing, HotspotDef, Point, PropDef, RoomDef } from '../types';
import { Pathfinder, pointInPolygon } from '../engine/Pathfinder';
import { ASSET_BY_KEY } from '../art/manifest';
import { finalUrl, paintAsset } from '../art/registry';
import { SPRITE_FRAME } from '../art/characters';

export const WORLD_W = 1920;
export const WORLD_H = 1080;
/** Échelle d’Éric au premier plan (sprite 640 px de haut) : même taille qu’un PNJ placé au même endroit. */
const ERIC_BASE = 1.04;
const WALK_SPEED = 430; // px/s au premier plan

export interface SceneCallbacks {
  onHotspotDown(h: HotspotDef, p: Point, button: 'left' | 'right', touch: boolean): void;
  onFloorDown(p: Point): void;
  onHover(h: HotspotDef | null, p: Point): void;
  isVisible(h: HotspotDef): boolean;
  isPropVisible(p: PropDef): boolean;
}

/** Charge (une fois) la texture d'une clé : fichier définitif sinon placeholder procédural. */
export async function ensureTexture(scene: Phaser.Scene, key: string): Promise<void> {
  if (scene.textures.exists(key)) return;
  const def = ASSET_BY_KEY[key];
  if (!def) throw new Error(`Texture inconnue : ${key}`);
  const url = finalUrl(key);
  let source: HTMLImageElement | HTMLCanvasElement;
  if (url) {
    source = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Échec du chargement ${url}`));
      img.src = url;
    }).catch(() => paintAsset(key));
  } else {
    source = paintAsset(key);
  }
  if (scene.textures.exists(key)) return;
  if (def.frames) {
    if (source instanceof HTMLCanvasElement) {
      const t = scene.textures.addCanvas(key, source)!;
      addFrames(t, def.frames.frameWidth, def.frames.frameHeight, source.width, source.height);
    } else {
      scene.textures.addSpriteSheet(key, source, { frameWidth: def.frames.frameWidth, frameHeight: def.frames.frameHeight });
    }
  } else if (source instanceof HTMLCanvasElement) {
    scene.textures.addCanvas(key, source);
  } else {
    scene.textures.addImage(key, source);
  }
}

function addFrames(t: Phaser.Textures.Texture, fw: number, fh: number, w: number, h: number): void {
  let i = 0;
  for (let y = 0; y + fh <= h; y += fh) for (let x = 0; x + fw <= w; x += fw) t.add(i++, 0, x, y, fw, fh);
}

type Dir = 'front' | 'back' | 'side';

export class RoomScene extends Phaser.Scene {
  cb!: SceneCallbacks;
  room?: RoomDef;
  private bg?: Phaser.GameObjects.Image;
  private props = new Map<string, Phaser.GameObjects.Image>();
  private eric!: Phaser.GameObjects.Sprite;
  private shadow!: Phaser.GameObjects.Ellipse;
  private zones: { h: HotspotDef; zone: Phaser.GameObjects.Zone }[] = [];
  private outlines?: Phaser.GameObjects.Graphics;
  private debugGfx?: Phaser.GameObjects.Graphics;
  private debugLabels: Phaser.GameObjects.Text[] = [];
  private pf?: Pathfinder;
  private walkTween?: Phaser.Tweens.Tween;
  private walkResolve?: () => void;
  private dir: Dir = 'front';
  private flip = false;
  showHotspots = false;
  debug = false;
  reducedMotion = false;
  private hovered: HotspotDef | null = null;
  private breathing: Phaser.Tweens.Tween[] = [];

  constructor() {
    super('room');
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0f1b33');
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (!this.room) return;
      const pt = { x: p.worldX, y: p.worldY };
      const touch = p.wasTouch;
      const button = p.rightButtonDown() ? 'right' : 'left';
      const h = this.hotspotAt(pt, over);
      if (h) this.cb.onHotspotDown(h, pt, button, touch);
      else if (button === 'left') this.cb.onFloorDown(pt);
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (!this.room) return;
      const pt = { x: p.worldX, y: p.worldY };
      const h = this.hotspotAt(pt, over);
      if (h !== this.hovered) this.hovered = h;
      this.cb.onHover(h, pt);
      if (this.debug) this.drawDebugCursor(pt);
    });
    this.game.events.emit('room-ready');
  }

  private hotspotAt(pt: Point, over: Phaser.GameObjects.GameObject[]): HotspotDef | null {
    // Les zones sont triées : la plus petite (la plus précise) gagne.
    const cands = this.zones.filter((z) => over.includes(z.zone) && this.cb.isVisible(z.h));
    if (!cands.length) {
      const direct = this.zones.filter((z) => this.cb.isVisible(z.h) && Phaser.Geom.Rectangle.Contains(new Phaser.Geom.Rectangle(z.h.rect.x, z.h.rect.y, z.h.rect.w, z.h.rect.h), pt.x, pt.y));
      if (!direct.length) return null;
      direct.sort((a, b) => a.h.rect.w * a.h.rect.h - b.h.rect.w * b.h.rect.h);
      return direct[0]!.h;
    }
    cands.sort((a, b) => a.h.rect.w * a.h.rect.h - b.h.rect.w * b.h.rect.h);
    return cands[0]!.h;
  }

  /** Textures nécessaires à une pièce. */
  static texturesFor(room: RoomDef): string[] {
    return [room.background, ...(room.foreground ? [room.foreground] : []), ...(room.props ?? []).map((p) => p.texture), 'eric_sheet', ...((room.props ?? []).some((p) => p.texture === 'prop_gates') ? ['prop_gates_open'] : [])];
  }

  async showRoom(room: RoomDef, pos: Point, facing: Facing): Promise<void> {
    await Promise.all(RoomScene.texturesFor(room).map((k) => ensureTexture(this, k)));
    this.ensureAnims();
    this.stopWalk();
    this.clear();
    this.room = room;
    this.pf = new Pathfinder(room.walkable, room.obstacles ?? []);
    this.bg = this.add.image(0, 0, room.background).setOrigin(0).setDepth(-10000);
    this.bg.setDisplaySize(WORLD_W, WORLD_H);
    for (const p of room.props ?? []) {
      const img = this.add.image(p.x, p.y, p.texture).setOrigin(0.5, 1);
      img.setScale(p.scale ?? 1);
      img.setFlipX(!!p.flipX);
      img.setDepth(p.depth ?? p.y);
      img.setData('def', p);
      this.props.set(p.id, img);
      if (p.texture.startsWith('npc_') && !this.reducedMotion) {
        const base = p.scale ?? 1;
        this.breathing.push(this.tweens.add({ targets: img, scaleY: base * 1.012, duration: 1700 + (p.x % 400), yoyo: true, repeat: -1, ease: 'Sine.inOut' }));
      }
    }
    this.refreshProps();
    this.shadow = this.add.ellipse(pos.x, pos.y, 120, 26, 0x0a0e19, 0.3);
    this.eric = this.add.sprite(pos.x, pos.y, 'eric_sheet', 0).setOrigin(0.5, 628 / SPRITE_FRAME.h);
    this.setFacing(facing);
    this.updateEric();
    for (const h of room.hotspots) {
      const z = this.add.zone(h.rect.x, h.rect.y, h.rect.w, h.rect.h).setOrigin(0).setInteractive({ useHandCursor: false });
      z.setData('id', h.id);
      this.zones.push({ h, zone: z });
    }
    this.outlines = this.add.graphics().setDepth(20000);
    this.drawOutlines();
    if (this.debug) this.drawDebug();
  }

  private clear(): void {
    for (const t of this.breathing) t.remove();
    this.breathing = [];
    this.children.removeAll(true);
    this.props.clear();
    this.zones = [];
    this.debugLabels = [];
    this.debugGfx = undefined;
  }

  refreshProps(): void {
    for (const img of this.props.values()) {
      const def = img.getData('def') as PropDef;
      img.setVisible(this.cb.isPropVisible(def));
    }
    this.drawOutlines();
  }

  private ensureAnims(): void {
    if (this.anims.exists('walk_front')) return;
    const row = (r: number, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => ({ key: 'eric_sheet', frame: r * 7 + from + i }));
    const rows: Dir[] = ['front', 'back', 'side'];
    rows.forEach((d, r) => {
      this.anims.create({ key: `walk_${d}`, frames: row(r, 1, 6), frameRate: 10, repeat: -1 });
      this.anims.create({ key: `idle_${d}`, frames: row(r, 0, 0), frameRate: 1 });
    });
  }

  private setDir(d: Dir, flip: boolean, walking: boolean): void {
    this.dir = d;
    this.flip = flip;
    this.eric.setFlipX(flip);
    this.eric.play(`${walking ? 'walk' : 'idle'}_${d}`, true);
  }

  setFacing(f: Facing): void {
    if (f === 'left') this.setDir('side', true, false);
    else if (f === 'right') this.setDir('side', false, false);
    else this.setDir(f === 'back' ? 'back' : 'front', false, false);
  }

  get facing(): Facing {
    if (this.dir === 'side') return this.flip ? 'left' : 'right';
    return this.dir;
  }

  get position(): Point {
    return { x: this.eric.x, y: this.eric.y };
  }

  scaleAt(y: number): number {
    const s = this.room!.scale;
    const t = Phaser.Math.Clamp((y - s.yFar) / Math.max(1, s.yNear - s.yFar), 0, 1);
    return (s.far + (s.near - s.far) * t) * ERIC_BASE;
  }

  private updateEric(): void {
    const sc = this.scaleAt(this.eric.y);
    this.eric.setScale(sc);
    this.eric.setDepth(this.eric.y);
    this.shadow.setPosition(this.eric.x, this.eric.y).setScale(sc).setDepth(this.eric.y - 1);
  }

  nearestWalkable(p: Point): Point {
    return this.pf ? this.pf.nearestWalkable(p) : p;
  }

  isWalkable(p: Point): boolean {
    return !!this.room && this.room.walkable.length > 0 && pointInPolygon(p, this.room.walkable) && (this.pf?.isWalkable(p) ?? true);
  }

  /** Marche jusqu'au point (chemin A*). Se résout à l'arrivée, ou immédiatement si une nouvelle marche commence. */
  walkTo(target: Point): Promise<void> {
    this.stopWalk();
    if (!this.pf) return Promise.resolve();
    const dest = this.pf.nearestWalkable(target);
    const path = this.pf.findPath(this.position, dest);
    if (!path.length) return Promise.resolve();
    return new Promise<void>((resolve) => {
      this.walkResolve = resolve;
      const legs = [...path];
      const nextLeg = () => {
        const to = legs.shift();
        if (!to) {
          this.setDir(this.dir, this.flip, false);
          const r = this.walkResolve;
          this.walkResolve = undefined;
          r?.();
          return;
        }
        const from = this.position;
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 2) return nextLeg();
        if (Math.abs(dx) > Math.abs(dy) * 0.9) this.setDir('side', dx < 0, true);
        else this.setDir(dy < 0 ? 'back' : 'front', false, true);
        const speed = WALK_SPEED * (this.scaleAt(from.y) / ERIC_BASE);
        this.walkTween = this.tweens.add({
          targets: this.eric,
          x: to.x,
          y: to.y,
          duration: (dist / speed) * 1000,
          onUpdate: () => this.updateEric(),
          onComplete: nextLeg,
        });
      };
      nextLeg();
    });
  }

  stopWalk(): void {
    this.walkTween?.stop();
    this.walkTween = undefined;
    if (this.eric?.active) this.setDir(this.dir, this.flip, false);
    const r = this.walkResolve;
    this.walkResolve = undefined;
    r?.();
  }

  get walking(): boolean {
    return !!this.walkTween?.isPlaying();
  }

  teleport(p: Point): void {
    this.stopWalk();
    this.eric.setPosition(p.x, p.y);
    this.updateEric();
  }

  setShowHotspots(v: boolean): void {
    this.showHotspots = v;
    this.drawOutlines();
  }

  /** Surbrillance des zones interactives (aide visuelle activable). */
  drawOutlines(): void {
    if (!this.outlines || !this.room) return;
    const g = this.outlines;
    g.clear();
    if (!this.showHotspots) return;
    for (const { h } of this.zones) {
      if (!this.cb.isVisible(h)) continue;
      const cx = h.rect.x + h.rect.w / 2;
      const cy = h.rect.y + h.rect.h / 2;
      g.lineStyle(4, 0xffffff, 0.85);
      g.fillStyle(h.kind === 'exit' ? 0x34c759 : h.kind === 'character' ? 0x7cc4ff : 0xff6a13, 0.95);
      g.fillCircle(cx, cy, 12);
      g.strokeCircle(cx, cy, 16);
      g.lineStyle(2, 0xffffff, 0.35);
      g.strokeRoundedRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h, 10);
    }
  }

  // ------------------------------------------------------------------ Debug
  setDebug(v: boolean): void {
    this.debug = v;
    if (this.room) {
      if (v) this.drawDebug();
      else {
        this.debugGfx?.destroy();
        this.debugGfx = undefined;
        for (const t of this.debugLabels) t.destroy();
        this.debugLabels = [];
      }
    }
  }

  private drawDebug(): void {
    if (!this.room) return;
    this.debugGfx?.destroy();
    for (const t of this.debugLabels) t.destroy();
    this.debugLabels = [];
    const g = (this.debugGfx = this.add.graphics().setDepth(30000));
    g.fillStyle(0x34c759, 0.18);
    g.lineStyle(3, 0x34c759, 0.9);
    g.fillPoints(this.room.walkable, true);
    g.strokePoints(this.room.walkable, true);
    for (const o of this.room.obstacles ?? []) {
      g.fillStyle(0xff3b30, 0.3);
      g.fillPoints(o, true);
    }
    for (const h of this.room.hotspots) {
      const vis = this.cb.isVisible(h);
      g.lineStyle(2, vis ? 0xffd23f : 0x888888, vis ? 0.95 : 0.5);
      g.strokeRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
      if (h.walkTo) {
        g.fillStyle(0x7cc4ff, 1);
        g.fillCircle(h.walkTo.x, h.walkTo.y, 6);
      }
      this.debugLabels.push(this.add.text(h.rect.x + 4, h.rect.y + 4, h.id, { fontSize: '18px', color: vis ? '#ffd23f' : '#aaa', backgroundColor: '#000a' }).setDepth(30001));
    }
    for (const [name, sp] of Object.entries(this.room.spawns)) {
      g.fillStyle(0xff6a13, 1);
      g.fillCircle(sp.x, sp.y, 8);
      this.debugLabels.push(this.add.text(sp.x + 8, sp.y - 10, name, { fontSize: '14px', color: '#ff9a52', backgroundColor: '#000a' }).setDepth(30001));
    }
    this.debugLabels.push(this.add.text(10, 1040, '', { fontSize: '22px', color: '#fff', backgroundColor: '#000c' }).setDepth(30002).setName('coords'));
  }

  private drawDebugCursor(p: Point): void {
    const t = this.debugLabels.find((l) => l.name === 'coords');
    t?.setText(`x=${Math.round(p.x)} y=${Math.round(p.y)} ${this.isWalkable(p) ? '· praticable' : ''}`);
  }

  // ------------------------------------------------------------------ Animations
  async playAnim(id: string): Promise<void> {
    switch (id) {
      case 'gates_green': {
        const gates = [...this.props.values()].find((i) => i.texture.key === 'prop_gates');
        if (gates) {
          await ensureTexture(this, 'prop_gates_open');
          gates.setTexture('prop_gates_open');
          if (!this.reducedMotion) {
            const flash = this.add.rectangle(gates.x, gates.y - 150, 720, 300, 0x34c759, 0.35).setDepth(gates.depth + 1);
            this.tweens.add({ targets: flash, alpha: 0, duration: 700, onComplete: () => flash.destroy() });
          }
        }
        await this.delay(this.reducedMotion ? 100 : 700);
        break;
      }
      case 'walk_out': {
        await this.walkTo({ x: 960, y: 870 });
        this.setDir('back', false, true);
        const targetY = this.eric.y - 60;
        await new Promise<void>((resolve) =>
          this.tweens.add({
            targets: [this.eric, this.shadow],
            alpha: 0,
            y: targetY,
            duration: this.reducedMotion ? 200 : 1600,
            onUpdate: () => this.eric.setScale(this.scaleAt(870) * (1 - (870 - this.eric.y) / 400)),
            onComplete: () => resolve(),
          }),
        );
        break;
      }
      default:
        break;
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((r) => this.time.delayedCall(ms, r));
  }
}
