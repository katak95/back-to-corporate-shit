# Game design

## Pitch

**BACK TO CORPORATE SHIT — ESCAPE FROM EDF**, *Executive Edition*. *« L'entrée est libre. La sortie est soumise à validation. »*

Jeu d'aventure point & click parodique, offert à Éric Mevellec. Ancien startuppeur (Dreev), Éric termine sa première journée dans un grand groupe à 17 h 29. Il veut juste rentrer chez lui. Il découvre que quitter le bâtiment est un processus.

La satire vise **les processus, jamais les personnes** : chaque personnage est sympathique et sincèrement prisonnier du système. Aucun logo réel, aucune personne réelle autre qu'Éric (avec son accord implicite de destinataire du cadeau).

## Cibles

- Durée : 20 à 40 min pour une première partie, 5 à 10 min pour rejouer une autre fin (points de reprise).
- Plateformes : ordinateur (souris et clavier), tablette et mobile (tactile, paysage conseillé, portrait toléré).
- Aucun serveur : tout est statique, la sauvegarde est en localStorage versionné (`SaveManager`, migrations).

## Boucle de jeu

Explorer → regarder / utiliser les hotspots → récupérer des objets → combiner ou utiliser un objet sur un hotspot → dialogues à choix → énigmes (pavé, quiz, organigramme, CODIR) → nouvelles zones. Le **journal** liste les objectifs ; l'**indice** donne la prochaine étape utile du graphe (`QuestEngine.nextHint`).

## Systèmes

- **Horloge** : part de 17 h 29 et avance selon les actions (réunions, formations). Affichée en permanence, elle sert de jauge d'absurdité.
- **Jauges** (onglet « Jauges ») : esprit entrepreneurial, autonomie, pragmatisme, conformité, maîtrise des acronymes, tolérance aux réunions. Elles évoluent selon les choix et conditionnent deux fins (corporate parfait, rebelle).
- **Succès** : 33, persistants entre les parties (profil distinct de la sauvegarde).
- **Fins** : 7 (voir `WALKTHROUGH.md`). L'écran de fin affiche des statistiques, permet de télécharger un **certificat PNG**, de répondre à une **enquête de satisfaction** parodique, de reprendre au dernier point de reprise ou de recommencer (les succès sont conservés).
- **Aucune impasse** : un objet utilisé n'importe où produit toujours une réponse (test « jamais de silence »), les énigmes acceptent les erreurs et les choix décisifs (issue de secours, fin du CODIR) posent un point de reprise accessible depuis l'écran de fin. Le test de bout en bout vérifie qu'une mauvaise combinaison ne bloque pas la partie.

## Chapitres

1. **Une simple formalité** — le bureau, le badge désactivé, le téléphone.
2. **L'enfer de la DSI** — le paradoxe du ticket, la PRA-7, la formation cyber.
3. **Le labyrinthe hiérarchique** — B-42, tampon, organigramme, signature, PowerPoint.
4. **La détox startup** — diagnostic RH et module de reformulation.
5. **Le boss final : le CODIR** — combat d'arguments (pièces justificatives contre objections).
6. **La délivrance** — vigile, portiques, notification de Bruno, fins.

## Personnages

Éric (joueur), Gérard (support IT), Sophie (gouvernance), Bruno (manager transverse), Isabelle (RH), Marc (consultant), Philippe (directeur de la simplification), Nathalie (conduite du changement), Moussa (vigile), les membres du CODIR (Président, DAF, Stratège, Directrice des risques). Fiches dans `src/content/characters/index.ts`.

## Contenu piloté par les données

Tout le contenu est dans `src/content/` (pièces, hotspots, dialogues, objets, énigmes, quêtes, succès, fins, textes d'écran), écrit avec le petit DSL de `src/content/dsl.ts`. Les moteurs (`src/engine/`) ne contiennent aucun texte de jeu. `tests/unit/content.test.ts` valide les références croisées, le graphe des énigmes et les volumes (≥ 150 interactions, ≥ 7 fins, ≥ 20 succès).
