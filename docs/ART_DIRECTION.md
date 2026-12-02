# Direction artistique

## Intention

Un vrai jeu d'aventure, pas un tableau de bord SaaS. Bande dessinée franco-belge moderne, contours nets, aplats et ombrages doux, lumière chaude de fin de journée qui s'oppose au bleu nuit corporate. Satire tendre.

## Palette

| Rôle | Couleur |
|---|---|
| Bleu nuit (fond, interface) | `#0f1b33`, `#1b2a4a`, `#22345c` |
| Orange signal (accent, actions) | `#ff6a13`, `#ff9a52` |
| Lumière chaude | `#ffc27a` |
| Papier administratif | `#fbf6ea` |
| Validation / refus | `#34c759` / `#ff4d4d` (avec parcimonie) |

## Interface

- Le HUD reste en bordure (horloge façon afficheur, chapitre, boutons à liseré orange) pour laisser la scène respirer.
- Les **formulaires** (quitter, organigramme, enquête, jauges) sont des **feuilles de papier** légèrement inclinées : la bureaucratie est un objet physique.
- Dialogues en bandeau bas avec portraits ; la narration intérieure prend une teinte chaude.
- Aucune émoji comme élément graphique principal. Les glyphes du HUD sont typographiques.
- Accessibilité : contrastes AA sur le texte, focus visible, navigation clavier (1–9 pour les choix, Espace/Entrée pour avancer), option « mouvements réduits » (respecte `prefers-reduced-motion` en mode auto), vitesse du texte réglable.

## Scène

- Résolution logique 1920×1080, mise à l'échelle FIT (16:9, bandes si besoin).
- Perspective : sol dans le tiers inférieur ; l'échelle d'Éric dépend de sa position verticale ; tri en profondeur par la position des pieds ; les meubles devant lesquels il passe sont des calques séparés avec une profondeur.

## Placeholders et assets définitifs

Tous les visuels actuels sont des **placeholders procéduraux** dessinés en Canvas 2D (`src/art/`), assez soignés pour jouer, mais explicitement destinés à être remplacés. Les prompts de génération et les dimensions exactes sont dans `ASSET_GENERATION.md` (généré). Déposer un fichier au bon chemin de `public/assets/` suffit à remplacer son placeholder.
