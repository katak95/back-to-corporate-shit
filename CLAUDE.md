# CLAUDE.md

Jeu point & click parodique en français (TypeScript strict, Phaser 3, Vite, Vitest, Playwright). Voir `README.md` et `docs/`.

## Commandes

- `npm run typecheck` — doit passer sans erreur.
- `npm test` — tests unitaires (contenu + parcours complet par le moteur).
- `npm run build && npm run test:e2e` — Playwright ordinateur + mobile (long : plusieurs minutes).
- `npm run docs` après toute modification de `src/art/manifest.ts` ou `src/content/puzzles/graph.ts`.

## Règles

- **Contenu ≠ logique.** Textes, pièces, dialogues, objets, énigmes, succès, fins : uniquement dans `src/content/` via le DSL (`src/content/dsl.ts`). Les moteurs (`src/engine/`) n'importent ni DOM ni Phaser.
- Toute action joueur passe par `App.act()` (verrou + sauvegarde automatique). Le Presenter (`App`) doit rester équivalent au harnais `tests/unit/harness.ts`.
- `presenter.gotoRoom` exécute lui-même `roomEnterEffects`. `chapterOnce(id)` affiche le carton de chapitre une seule fois.
- Nouveau visuel : l'ajouter au manifeste (`src/art/manifest.ts`) **et** lui donner un peintre placeholder (`src/art/`). Le test `art.test.ts` l'impose.
- Un objet utilisé sur n'importe quel hotspot doit toujours produire une réponse (test « jamais de silence »).
- Modifier le parcours principal ⇒ mettre à jour `playMainPath` (harnais), `MAIN_PATH` (e2e) et `docs/WALKTHROUGH.md`.
- Ne pas annoncer un test qui passe sans l'avoir exécuté. Pas de fonctionnalité factice, pas de TODO à la place d'une fonctionnalité.
- Pas de logo réel (EDF, Dreev), satire des processus et jamais des personnes. Photos d'Éric : `docs/reference/eric/`, non versionnées.
- Sauvegarde : changer la forme de `GameState`/`Profile` ⇒ incrémenter la version et écrire une migration dans `SaveManager`.
