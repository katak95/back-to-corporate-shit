import { describe, expect, it } from 'vitest';
import { Harness, playMainPath } from './harness';
import { MemoryStore } from '../../src/engine/SaveManager';

async function toGates() {
  const h = await playMainPath();
  expect(h.engine.flag('exitValidated')).toBe(true);
  return h;
}

describe('Parcours complet', () => {
  it('termine le parcours principal (fin « La liberté »)', async () => {
    const h = await toGates();
    await h.use('gates', 'Ignorer');
    expect(h.endingShown).toBe('freedom');
    expect(h.ach.has('ending_freedom')).toBe(true);
    expect(h.ach.has('codir_master')).toBe(true);
    expect(h.ach.has('flawless_codir')).toBe(true);
    expect(h.engine.state.clock).toBeGreaterThan(17 * 60 + 29);
    // Les jauges ont évolué
    expect(h.engine.state.gauges.compliance).toBeGreaterThan(40);
    expect(h.checkpoints).toContain('Fin du CODIR');
  });

  it('fin « Le corporate parfait » (conformité ≥ 40)', async () => {
    const h = await toGates();
    await h.use('gates', '19 h');
    expect(h.endingShown).toBe('perfect_corporate');
  });

  it('fin « La boucle infinie »', async () => {
    const h = await toGates();
    await h.use('gates', 'deux minutes');
    expect(h.endingShown).toBe('infinite_loop');
  });

  it('fin « Le consultant » (étude de Marc)', async () => {
    const h = await toGates();
    expect(h.engine.flag('marcStudy')).toBe(true);
    await h.use('gates', 'étude préalable');
    expect(h.endingShown).toBe('consultant');
  });

  it('fin « Le retour aux sources » (sticker)', async () => {
    const h = await toGates();
    expect(h.has('sticker')).toBe(true);
    await h.use('gates', 'sticker');
    expect(h.endingShown).toBe('back_to_roots');
  });

  it('fin « Le directeur » (offre du CODIR)', async () => {
    const h = new Harness();
    const orig = h.puzzleScripts.codir!;
    h.puzzleScripts.codir = async () => {
      h.choiceQueue = ['J’accepte'];
      await orig();
    };
    // On rejoue le parcours principal mais en acceptant l'offre
    await playMainPath(h).catch(() => undefined);
    expect(h.endingShown).toBe('director');
  });

  it('fin « Le rebelle » (issue de secours)', async () => {
    const h = new Harness();
    await h.use('kit');
    await h.use('postit');
    await h.use('mug');
    await h.use('phone');
    await h.use('door');
    await h.use('emergency');
    expect(h.endingShown).toBeUndefined();
    expect(h.lastText()).toMatch(/plan d'évacuation/);
    await h.look('evac_plan');
    await h.use('emergency', 'Pousser la barre');
    expect(h.endingShown).toBe('rebel');
    expect(h.checkpoints).toContain("Devant l'issue de secours");
  });

  it('le rebelle est refusé si l’esprit entrepreneurial est trop bas', async () => {
    const h = new Harness();
    await h.use('kit');
    await h.use('postit');
    await h.use('mug');
    await h.use('phone');
    await h.use('door');
    await h.look('evac_plan');
    h.engine.state.gauges.entrepreneurship = 30;
    await h.use('emergency', 'Pousser');
    expect(h.endingShown).toBeUndefined();
    expect(h.lastText()).toMatch(/ne me reconnais plus/);
  });

  it('les 7 fins débloquent le succès « toutes les issues »', async () => {
    const store = new MemoryStore();
    const variants = ['Ignorer', '19 h', 'deux minutes', 'étude préalable', 'sticker'];
    for (const v of variants) {
      const h = await playMainPath(new Harness(store));
      await h.use('gates', v);
    }
    const d = new Harness(store);
    const orig = d.puzzleScripts.codir!;
    d.puzzleScripts.codir = async () => {
      d.choiceQueue = ['J’accepte'];
      await orig();
    };
    await playMainPath(d).catch(() => undefined);
    const r = new Harness(store);
    for (const a of ['kit', 'postit', 'mug', 'phone', 'door']) await r.use(a);
    await r.look('evac_plan');
    await r.use('emergency', 'Pousser');
    expect(Object.keys(r.profile.endings).sort()).toEqual(
      ['back_to_roots', 'consultant', 'director', 'freedom', 'infinite_loop', 'perfect_corporate', 'rebel'],
    );
    expect(r.ach.has('all_endings')).toBe(true);
  });
});

describe('Robustesse', () => {
  it('une combinaison incorrecte ne bloque pas et ne modifie pas l’inventaire', async () => {
    const h = new Harness();
    await h.use('kit');
    await h.use('postit');
    const before = [...h.engine.state.inventory];
    await h.combine('badge_off', 'postit');
    expect(h.engine.state.inventory).toEqual(before);
    expect(h.lastText().length).toBeGreaterThan(10);
    expect(h.engine.state.stats.wrongCombos).toBe(1);
    // La partie continue normalement
    await h.use('mug');
    await h.use('phone');
    expect(h.engine.flag('doorBureauOpen')).toBe(true);
  });

  it('chaque objet utilisé sur chaque hotspot produit une réponse (jamais de silence)', async () => {
    const h = new Harness();
    const { content } = await import('../../src/content');
    for (const room of Object.values(content.rooms)) {
      for (const hs of room.hotspots) {
        for (const item of Object.keys(content.items)) {
          const fx = h.inter.useItemOn(item, hs);
          expect(fx.length, `${item} sur ${room.id}/${hs.id}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('les mauvaises réponses aux énigmes ne bloquent jamais', async () => {
    const h = new Harness();
    // Pavé : codes faux
    expect(h.puzzles.keypad('cabinet_code', '9999').matched).toBe(false);
    // Quiz : mauvaise réponse puis bonne
    const q = h.puzzles.quizQuestion('hr_quiz')!;
    const wrong = q.answers.findIndex((a) => !a.correct);
    expect(h.puzzles.quizAnswer('hr_quiz', wrong).correct).toBe(false);
    expect(h.puzzles.quizProgress('hr_quiz')).toBe(0);
    // Organigramme : erreurs expliquées
    const r = h.puzzles.slots('org_chart', { direction: 'DSI — Systèmes d’information', pole: 'Pôle Transformation', boss: 'Bruno' });
    expect(r.ok).toBe(false);
    expect(r.feedback).toHaveLength(3);
    expect(r.feedback.join(' ')).toMatch(/fonctionnel/);
  });

  it('le CODIR : erreurs → objections supplémentaires, puis reprise possible', async () => {
    const h = new Harness();
    for (const i of ['ppt_full', 'chart_enriched', 'orgchart_fixed', 'hr_cert', 'it_ticket', 'badge_temp', 'b42_stamped', 'signature', 'excel_chart']) h.engine.addItem(i);
    let r = h.puzzles.codirPresent('codir', 'b42_stamped');
    expect(r.ok).toBe(false);
    expect(r.extra).toBeDefined();
    // Bloqué tant que l'objection n'est pas traitée
    expect(h.puzzles.codirPresent('codir', 'ppt_full').ok).toBe(false);
    const extra = h.puzzles.codirPendingExtra('codir')!;
    const good = (await import('../../src/content')).content.puzzles.codir;
    if (good?.type !== 'codir') throw new Error();
    const opts = good.extra[extra.index]!.options;
    const bad = opts.findIndex((o) => !o.correct);
    expect(h.puzzles.codirAnswerExtra('codir', bad).ok).toBe(false);
    expect(h.puzzles.codirAnswerExtra('codir', opts.findIndex((o) => o.correct)).ok).toBe(true);
    expect(h.puzzles.codirPresent('codir', 'ppt_full').ok).toBe(true);
    expect(h.puzzles.codirPresent('codir', 'ppt_full').ok).toBe(true);
    r = h.puzzles.codirPresent('codir', 'excel_chart');
    expect(r.text).toMatch(/beaucoup trop compréhensible/);
  });
});
