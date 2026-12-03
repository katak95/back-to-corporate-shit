/**
 * Audio : musiques et bruitages synthétisés en WebAudio (placeholders
 * audibles), remplacés automatiquement par les fichiers définitifs s'ils
 * existent dans public/assets/audio (voir src/art/manifest.ts → AUDIO).
 * Le contexte audio n'est créé qu'au premier geste de l'utilisateur.
 */
import { AUDIO } from '../art/manifest';
import { hasFinalAudio } from '../art/registry';

interface Theme {
  bpm: number;
  /** Degrés (demi-tons depuis la tonique) de la mélodie, null = silence. */
  melody: (number | null)[];
  bass: number[];
  root: number;
  wave: OscillatorType;
  pad?: boolean;
  drums?: boolean;
  swing?: number;
}

const THEMES: Record<string, Theme> = {
  title: { bpm: 112, root: 57, wave: 'triangle', drums: true, swing: 0.12, melody: [0, 3, 7, 10, null, 9, 7, 5, 3, null, 5, 7, 3, null, 0, null], bass: [0, 0, 5, 5, 3, 3, 7, 7] },
  elevator: { bpm: 96, root: 62, wave: 'sine', pad: true, swing: 0.1, melody: [4, null, 7, 11, 9, null, 7, null, 4, 2, null, 4, 7, null, null, null], bass: [0, 0, 9, 9, 2, 2, 7, 7] },
  dsi: { bpm: 84, root: 50, wave: 'square', pad: true, melody: [0, null, null, 7, null, null, 3, null, 0, null, null, 10, null, 8, null, null], bass: [0, 0, 0, 0, 8, 8, 10, 10] },
  openspace: { bpm: 118, root: 60, wave: 'triangle', drums: true, swing: 0.15, melody: [0, 4, 7, 4, 9, 7, 4, null, 2, 5, 9, 5, 7, null, 4, null], bass: [0, 0, 9, 9, 5, 5, 7, 7] },
  rh: { bpm: 76, root: 64, wave: 'sine', pad: true, melody: [0, null, 4, null, 7, null, 6, null, 4, null, 2, null, 1, null, null, null], bass: [0, 0, 5, 5, 6, 6, 4, 4] },
  codir: { bpm: 132, root: 45, wave: 'sawtooth', drums: true, melody: [0, 0, 3, 0, 7, 6, 3, null, 0, 0, 3, 0, 8, 7, 3, null], bass: [0, 0, 0, 0, 8, 8, 6, 6] },
  hall: { bpm: 70, root: 55, wave: 'sine', pad: true, melody: [7, null, null, null, 12, null, null, null, 11, null, 7, null, 9, null, null, null], bass: [0, 0, 5, 5, 9, 9, 7, 7] },
  triumph: { bpm: 126, root: 60, wave: 'sawtooth', drums: true, melody: [0, 4, 7, 12, null, 12, 11, 12, 14, null, 12, null, 7, 9, 12, null], bass: [0, 0, 5, 5, 7, 7, 0, 0] },
  rebel: { bpm: 150, root: 52, wave: 'square', drums: true, melody: [0, 0, 3, 5, 7, null, 5, 3, 10, null, 7, 5, 3, null, 0, null], bass: [0, 0, 0, 0, 10, 10, 8, 8] },
  roots: { bpm: 120, root: 62, wave: 'triangle', drums: true, swing: 0.08, melody: [0, 2, 4, 7, 9, null, 7, 4, 2, 4, 7, null, 4, 2, 0, null], bass: [0, 0, 7, 7, 9, 9, 5, 5] },
};

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

export class AudioManager {
  private ctx?: AudioContext;
  private musicGain?: GainNode;
  private sfxGain?: GainNode;
  private current?: { key: string; stop: () => void };
  private wanted?: string;
  /** Bus des fichiers définitifs (niveaux différents des sons synthétisés). */
  private fileMusicGain?: GainNode;
  private fileSfxGain?: GainNode;
  private fileMusic?: HTMLAudioElement;
  /** Bruitages définitifs décodés une fois pour toutes (pas de latence, pas de blocage autoplay). */
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private musicVol = 0.55;
  private sfxVol = 0.8;

  /** Appelé au premier geste (clic, touche, toucher). */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.fileMusicGain = this.ctx.createGain();
    this.fileSfxGain = this.ctx.createGain();
    for (const g of [this.musicGain, this.sfxGain, this.fileMusicGain, this.fileSfxGain]) g.connect(this.ctx.destination);
    this.applyVolumes();
    this.preloadSfx();
    document.addEventListener('visibilitychange', () => this.onVisibility());
    if (this.wanted) {
      const w = this.wanted;
      this.wanted = undefined;
      this.music(w);
    }
  }

  setVolumes(music: number, sfx: number): void {
    this.musicVol = music;
    this.sfxVol = sfx;
    this.applyVolumes();
  }

  private applyVolumes(): void {
    if (this.musicGain) this.musicGain.gain.value = this.musicVol * 0.35;
    if (this.sfxGain) this.sfxGain.gain.value = this.sfxVol * 0.6;
    if (this.fileMusicGain) this.fileMusicGain.gain.value = this.musicVol * 0.7;
    if (this.fileSfxGain) this.fileSfxGain.gain.value = this.sfxVol * 0.9;
  }

  /** Onglet masqué (ou téléphone verrouillé) : on coupe tout, on reprend au retour. */
  private onVisibility(): void {
    if (!this.ctx) return;
    if (document.hidden) {
      this.fileMusic?.pause();
      void this.ctx.suspend();
    } else {
      void this.ctx.resume();
      void this.fileMusic?.play().catch(() => undefined);
    }
  }

  private preloadSfx(): void {
    for (const def of AUDIO) if (def.kind === 'sfx' && hasFinalAudio(def.file)) this.loadBuffer(def.file);
  }

  private loadBuffer(file: string): Promise<AudioBuffer | null> {
    let p = this.buffers.get(file);
    if (!p) {
      const ctx = this.ctx!;
      p = fetch(file)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((b) => new Promise<AudioBuffer>((res, rej) => void ctx.decodeAudioData(b, res, rej)))
        .catch(() => null);
      this.buffers.set(file, p);
    }
    return p;
  }

  private playFileMusic(file: string): () => void {
    const ctx = this.ctx!;
    const el = new Audio(file);
    el.loop = true;
    const fade = ctx.createGain();
    fade.gain.setValueAtTime(0, ctx.currentTime);
    fade.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.8);
    ctx.createMediaElementSource(el).connect(fade);
    fade.connect(this.fileMusicGain!);
    if (!document.hidden) void el.play().catch(() => undefined);
    this.fileMusic = el;
    return () => {
      const t = ctx.currentTime;
      fade.gain.cancelScheduledValues(t);
      fade.gain.setValueAtTime(fade.gain.value, t);
      fade.gain.linearRampToValueAtTime(0, t + 0.6);
      window.setTimeout(() => {
        el.pause();
        el.removeAttribute('src');
        el.load();
        fade.disconnect();
      }, 700);
    };
  }

  get currentMusic(): string | undefined {
    return this.current?.key ?? this.wanted;
  }

  music(key: string): void {
    if (this.current?.key === key) return;
    this.stopMusic();
    if (!this.ctx) {
      this.wanted = key;
      return;
    }
    const def = AUDIO.find((a) => a.kind === 'music' && a.key === key);
    if (def && hasFinalAudio(def.file)) {
      this.current = { key, stop: this.playFileMusic(def.file) };
      return;
    }
    const theme = THEMES[key];
    if (!theme) return;
    this.current = { key, stop: this.playTheme(theme) };
  }

  stopMusic(): void {
    this.current?.stop();
    this.current = undefined;
    this.fileMusic = undefined;
  }

  private playTheme(t: Theme): () => void {
    const ctx = this.ctx!;
    const out = ctx.createGain();
    out.gain.value = 0;
    out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.2);
    out.connect(this.musicGain!);
    const step = 60 / t.bpm / 2; // croches
    let next = ctx.currentTime + 0.1;
    let i = 0;
    let stopped = false;
    const schedule = () => {
      if (stopped) return;
      while (next < ctx.currentTime + 0.6) {
        const swing = i % 2 ? (t.swing ?? 0) * step : 0;
        const at = next + swing;
        const m = t.melody[i % t.melody.length];
        if (m !== null && m !== undefined) this.note(out, t.wave, midi(t.root + 12 + m), at, step * 0.9, 0.16);
        if (i % 2 === 0) {
          const b = t.bass[(i / 2) % t.bass.length]!;
          this.note(out, 'triangle', midi(t.root - 12 + b), at, step * 1.8, 0.28);
        }
        if (t.pad && i % 16 === 0) {
          for (const iv of [0, 4, 7]) this.note(out, 'sine', midi(t.root + iv + t.bass[0]!), at, step * 16, 0.05, 1.5);
        }
        if (t.drums) {
          if (i % 4 === 0) this.kick(out, at);
          if (i % 4 === 2) this.hat(out, at, 0.12);
          if (i % 8 === 4) this.hat(out, at, 0.25, 0.12);
        }
        next += step;
        i++;
      }
    };
    const timer = window.setInterval(schedule, 120);
    schedule();
    return () => {
      stopped = true;
      window.clearInterval(timer);
      const now = ctx.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setValueAtTime(out.gain.value, now);
      out.gain.linearRampToValueAtTime(0, now + 0.6);
      window.setTimeout(() => out.disconnect(), 800);
    };
  }

  private note(dest: AudioNode, wave: OscillatorType, freq: number, at: number, dur: number, vol: number, attack = 0.01): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = wave;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g);
    g.connect(dest);
    o.start(at);
    o.stop(at + dur + 0.05);
  }

  private kick(dest: AudioNode, at: number): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(140, at);
    o.frequency.exponentialRampToValueAtTime(40, at + 0.15);
    g.gain.setValueAtTime(0.5, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
    o.connect(g);
    g.connect(dest);
    o.start(at);
    o.stop(at + 0.22);
  }

  private hat(dest: AudioNode, at: number, vol: number, dur = 0.04): void {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 6000;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(at);
  }

  sfx(key: string): void {
    if (!this.ctx || !this.sfxGain) return;
    const def = AUDIO.find((a) => a.kind === 'sfx' && a.key === key);
    if (def && hasFinalAudio(def.file)) {
      const ctx = this.ctx;
      const asked = ctx.currentTime;
      void this.loadBuffer(def.file).then((buf) => {
        // Encore en chargement trop longtemps : mieux vaut se taire qu'un son à contretemps.
        if (!buf || ctx.currentTime - asked > 0.4) return;
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.fileSfxGain!);
        src.start();
      });
      return;
    }
    const t = this.ctx.currentTime + 0.01;
    const d = this.sfxGain;
    const seq = (notes: [number, number, number][], wave: OscillatorType = 'sine', vol = 0.3) => {
      for (const [f, start, dur] of notes) this.note(d, wave, f, t + start, dur, vol);
    };
    switch (key) {
      case 'click':
        seq([[1200, 0, 0.04]], 'square', 0.08);
        break;
      case 'pickup':
        seq([[660, 0, 0.1], [990, 0.08, 0.18]], 'triangle', 0.25);
        break;
      case 'badge_refused':
      case 'wrong':
        seq([[220, 0, 0.12], [180, 0.13, 0.22]], 'square', 0.12);
        break;
      case 'badge_ok':
      case 'right':
        seq([[880, 0, 0.08], [1320, 0.09, 0.14]], 'sine', 0.25);
        break;
      case 'door':
        this.noiseBurst(0.18, 600, 0.35);
        seq([[110, 0.05, 0.15]], 'triangle', 0.25);
        break;
      case 'door_heavy':
        this.noiseBurst(0.4, 300, 0.4);
        seq([[70, 0.1, 0.4]], 'triangle', 0.35);
        break;
      case 'door_unlock':
        seq([[300, 0, 0.05], [500, 0.06, 0.05]], 'square', 0.1);
        this.noiseBurst(0.08, 2000, 0.2);
        break;
      case 'door_bar':
        this.noiseBurst(0.25, 900, 0.45);
        seq([[160, 0, 0.12], [90, 0.1, 0.3]], 'square', 0.15);
        break;
      case 'elevator':
        seq([[1046, 0, 0.6], [784, 0.25, 0.8]], 'sine', 0.22);
        break;
      case 'printer':
        for (let i = 0; i < 6; i++) this.noiseBurst(0.06, 1500 + i * 100, 0.18, i * 0.09);
        break;
      case 'stamp':
        this.noiseBurst(0.12, 400, 0.6);
        seq([[90, 0, 0.12]], 'triangle', 0.4);
        break;
      case 'teams':
        seq([[659, 0, 0.12], [784, 0.12, 0.12], [988, 0.24, 0.25]], 'triangle', 0.22);
        break;
      case 'achievement':
        seq([[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.12], [1046, 0.3, 0.4]], 'triangle', 0.22);
        break;
      case 'cabinet_open':
        seq([[400, 0, 0.05], [600, 0.06, 0.08]], 'square', 0.1);
        this.noiseBurst(0.3, 700, 0.25, 0.1);
        break;
      case 'keypad':
        seq([[697, 0, 0.09], [1209, 0, 0.09]], 'sine', 0.15);
        break;
      case 'coffee':
        this.noiseBurst(1.2, 500, 0.15);
        break;
      default:
        seq([[600, 0, 0.08]], 'sine', 0.1);
    }
  }

  private noiseBurst(dur: number, freq: number, vol: number, delay = 0): void {
    const ctx = this.ctx!;
    const at = ctx.currentTime + 0.01 + delay;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain!);
    src.start(at);
  }
}
