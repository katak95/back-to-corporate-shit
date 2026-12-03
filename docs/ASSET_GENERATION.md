# Génération des assets

> Document **généré** par `npm run docs` depuis `src/art/manifest.ts`. Ne pas éditer à la main.

## Principe

Chaque asset existe d'abord sous forme de **placeholder procédural** (dessiné en Canvas 2D par `src/art/`). Pour le remplacer, il suffit de déposer le fichier définitif au chemin indiqué dans `public/` : il est détecté au build (`virtual:available-assets`). Pour les visuels opaques (décors, illustrations), on peut déposer à la place la même image en `.webp` (même chemin, extension changée), bien plus légère et utilisé automatiquement à la place du placeholder. Aucune autre modification n'est nécessaire. La liste des fichiers encore manquants est visible dans le panneau développeur (`?debug=1`, section « Assets manquants ») et dans la galerie (`/gallery.html`, en développement).

Respecter **exactement** les dimensions : les zones cliquables, la profondeur et la zone de marche sont calées sur une scène de 1920×1080.

## Bible artistique (à coller en tête de chaque prompt)

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.
```

**Éric (personnage principal)** — homme d'environ 40 ans, cheveux châtains courts coiffés vers l'avant avec un léger épi, barbe de trois jours, yeux gris-bleu, sourire en coin. Tenue jeu : blazer bleu marine, chemise blanche col ouvert, pantalon gris anthracite, chaussures marron, cordon de badge orange. Flash-back startup : sweat à capuche blanc. Utiliser les photos de référence de `docs/reference/eric/` (non versionnées si privées) pour la ressemblance, en restant dans le style illustré, sans photoréalisme.

## Règles par type

- **background** : Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.
- **illustration** : Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.
- **prop** : Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.
- **npc** : Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).
- **sprite** : Planche de sprites, fond transparent, grille régulière sans marge entre cases.
- **portrait** : Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.
- **item** : Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

## background

### `bg_title`

- Fichier : `public/assets/backgrounds/title.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.

Sujet : Écran titre. Un siège social monumental de verre et d'acier à La Défense, à la tombée de la nuit, ciel dégradé bleu nuit → orange. Tours illuminées en arrière-plan. Esplanade au premier plan. Espace vide au centre-gauche pour le logo du jeu. Éric de dos/trois-quarts, petit, au pied de la tour (vers x=1350, y=900).

Format : 1920×1080 px.
```

### `bg_bureau`

- Fichier : `public/assets/backgrounds/bureau.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.

Sujet : Bureau individuel d'Éric, 3e étage. Mur du fond gris clair, moquette grise. Porte en bois clair à gauche avec lecteur de badge. Affiche « Innover dans le respect des processus ». Horloge murale au-dessus du bureau (17 h 29). Grand bureau au centre avec écran (verrouillé), téléphone fixe, sans les objets ramassables (kit, Post-it, tasse : calques séparés). Baie vitrée à droite sur La Défense au coucher du soleil. Plante artificielle dans le coin droit. Carton de souvenirs de startup au sol à gauche. Raspberry Pi derrière l'écran, borne de recharge miniature sur un caisson.

Format : 1920×1080 px.
```

### `bg_couloir`

- Fichier : `public/assets/backgrounds/couloir.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.

Sujet : Long couloir de bureaux vu de face. Moquette grise, murs blancs, plafond à dalles. De gauche à droite : porte « Bureau », porte « DSI — Support », plan d'évacuation, double porte vitrée « Open space », plante, deux ascenseurs, affiche « Move fast and request approval », fontaine à eau, porte « Ressources Humaines », grande double porte en bois « Salle du Conseil — CODIR », issue de secours verte au bout à droite.

Format : 1920×1080 px.
```

### `bg_dsi`

- Fichier : `public/assets/backgrounds/dsi.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.

Sujet : Local du support informatique. À gauche, baies serveurs derrière une vitre avec LED. Borne libre-service « MyIT ». Au centre, mur d'écrans de supervision listant des tickets (le comptoir est un calque séparé). Pile de vieux matériel. À droite : affiche cybersécurité, armoire de secours rouge à cadenas, étagère de classeurs, poste de formation sur un petit bureau. Lumière froide de néons.

Format : 1920×1080 px.
```

### `bg_openspace`

- Fichier : `public/assets/backgrounds/openspace.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.

Sujet : Open space interminable. À gauche, salle de réunion vitrée « Agilité » avec silhouettes floues et imprimante multifonction devant. Mur avec emplacement d'organigramme (calque séparé), calendrier des réunions, écran mural Grafana. Rangées de bureaux et écrans au centre. À droite, bureau vitré de directeur et machine à café. Lumière de fin de journée par les fenêtres.

Format : 1920×1080 px.
```

### `bg_rh`

- Fichier : `public/assets/backgrounds/rh.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.

Sujet : Bureau des Ressources Humaines, ambiance feutrée et bienveillante. Bibliothèque de guides managériaux à gauche. Affiches de valeurs (« Bienveillance. Exigence. Alignement. », « Oser… dans le cadre »). Paperboard « courbe du deuil du changement ». Poste de formation à droite. Présentoir à formulaires. Le bureau d'Isabelle est un calque séparé.

Format : 1920×1080 px.
```

### `bg_codir`

- Fichier : `public/assets/backgrounds/codir.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.

Sujet : Grande salle du conseil. Boiseries sombres, moquette bleu nuit. Écran de projection géant au centre du mur du fond. Portraits d'anciens présidents à gauche. Horloge. Baie vitrée sur La Défense de nuit à droite. La grande table est un calque séparé.

Format : 1920×1080 px.
```

### `bg_hall`

- Fichier : `public/assets/backgrounds/hall.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Décor plein cadre 1920×1080, sans personnage. Laisser le sol dégagé dans la bande inférieure (zone de marche). Les objets interactifs listés comme « calques séparés » ne doivent PAS apparaître.

Sujet : Hall d'accueil monumental, double hauteur, marbre et verre. Ascenseurs à gauche. Sculpture abstraite « L'Alignement ». Au fond, grandes portes vitrées sur l'esplanade de La Défense au coucher du soleil. Écran d'accueil. Borne de recharge exposée à droite. Les portiques et le comptoir du vigile sont des calques séparés.

Format : 1920×1080 px.
```

## illustration

### `intro_1`

- Fichier : `public/assets/illustrations/intro_1.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Éric (sweat à capuche blanc) au milieu d'une startup lumineuse, entouré de collaborateurs enthousiastes, post-its colorés, bornes de recharge, ambiance chaleureuse.

Format : 1920×1080 px.
```

### `intro_2`

- Fichier : `public/assets/illustrations/intro_2.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Développeurs qui livrent une fonctionnalité, écran « Déployé ! », décision prise autour d'une machine à café, mains levées, café fumant.

Format : 1920×1080 px.
```

### `intro_3`

- Fichier : `public/assets/illustrations/intro_3.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Éric en blazer marine, petit, face à un siège social monumental de verre, contre-plongée, ciel de fin d'après-midi.

Format : 1920×1080 px.
```

### `intro_4`

- Fichier : `public/assets/illustrations/intro_4.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Gros plan d'une horloge murale de bureau indiquant 17 h 29, lumière dorée de fin de journée.

Format : 1920×1080 px.
```

### `end_freedom`

- Fichier : `public/assets/illustrations/end_freedom.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Éric de dos franchissant les portes vitrées vers l'esplanade de La Défense au coucher du soleil, bras légèrement ouverts, téléphone rangé.

Format : 1920×1080 px.
```

### `end_corporate`

- Fichier : `public/assets/illustrations/end_corporate.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Éric souriant dans une salle de réunion, 19 h à l'horloge, collègues ravis, tableau couvert d'acronymes, tasses « J'aime les réunions ».

Format : 1920×1080 px.
```

### `end_rebel`

- Fichier : `public/assets/illustrations/end_rebel.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Cage d'escalier de secours verte, Éric dévalant les marches, porte « Issue de secours B » ouverte, lumière de la ville en bas.

Format : 1920×1080 px.
```

### `end_consultant`

- Fichier : `public/assets/illustrations/end_consultant.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Éric en costume de consultant devant un slide « Exit Strategy Partners », 80 slides imprimés, facture géante.

Format : 1920×1080 px.
```

### `end_director`

- Fichier : `public/assets/illustrations/end_director.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Éric derrière un grand bureau avec plaque « Directeur de la Sortie du Bâtiment », organigramme géant, logo de porte stylisée.

Format : 1920×1080 px.
```

### `end_roots`

- Fichier : `public/assets/illustrations/end_roots.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Éric en sweat blanc dans un petit local de startup, bornes de recharge, sticker sur son badge, équipe enthousiaste, aube.

Format : 1920×1080 px.
```

### `end_loop`

- Fichier : `public/assets/illustrations/end_loop.png`
- Dimensions : 1920×1080 px

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Illustration plein cadre 1920×1080 (intro ou fin). Composition cinématographique, place libre en bas pour le texte.

Sujet : Éric à son bureau, piles de demandes de sortie, un nouvel arrivant à la porte tenant un badge, Post-it sur l'écran.

Format : 1920×1080 px.
```

## prop

### `prop_kit`

- Fichier : `public/assets/ui/prop_kit.png`
- Dimensions : 120×70 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Pochette kit d'accueil blanche et orange avec badge et cordon, posée à plat (vue légèrement plongeante).

Format : 120×70 px, PNG avec transparence.
```

### `prop_postit`

- Fichier : `public/assets/ui/prop_postit.png`
- Dimensions : 56×60 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Post-it jaune avec écriture manuscrite.

Format : 56×60 px, PNG avec transparence.
```

### `prop_mug`

- Fichier : `public/assets/ui/prop_mug.png`
- Dimensions : 70×80 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Tasse blanche « J'aime les réunions ».

Format : 70×80 px, PNG avec transparence.
```

### `prop_courgette`

- Fichier : `public/assets/ui/prop_courgette.png`
- Dimensions : 52×48 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Courgette ronde de Nice, vert clair moucheté, qui dépasse du carton de souvenirs.

Format : 52×48 px, PNG avec transparence.
```

### `prop_coffee_ring`

- Fichier : `public/assets/ui/prop_coffee_ring.png`
- Dimensions : 70×30 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Rond de café sur un bureau avec le nombre « 17 » griffonné.

Format : 70×30 px, PNG avec transparence.
```

### `prop_dsi_counter`

- Fichier : `public/assets/ui/prop_dsi_counter.png`
- Dimensions : 720×260 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Comptoir du support IT, face avant, logo « DSI — Support de proximité », sonnette, stylo attaché à une chaînette.

Format : 720×260 px, PNG avec transparence.
```

### `prop_orgchart_wall`

- Fichier : `public/assets/ui/prop_orgchart_wall.png`
- Dimensions : 280×260 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Organigramme imprimé A2 punaisé au mur, daté « 2021 », boîtes et lignes.

Format : 280×260 px, PNG avec transparence.
```

### `prop_rh_desk`

- Fichier : `public/assets/ui/prop_rh_desk.png`
- Dimensions : 560×200 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Bureau RH en bois clair, plante, mug, pile de formulaires, face avant.

Format : 560×200 px, PNG avec transparence.
```

### `prop_codir_table`

- Fichier : `public/assets/ui/prop_codir_table.png`
- Dimensions : 1500×260 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Grande table de conseil en bois sombre vue de face, sous-mains, pichets d’eau, micros.

Format : 1500×260 px, PNG avec transparence.
```

### `prop_remote`

- Fichier : `public/assets/ui/prop_remote.png`
- Dimensions : 90×40 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Télécommande de présentation noire avec pointeur laser.

Format : 90×40 px, PNG avec transparence.
```

### `prop_hall_desk`

- Fichier : `public/assets/ui/prop_hall_desk.png`
- Dimensions : 380×220 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Comptoir d'accueil/sécurité en marbre, écrans de vidéosurveillance.

Format : 380×220 px, PNG avec transparence.
```

### `prop_gates`

- Fichier : `public/assets/ui/prop_gates.png`
- Dimensions : 700×300 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Rangée de portiques de sécurité vitrés avec lecteurs de badge (LED rouges).

Format : 700×300 px, PNG avec transparence.
```

### `prop_gates_open`

- Fichier : `public/assets/ui/prop_gates_open.png`
- Dimensions : 700×300 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Objet isolé sur fond transparent (PNG alpha), même perspective et même éclairage que le décor qui le reçoit.

Sujet : Mêmes portiques, battants vitrés ouverts, LED vertes.

Format : 700×300 px, PNG avec transparence.
```

## sprite

### `eric_sheet`

- Fichier : `public/assets/characters/eric_sheet.png`
- Dimensions : 2100×1920 px, fond transparent
- Planche : cases de 300×640, 7 colonnes × 3 lignes. Ligne 1 : face. Ligne 2 : dos. Ligne 3 : profil tourné vers la droite. Colonne 1 : immobile. Colonnes 2 à 7 : cycle de marche.

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Planche de sprites, fond transparent, grille régulière sans marge entre cases.

Sujet : Planche de sprites d'Éric (homme ~40 ans, cheveux châtains courts en bataille, barbe de trois jours, yeux bleu-gris, blazer marine, chemise blanche col ouvert, pantalon gris anthracite, chaussures marron, cordon de badge orange). Pieds alignés en bas de chaque case.

Format : 2100×1920 px, PNG avec transparence.
```

## portrait

### `portrait_eric`

- Fichier : `public/assets/portraits/portrait_eric.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait buste d'Éric, expression neutre et légèrement amusée, sourire en coin.

Format : 512×512 px, PNG avec transparence.
```

### `portrait_eric_surprised`

- Fichier : `public/assets/portraits/portrait_eric_surprised.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait d'Éric surpris : sourcils levés, yeux ouverts, bouche entrouverte.

Format : 512×512 px, PNG avec transparence.
```

### `portrait_eric_weary`

- Fichier : `public/assets/portraits/portrait_eric_weary.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait d'Éric las : paupières mi-closes, soupir, épaules tombantes.

Format : 512×512 px, PNG avec transparence.
```

### `portrait_eric_satisfied`

- Fichier : `public/assets/portraits/portrait_eric_satisfied.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait d'Éric satisfait : large sourire, regard confiant.

Format : 512×512 px, PNG avec transparence.
```

### `portrait_eric_confused`

- Fichier : `public/assets/portraits/portrait_eric_confused.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait d'Éric perplexe : un sourcil levé, bouche de travers, main au menton.

Format : 512×512 px, PNG avec transparence.
```

### `portrait_gerard`

- Fichier : `public/assets/portraits/portrait_gerard.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait de Gérard (support IT).

Format : 512×512 px, PNG avec transparence.
```

### `portrait_sophie`

- Fichier : `public/assets/portraits/portrait_sophie.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait de Sophie (gouvernance).

Format : 512×512 px, PNG avec transparence.
```

### `portrait_bruno`

- Fichier : `public/assets/portraits/portrait_bruno.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait de Bruno (manager transverse).

Format : 512×512 px, PNG avec transparence.
```

### `portrait_marc`

- Fichier : `public/assets/portraits/portrait_marc.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait de Marc (consultant).

Format : 512×512 px, PNG avec transparence.
```

### `portrait_philippe`

- Fichier : `public/assets/portraits/portrait_philippe.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait de Philippe (Directeur de la Simplification).

Format : 512×512 px, PNG avec transparence.
```

### `portrait_isabelle`

- Fichier : `public/assets/portraits/portrait_isabelle.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait d’Isabelle (RH).

Format : 512×512 px, PNG avec transparence.
```

### `portrait_nathalie`

- Fichier : `public/assets/portraits/portrait_nathalie.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait de Nathalie (conduite du changement).

Format : 512×512 px, PNG avec transparence.
```

### `portrait_vigile`

- Fichier : `public/assets/portraits/portrait_vigile.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait de Moussa (vigile).

Format : 512×512 px, PNG avec transparence.
```

### `portrait_participants`

- Fichier : `public/assets/portraits/portrait_participants.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Groupe de trois participants de réunion fatigués, devant un écran.

Format : 512×512 px, PNG avec transparence.
```

### `portrait_codir_president`

- Fichier : `public/assets/portraits/portrait_codir_president.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait du Président du CODIR.

Format : 512×512 px, PNG avec transparence.
```

### `portrait_codir_daf`

- Fichier : `public/assets/portraits/portrait_codir_daf.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait de la Directrice financière.

Format : 512×512 px, PNG avec transparence.
```

### `portrait_codir_strategy`

- Fichier : `public/assets/portraits/portrait_codir_strategy.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait du Directeur de la stratégie.

Format : 512×512 px, PNG avec transparence.
```

### `portrait_codir_risk`

- Fichier : `public/assets/portraits/portrait_codir_risk.png`
- Dimensions : 512×512 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Buste en gros plan pour la boîte de dialogue, fond transparent, regard vers la gauche du cadre, épaules coupées en bas.

Sujet : Portrait de la Directrice des risques.

Format : 512×512 px, PNG avec transparence.
```

## npc

### `npc_gerard`

- Fichier : `public/assets/characters/npc_gerard.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Gérard, support IT, 55 ans, rondouillard, polo bleu « DSI », lunettes sur le front, sourire sincère. Debout, de face.

Format : 300×640 px, PNG avec transparence.
```

### `npc_sophie`

- Fichier : `public/assets/characters/npc_sophie.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Sophie, gouvernance, 45 ans, chignon strict, tailleur prune, classeurs sous le bras, badge à double cordon. Debout.

Format : 300×640 px, PNG avec transparence.
```

### `npc_bruno`

- Fichier : `public/assets/characters/npc_bruno.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Bruno, manager transverse, 40 ans, chemise bleu ciel sans cravate, deux téléphones, air serein. Debout.

Format : 300×640 px, PNG avec transparence.
```

### `npc_marc`

- Fichier : `public/assets/characters/npc_marc.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Marc, consultant, 35 ans, costume gris impeccable, cheveux gominés, sacoche, sourire commercial. Debout.

Format : 300×640 px, PNG avec transparence.
```

### `npc_philippe`

- Fichier : `public/assets/characters/npc_philippe.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Philippe, Directeur de la Simplification, 58 ans, cheveux gris, costume bleu nuit, cravate, mains jointes. Debout.

Format : 300×640 px, PNG avec transparence.
```

### `npc_isabelle`

- Fichier : `public/assets/characters/npc_isabelle.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Isabelle, RH, 50 ans, carré blond, gilet rose poudré, carnet de formations. Debout.

Format : 300×640 px, PNG avec transparence.
```

### `npc_nathalie`

- Fichier : `public/assets/characters/npc_nathalie.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Nathalie, consultante en conduite du changement, 38 ans, cheveux bouclés roux, veste verte, feutres en main. Debout.

Format : 300×640 px, PNG avec transparence.
```

### `npc_vigile`

- Fichier : `public/assets/characters/npc_vigile.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Moussa, agent de sécurité, 45 ans, carrure solide, costume noir et oreillette, regard bienveillant. Debout.

Format : 300×640 px, PNG avec transparence.
```

### `npc_codir_president`

- Fichier : `public/assets/characters/npc_codir_president.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Président du CODIR, 62 ans, cheveux blancs, costume anthracite, assis-debout derrière la table (buste visible).

Format : 300×640 px, PNG avec transparence.
```

### `npc_codir_daf`

- Fichier : `public/assets/characters/npc_codir_daf.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Directrice financière, 52 ans, lunettes rectangulaires, tailleur gris, calculatrice. Buste.

Format : 300×640 px, PNG avec transparence.
```

### `npc_codir_strategy`

- Fichier : `public/assets/characters/npc_codir_strategy.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Directeur de la stratégie, 48 ans, crâne rasé, col roulé noir sous veste, regard vers l’horizon. Buste.

Format : 300×640 px, PNG avec transparence.
```

### `npc_codir_risk`

- Fichier : `public/assets/characters/npc_codir_risk.png`
- Dimensions : 300×640 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Personnage en pied, de face, fond transparent, pieds en bas du cadre (environ 12 px de marge), proportions légèrement caricaturales (tête ~1/6).

Sujet : Directrice des risques, 55 ans, cheveux courts poivre et sel, foulard, dossier « RISQUES ». Buste.

Format : 300×640 px, PNG avec transparence.
```

## item

### `item_badge_off`

- Fichier : `public/assets/items/item_badge_off.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Badge d’entreprise blanc avec photo, cordon orange, LED rouge.

Format : 160×160 px, PNG avec transparence.
```

### `item_livret`

- Fichier : `public/assets/items/item_livret.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Livret d'accueil « Bienvenue ! ».

Format : 160×160 px, PNG avec transparence.
```

### `item_postit`

- Fichier : `public/assets/items/item_postit.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Post-it jaune griffonné.

Format : 160×160 px, PNG avec transparence.
```

### `item_mug`

- Fichier : `public/assets/items/item_mug.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Tasse « J'aime les réunions ».

Format : 160×160 px, PNG avec transparence.
```

### `item_pencil`

- Fichier : `public/assets/items/item_pencil.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Crayon à papier HB jaune et noir.

Format : 160×160 px, PNG avec transparence.
```

### `item_sticker`

- Fichier : `public/assets/items/item_sticker.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Sticker rond « Dreev smart charging » un peu corné.

Format : 160×160 px, PNG avec transparence.
```

### `item_form_blank`

- Fichier : `public/assets/items/item_form_blank.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Formulaire papier vierge « B-42-bis ».

Format : 160×160 px, PNG avec transparence.
```

### `item_ticket_paper`

- Fichier : `public/assets/items/item_ticket_paper.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Formulaire papier rempli au crayon.

Format : 160×160 px, PNG avec transparence.
```

### `item_it_ticket`

- Fichier : `public/assets/items/item_it_ticket.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Ticket imprimé « INC0042017 ».

Format : 160×160 px, PNG avec transparence.
```

### `item_badge_temp`

- Fichier : `public/assets/items/item_badge_temp.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Badge temporaire jaune « VISITEUR PERMANENT ».

Format : 160×160 px, PNG avec transparence.
```

### `item_b42`

- Fichier : `public/assets/items/item_b42.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Formulaire officiel « B-42 — Demande de sortie ».

Format : 160×160 px, PNG avec transparence.
```

### `item_b42_filled`

- Fichier : `public/assets/items/item_b42_filled.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Formulaire B-42 rempli au crayon, champs griffonnés, sans tampon.

Format : 160×160 px, PNG avec transparence.
```

### `item_b42_stamped`

- Fichier : `public/assets/items/item_b42_stamped.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Formulaire B-42 avec grand tampon rouge « VALIDÉ ».

Format : 160×160 px, PNG avec transparence.
```

### `item_stamp`

- Fichier : `public/assets/items/item_stamp.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Tampon encreur en bois.

Format : 160×160 px, PNG avec transparence.
```

### `item_orgchart_old`

- Fichier : `public/assets/items/item_orgchart_old.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Organigramme imprimé, plié, daté 2021.

Format : 160×160 px, PNG avec transparence.
```

### `item_orgchart_fixed`

- Fichier : `public/assets/items/item_orgchart_fixed.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Organigramme corrigé au crayon, flèches et ratures.

Format : 160×160 px, PNG avec transparence.
```

### `item_reorg_note`

- Fichier : `public/assets/items/item_reorg_note.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Note « NE PAS DIFFUSER » agrafée.

Format : 160×160 px, PNG avec transparence.
```

### `item_excel_chart`

- Fichier : `public/assets/items/item_excel_chart.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Graphique en courbe simple et lisible.

Format : 160×160 px, PNG avec transparence.
```

### `item_chart_enriched`

- Fichier : `public/assets/items/item_chart_enriched.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Graphique surchargé : axes multiples, flèches, annotations.

Format : 160×160 px, PNG avec transparence.
```

### `item_ppt`

- Fichier : `public/assets/items/item_ppt.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Présentation reliée « Template — 47 slides ».

Format : 160×160 px, PNG avec transparence.
```

### `item_ppt_full`

- Fichier : `public/assets/items/item_ppt_full.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Présentation reliée épaisse avec graphique en couverture.

Format : 160×160 px, PNG avec transparence.
```

### `item_hr_cert`

- Fichier : `public/assets/items/item_hr_cert.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Certificat encadré avec sceau doré.

Format : 160×160 px, PNG avec transparence.
```

### `item_signature`

- Fichier : `public/assets/items/item_signature.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Feuillet volant avec signature illisible.

Format : 160×160 px, PNG avec transparence.
```

### `item_remote`

- Fichier : `public/assets/items/item_remote.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Télécommande de présentation.

Format : 160×160 px, PNG avec transparence.
```

### `item_exit_auth`

- Fichier : `public/assets/items/item_exit_auth.png`
- Dimensions : 160×160 px, fond transparent

Prompt :

```text
Illustration numérique 2D façon jeu d'aventure point & click moderne, inspiration bande dessinée franco-belge contemporaine et films d'animation, contours nets légèrement épais (bleu nuit, jamais noir pur), aplats de couleur avec ombrage doux en deux tons, perspective de face légèrement plongeante, lumière chaude de fin de journée (17 h 30) qui entre par les fenêtres, palette dominante bleu nuit corporate (#0f1b33, #22345c), gris clairs, blanc cassé, accents orange signal (#ff6a13) et ocre chaud. Ambiance satirique mais bienveillante, jamais glauque. Pas de texte lisible sauf indication, pas de logo réel (aucun logo EDF ni Dreev), pas de filigrane.

Icône d'inventaire 160×160, objet seul centré, légère ombre portée, fond transparent, lisible à 64 px.

Sujet : Autorisation de sortie officielle, tampons multiples, ruban.

Format : 160×160 px, PNG avec transparence.
```

## Audio

Fichiers MP3 (ou OGG renommé) déposés dans `public/assets/audio/`. En leur absence, la musique et les bruitages sont synthétisés en WebAudio (`src/audio/AudioManager.ts`). Musiques : pistes instrumentales de 100 à 160 s jouées en boucle (fondu d’entrée et de sortie), mixées à -16 LUFS, MP3 112 kb/s. Bruitages : 0,3 à 3 s, mono, crête à -3,5 dBFS, sans silence initial.

| Clé | Type | Fichier | Description |
|---|---|---|---|
| `title` | music | `public/assets/audio/music_title.mp3` | Thème principal : jazz corporate entraînant et ironique. |
| `elevator` | music | `public/assets/audio/music_elevator.mp3` | Musique d'ascenseur, bossa-nova douce. |
| `dsi` | music | `public/assets/audio/music_dsi.mp3` | Ambiance électronique lente, bourdonnement de serveurs. |
| `openspace` | music | `public/assets/audio/music_openspace.mp3` | Jazz corporate léger, pizzicati. |
| `rh` | music | `public/assets/audio/music_rh.mp3` | Musique bienveillante et légèrement inquiétante. |
| `codir` | music | `public/assets/audio/music_codir.mp3` | Musique épique de boss final, cordes et percussions. |
| `hall` | music | `public/assets/audio/music_hall.mp3` | Nappe calme et majestueuse. |
| `triumph` | music | `public/assets/audio/music_triumph.mp3` | Musique de victoire épique. |
| `rebel` | music | `public/assets/audio/music_rebel.mp3` | Rock énergique. |
| `roots` | music | `public/assets/audio/music_roots.mp3` | Pop optimiste de startup. |
| `click` | sfx | `public/assets/audio/sfx_click.mp3` | Clic d’interface. |
| `pickup` | sfx | `public/assets/audio/sfx_pickup.mp3` | Ramassage d’objet. |
| `badge_refused` | sfx | `public/assets/audio/sfx_badge_refused.mp3` | Bip de badge refusé. |
| `badge_ok` | sfx | `public/assets/audio/sfx_badge_ok.mp3` | Bip de badge accepté. |
| `door` | sfx | `public/assets/audio/sfx_door.mp3` | Porte de bureau. |
| `door_heavy` | sfx | `public/assets/audio/sfx_door_heavy.mp3` | Lourde porte en bois. |
| `door_unlock` | sfx | `public/assets/audio/sfx_door_unlock.mp3` | Gâche électrique qui se déverrouille. |
| `door_bar` | sfx | `public/assets/audio/sfx_door_bar.mp3` | Barre anti-panique. |
| `elevator` | sfx | `public/assets/audio/sfx_elevator.mp3` | Ding d’ascenseur. |
| `printer` | sfx | `public/assets/audio/sfx_printer.mp3` | Imprimante. |
| `stamp` | sfx | `public/assets/audio/sfx_stamp.mp3` | Coup de tampon. |
| `teams` | sfx | `public/assets/audio/sfx_teams.mp3` | Notification de visioconférence (originale). |
| `achievement` | sfx | `public/assets/audio/sfx_achievement.mp3` | Succès débloqué. |
| `cabinet_open` | sfx | `public/assets/audio/sfx_cabinet_open.mp3` | Cadenas qui s’ouvre. |
| `keypad` | sfx | `public/assets/audio/sfx_keypad.mp3` | Touche de téléphone. |
| `wrong` | sfx | `public/assets/audio/sfx_wrong.mp3` | Erreur douce. |
| `right` | sfx | `public/assets/audio/sfx_right.mp3` | Bonne réponse. |
| `coffee` | sfx | `public/assets/audio/sfx_coffee.mp3` | Machine à café. |
