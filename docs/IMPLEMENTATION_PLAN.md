# Plan d'implémentation et état

## Architecture

```
src/
  types/        Types partagés (contenu, état, profil)
  engine/       Logique pure, sans DOM ni Phaser — testée unitairement
    GameEngine        état, effets, jauges, drapeaux, horloge
    Director          exécute les effets (dialogues, énigmes, changements de pièce) via un Presenter
    InteractionEngine regarder / utiliser / objet sur hotspot
    InventoryEngine   examiner / combiner
    DialogueEngine    arbres de dialogue conditionnels
    PuzzleEngine      pavé, quiz, organigramme (slots), CODIR
    QuestEngine       journal et indices
    SaveManager       sauvegarde versionnée + migrations, profil (succès, fins, réglages)
    AchievementManager, Pathfinder (A* sur grille de 20 px)
  content/      Tout le contenu du jeu (DSL) — aucune logique
  art/          Placeholders procéduraux (Canvas 2D), manifeste des assets, registre
  audio/        Musique générative et bruitages synthétisés (WebAudio), fichiers finaux si présents
  scenes/       RoomScene (Phaser) : décor, calques, Éric, marche, profondeur, échelle, debug
  ui/           Interface DOM : HUD, dialogues, énigmes, écrans, certificat, panneau debug
  game/App.ts   Contrôleur : relie moteurs, scène et interface (implémente Presenter)
tools/          Plugin Vite des assets disponibles, génération des docs et des images de marque
tests/unit      Vitest : contenu, parcours complet par le moteur, toutes les fins, robustesse
tests/e2e       Playwright : parcours complet dans le vrai navigateur (ordinateur et mobile)
```

Principe : le **Director** ne connaît que l'interface `Presenter`. Le jeu (`App`) et le harnais de test (`tests/unit/harness.ts`) l'implémentent tous les deux, ce qui permet de rejouer intégralement le jeu sans écran.

## Étapes

| Étape | État |
|---|---|
| Moteurs + contenu des 6 chapitres, 7 fins, 33 succès | fait, tests unitaires |
| Placeholders procéduraux (décors, PNJ, planche d'Éric, portraits, objets, illustrations) | fait |
| Scène Phaser (marche A*, profondeur, échelle, calques, hotspots, debug) | fait |
| Interface (titre, intro, HUD, dialogues, énigmes, journal, fins, certificat, enquête, réglages) | fait |
| Audio | fichiers définitifs (Runway) dans `public/assets/audio/`, synthèse WebAudio en secours |
| Mode debug `?debug=1` | fait |
| Tests e2e ordinateur, mobile paysage et portrait | fait (10 tests, tous passent) |
| Docs, Docker/Nginx, Cloudflare Pages | fait |
| Assets définitifs générés par IA | **à faire** : voir `ASSET_GENERATION.md` |
