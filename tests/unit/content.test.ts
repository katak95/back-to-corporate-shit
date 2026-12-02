import { describe, expect, it } from 'vitest';
import { content } from '../../src/content';
import { puzzleGraph } from '../../src/content/puzzles/graph';
import { collectRefs } from '../../src/engine/conditions';
import { Pathfinder } from '../../src/engine/Pathfinder';
import { ASSETS } from '../../src/art/manifest';
import type { Condition, Effect, Response, Rule } from '../../src/types';
import { playMainPath } from './harness';

const refs = { flags: new Set<string>(), items: new Set<string>() };
const effects: Effect[] = [];
const conds: Condition[] = [];
const lines: { who: string; text: string }[] = [];

function walkRule(r: Rule) {
  if (r.if) conds.push(r.if);
  if (r.effects) effects.push(...r.effects);
  if (r.lines) lines.push(...r.lines);
  const says = r.say === undefined ? [] : Array.isArray(r.say) ? r.say : [r.say];
  says.forEach((t) => lines.push({ who: 'eric', text: t }));
  (r.cycle ?? []).forEach((t) => lines.push({ who: 'eric', text: t }));
}
function walkResp(r: Response | undefined) {
  if (r === undefined) return;
  if (typeof r === 'string') lines.push({ who: 'eric', text: r });
  else r.forEach(walkRule);
}

for (const room of Object.values(content.rooms)) {
  room.onEnter?.forEach(walkRule);
  room.props?.forEach((p) => p.visibleIf && conds.push(p.visibleIf));
  for (const h of room.hotspots) {
    if (h.visibleIf) conds.push(h.visibleIf);
    walkResp(h.look);
    walkResp(h.use);
    walkResp(h.itemFallback);
    Object.values(h.items ?? {}).forEach(walkResp);
    if (h.exit) {
      if (h.exit.if) conds.push(h.exit.if);
      walkResp(h.exit.blocked);
      effects.push(...(h.exit.effects ?? []));
    }
  }
}
for (const d of Object.values(content.dialogues)) {
  for (const n of Object.values(d.nodes)) {
    lines.push(...(n.lines ?? []));
    effects.push(...(n.effects ?? []));
    n.redirect?.forEach((r) => conds.push(r.if));
    n.choices?.forEach((c) => {
      lines.push({ who: 'eric', text: c.text });
      if (c.if) conds.push(c.if);
      effects.push(...(c.effects ?? []));
    });
  }
}
for (const p of Object.values(content.puzzles)) {
  if (p.type === 'keypad') p.entries.forEach((e) => e.rule.forEach(walkRule));
  if ('onSolve' in p && p.onSolve) effects.push(...p.onSolve);
  if (p.type === 'quiz') p.questions.forEach((q) => q.answers.forEach((a) => lines.push({ who: 'x', text: a.feedback })));
  if (p.type === 'codir') p.steps.forEach((s) => lines.push({ who: s.speaker, text: s.success }, ...Object.values(s.reactions).map((t) => ({ who: s.speaker, text: t }))));
}
for (const r of content.recipes) effects.push(...(r.effects ?? []));
for (const it of Object.values(content.items)) walkResp(it.description);
for (const q of content.quests) q.steps.forEach((s) => conds.push(s.doneIf, ...(s.visibleIf ? [s.visibleIf] : [])));
conds.forEach((c) => collectRefs(c, refs));

describe('Intégrité du contenu', () => {
  it('tous les objets référencés existent', () => {
    for (const e of effects) if (e.type === 'give' || e.type === 'take') expect(content.items[e.item], e.item).toBeDefined();
    for (const i of refs.items) expect(content.items[i], i).toBeDefined();
    for (const r of content.recipes) {
      expect(content.items[r.a], r.a).toBeDefined();
      expect(content.items[r.b], r.b).toBeDefined();
      if (r.result) expect(content.items[r.result], r.result).toBeDefined();
    }
    for (const room of Object.values(content.rooms)) for (const h of room.hotspots) for (const k of Object.keys(h.items ?? {})) expect(content.items[k], `${room.id}/${h.id}: ${k}`).toBeDefined();
  });

  it('dialogues, énigmes, succès, fins, pièces référencés existent', () => {
    for (const e of effects) {
      if (e.type === 'dialogue') expect(content.dialogues[e.id], e.id).toBeDefined();
      if (e.type === 'puzzle') expect(content.puzzles[e.id], e.id).toBeDefined();
      if (e.type === 'achievement') expect(content.achievements[e.id], e.id).toBeDefined();
      if (e.type === 'ending') expect(content.endings[e.id], e.id).toBeDefined();
      if (e.type === 'goto') expect(content.rooms[e.room], e.room).toBeDefined();
      if (e.type === 'chapter') expect(content.chapters.find((c) => c.id === e.id), e.id).toBeDefined();
    }
    for (const e of Object.values(content.endings)) expect(content.achievements[e.achievement]).toBeDefined();
  });

  it('chaque nœud de dialogue cible un nœud existant', () => {
    for (const d of Object.values(content.dialogues)) {
      expect(d.nodes[d.start], `${d.id}.start`).toBeDefined();
      expect(content.characters[d.npc], d.npc).toBeDefined();
      for (const [id, n] of Object.entries(d.nodes)) {
        const targets = [n.next, ...(n.choices ?? []).map((c) => c.next), ...(n.redirect ?? []).map((r) => r.to)].filter(Boolean) as string[];
        for (const t of targets) expect(t === 'end' || !!d.nodes[t], `${d.id}.${id} → ${t}`).toBe(true);
        expect(n.next !== undefined || (n.choices?.length ?? 0) > 0 || (n.redirect?.length ?? 0) > 0, `${d.id}.${id} sans issue`).toBe(true);
      }
    }
  });

  it('tous les locuteurs existent', () => {
    for (const l of lines) if (l.who !== 'x') expect(content.characters[l.who], l.who).toBeDefined();
  });

  it('les sorties et points d’apparition sont cohérents', () => {
    for (const room of Object.values(content.rooms)) {
      for (const h of room.hotspots) {
        if (!h.exit) continue;
        const target = content.rooms[h.exit.to];
        expect(target, h.exit.to).toBeDefined();
        if (h.exit.spawn) expect(target!.spawns[h.exit.spawn], `${room.id} → ${h.exit.to}.${h.exit.spawn}`).toBeDefined();
      }
    }
  });

  it('hotspots dans le cadre 1920×1080 et points de marche praticables', () => {
    for (const room of Object.values(content.rooms)) {
      const pf = new Pathfinder(room.walkable, room.obstacles);
      for (const h of room.hotspots) {
        const r = h.rect;
        expect(r.x >= 0 && r.y >= 0 && r.x + r.w <= 1920 && r.y + r.h <= 1080, `${room.id}/${h.id}`).toBe(true);
        if (h.walkTo) expect(pf.isWalkable(h.walkTo), `${room.id}/${h.id} walkTo`).toBe(true);
      }
      for (const [k, s] of Object.entries(room.spawns)) expect(pf.isWalkable(s), `${room.id} spawn ${k}`).toBe(true);
    }
  });

  it('toutes les textures référencées sont déclarées dans le manifeste', () => {
    const keys = new Set(ASSETS.map((a) => a.key));
    for (const room of Object.values(content.rooms)) {
      expect(keys.has(room.background), room.background).toBe(true);
      for (const p of room.props ?? []) expect(keys.has(p.texture), p.texture).toBe(true);
    }
    for (const it of Object.values(content.items)) expect(keys.has(it.icon), it.icon).toBe(true);
    for (const c of Object.values(content.characters)) if (c.portrait) expect(keys.has(c.portrait), c.portrait).toBe(true);
    for (const e of Object.values(content.endings)) expect(keys.has(e.illustration), e.illustration).toBe(true);
  });

  it('au moins 150 interactions / répliques distinctes', () => {
    const distinct = new Set(lines.map((l) => l.text.trim()).filter((t) => t.length > 2));
    expect(distinct.size).toBeGreaterThanOrEqual(150);
  });

  it('au moins 7 fins et 20 succès', () => {
    expect(Object.keys(content.endings).length).toBeGreaterThanOrEqual(7);
    expect(Object.keys(content.achievements).length).toBeGreaterThanOrEqual(20);
  });

  it('chaque objet a nom, description, icône, origine et usage', () => {
    for (const it of Object.values(content.items)) {
      expect(it.name && it.icon && it.origin && it.usage && it.description).toBeTruthy();
    }
  });
});

describe('Graphe des énigmes', () => {
  it('ne contient aucun cycle et toutes les dépendances existent', () => {
    const ids = new Set(puzzleGraph.map((n) => n.id));
    for (const n of puzzleGraph) for (const r of n.requires) expect(ids.has(r), `${n.id} → ${r}`).toBe(true);
    const state = new Map<string, 0 | 1 | 2>();
    const visit = (id: string, path: string[]) => {
      if (state.get(id) === 2) return;
      if (state.get(id) === 1) throw new Error('Cycle : ' + [...path, id].join(' → '));
      state.set(id, 1);
      for (const r of puzzleGraph.find((n) => n.id === id)!.requires) visit(r, [...path, id]);
      state.set(id, 2);
    };
    for (const n of puzzleGraph) visit(n.id, []);
  });

  it('le parcours principal atteint toutes les preuves du graphe', async () => {
    const h = await playMainPath();
    await h.use('gates', 'Ignorer');
    for (const n of puzzleGraph) {
      if (n.proof.flag) expect(h.engine.flag(n.proof.flag), n.id).toBe(true);
      if (n.proof.item) expect(h.engine.state.everHad.includes(n.proof.item), n.id).toBe(true);
    }
  });
});
