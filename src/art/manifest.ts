/**
 * Manifeste des assets. SOURCE DE VÉRITÉ pour :
 *  - le chargement (asset définitif si le fichier existe dans public/, sinon placeholder procédural),
 *  - docs/ASSET_GENERATION.md (généré par `npm run docs:assets`),
 *  - le mode développeur (liste des assets manquants).
 *
 * Pour remplacer un placeholder : déposer le fichier au chemin `file`. C'est tout.
 */

export type AssetKind = 'background' | 'illustration' | 'prop' | 'npc' | 'sprite' | 'portrait' | 'item' | 'music' | 'sfx';

export interface AssetDef {
  key: string;
  kind: AssetKind;
  /** Chemin relatif à public/ du fichier définitif attendu. */
  file: string;
  width: number;
  height: number;
  transparent: boolean;
  /** Description de composition (sert de prompt spécifique). */
  brief: string;
  /** Pour les planches de sprites. */
  frames?: { frameWidth: number; frameHeight: number; layout: string };
}

const bg = (key: string, file: string, brief: string): AssetDef => ({
  key,
  kind: 'background',
  file: `assets/backgrounds/${file}.png`,
  width: 1920,
  height: 1080,
  transparent: false,
  brief,
});
const ill = (key: string, file: string, brief: string): AssetDef => ({
  key,
  kind: 'illustration',
  file: `assets/illustrations/${file}.png`,
  width: 1920,
  height: 1080,
  transparent: false,
  brief,
});
const prop = (key: string, w: number, h: number, brief: string): AssetDef => ({
  key,
  kind: 'prop',
  file: `assets/ui/${key}.png`,
  width: w,
  height: h,
  transparent: true,
  brief,
});
const npc = (key: string, brief: string): AssetDef => ({
  key,
  kind: 'npc',
  file: `assets/characters/${key}.png`,
  width: 300,
  height: 640,
  transparent: true,
  brief,
});
const portrait = (key: string, brief: string): AssetDef => ({
  key,
  kind: 'portrait',
  file: `assets/portraits/${key}.png`,
  width: 512,
  height: 512,
  transparent: true,
  brief,
});
const item = (key: string, brief: string): AssetDef => ({
  key,
  kind: 'item',
  file: `assets/items/${key}.png`,
  width: 160,
  height: 160,
  transparent: true,
  brief,
});

export const ASSETS: AssetDef[] = [
  // ------------------------------------------------------------ Décors
  bg('bg_title', 'title', "Écran titre. Un siège social monumental de verre et d'acier à La Défense, à la tombée de la nuit, ciel dégradé bleu nuit → orange. Tours illuminées en arrière-plan. Esplanade au premier plan. Espace vide au centre-gauche pour le logo du jeu. Éric de dos/trois-quarts, petit, au pied de la tour (vers x=1350, y=900)."),
  bg('bg_bureau', 'bureau', "Bureau individuel d'Éric, 3e étage. Mur du fond gris clair, moquette grise. Porte en bois clair à gauche avec lecteur de badge. Affiche « Innover dans le respect des processus ». Horloge murale au-dessus du bureau (17 h 29). Grand bureau au centre avec écran (verrouillé), téléphone fixe, sans les objets ramassables (kit, Post-it, tasse : calques séparés). Baie vitrée à droite sur La Défense au coucher du soleil. Plante artificielle dans le coin droit. Carton de souvenirs de startup au sol à gauche. Raspberry Pi derrière l'écran, borne de recharge miniature sur un caisson."),
  bg('bg_couloir', 'couloir', "Long couloir de bureaux vu de face. Moquette grise, murs blancs, plafond à dalles. De gauche à droite : porte « Bureau », porte « DSI — Support », plan d'évacuation, double porte vitrée « Open space », plante, deux ascenseurs, affiche « Move fast and request approval », fontaine à eau, porte « Ressources Humaines », grande double porte en bois « Salle du Conseil — CODIR », issue de secours verte au bout à droite."),
  bg('bg_dsi', 'dsi', "Local du support informatique. À gauche, baies serveurs derrière une vitre avec LED. Borne libre-service « MyIT ». Au centre, mur d'écrans de supervision listant des tickets (le comptoir est un calque séparé). Pile de vieux matériel. À droite : affiche cybersécurité, armoire de secours rouge à cadenas, étagère de classeurs, poste de formation sur un petit bureau. Lumière froide de néons."),
  bg('bg_openspace', 'openspace', "Open space interminable. À gauche, salle de réunion vitrée « Agilité » avec silhouettes floues et imprimante multifonction devant. Mur avec emplacement d'organigramme (calque séparé), calendrier des réunions, écran mural Grafana. Rangées de bureaux et écrans au centre. À droite, bureau vitré de directeur et machine à café. Lumière de fin de journée par les fenêtres."),
  bg('bg_rh', 'rh', "Bureau des Ressources Humaines, ambiance feutrée et bienveillante. Bibliothèque de guides managériaux à gauche. Affiches de valeurs (« Bienveillance. Exigence. Alignement. », « Oser… dans le cadre »). Paperboard « courbe du deuil du changement ». Poste de formation à droite. Présentoir à formulaires. Le bureau d'Isabelle est un calque séparé."),
  bg('bg_codir', 'codir', "Grande salle du conseil. Boiseries sombres, moquette bleu nuit. Écran de projection géant au centre du mur du fond. Portraits d'anciens présidents à gauche. Horloge. Baie vitrée sur La Défense de nuit à droite. La grande table est un calque séparé."),
  bg('bg_hall', 'hall', "Hall d'accueil monumental, double hauteur, marbre et verre. Ascenseurs à gauche. Sculpture abstraite « L'Alignement ». Au fond, grandes portes vitrées sur l'esplanade de La Défense au coucher du soleil. Écran d'accueil. Borne de recharge exposée à droite. Les portiques et le comptoir du vigile sont des calques séparés."),
  // ------------------------------------------------------------ Illustrations
  ill('intro_1', 'intro_1', "Éric (sweat à capuche blanc) au milieu d'une startup lumineuse, entouré de collaborateurs enthousiastes, post-its colorés, bornes de recharge, ambiance chaleureuse."),
  ill('intro_2', 'intro_2', "Développeurs qui livrent une fonctionnalité, écran « Déployé ! », décision prise autour d'une machine à café, mains levées, café fumant."),
  ill('intro_3', 'intro_3', "Éric en blazer marine, petit, face à un siège social monumental de verre, contre-plongée, ciel de fin d'après-midi."),
  ill('intro_4', 'intro_4', "Gros plan d'une horloge murale de bureau indiquant 17 h 29, lumière dorée de fin de journée."),
  ill('end_freedom', 'end_freedom', "Éric de dos franchissant les portes vitrées vers l'esplanade de La Défense au coucher du soleil, bras légèrement ouverts, téléphone rangé."),
  ill('end_corporate', 'end_corporate', "Éric souriant dans une salle de réunion, 19 h à l'horloge, collègues ravis, tableau couvert d'acronymes, tasses « J'aime les réunions »."),
  ill('end_rebel', 'end_rebel', "Cage d'escalier de secours verte, Éric dévalant les marches, porte « Issue de secours B » ouverte, lumière de la ville en bas."),
  ill('end_consultant', 'end_consultant', "Éric en costume de consultant devant un slide « Exit Strategy Partners », 80 slides imprimés, facture géante."),
  ill('end_director', 'end_director', "Éric derrière un grand bureau avec plaque « Directeur de la Sortie du Bâtiment », organigramme géant, logo de porte stylisée."),
  ill('end_roots', 'end_roots', "Éric en sweat blanc dans un petit local de startup, bornes de recharge, sticker sur son badge, équipe enthousiaste, aube."),
  ill('end_loop', 'end_loop', "Éric à son bureau, piles de demandes de sortie, un nouvel arrivant à la porte tenant un badge, Post-it sur l'écran."),
  // ------------------------------------------------------------ Calques / props
  prop('prop_kit', 120, 70, "Pochette kit d'accueil blanche et orange avec badge et cordon, posée à plat (vue légèrement plongeante)."),
  prop('prop_postit', 56, 60, 'Post-it jaune avec écriture manuscrite.'),
  prop('prop_mug', 70, 80, "Tasse blanche « J'aime les réunions »."),
  prop('prop_courgette', 52, 48, 'Courgette ronde de Nice, vert clair moucheté, qui dépasse du carton de souvenirs.'),
  prop('prop_coffee_ring', 70, 30, 'Rond de café sur un bureau avec le nombre « 17 » griffonné.'),
  prop('prop_dsi_counter', 720, 260, 'Comptoir du support IT, face avant, logo « DSI — Support de proximité », sonnette, stylo attaché à une chaînette.'),
  prop('prop_orgchart_wall', 280, 260, "Organigramme imprimé A2 punaisé au mur, daté « 2021 », boîtes et lignes."),
  prop('prop_rh_desk', 560, 200, "Bureau RH en bois clair, plante, mug, pile de formulaires, face avant."),
  prop('prop_codir_table', 1500, 260, 'Grande table de conseil en bois sombre vue de face, sous-mains, pichets d’eau, micros.'),
  prop('prop_remote', 90, 40, 'Télécommande de présentation noire avec pointeur laser.'),
  prop('prop_hall_desk', 380, 220, "Comptoir d'accueil/sécurité en marbre, écrans de vidéosurveillance."),
  prop('prop_gates', 700, 300, 'Rangée de portiques de sécurité vitrés avec lecteurs de badge (LED rouges).'),
  prop('prop_gates_open', 700, 300, 'Mêmes portiques, battants vitrés ouverts, LED vertes.'),
  // ------------------------------------------------------------ Éric
  {
    key: 'eric_sheet',
    kind: 'sprite',
    file: 'assets/characters/eric_sheet.png',
    width: 2100,
    height: 1920,
    transparent: true,
    brief:
      "Planche de sprites d'Éric (homme ~40 ans, cheveux châtains courts en bataille, barbe de trois jours, yeux bleu-gris, blazer marine, chemise blanche col ouvert, pantalon gris anthracite, chaussures marron, cordon de badge orange). Pieds alignés en bas de chaque case.",
    frames: { frameWidth: 300, frameHeight: 640, layout: '7 colonnes × 3 lignes. Ligne 1 : face. Ligne 2 : dos. Ligne 3 : profil tourné vers la droite. Colonne 1 : immobile. Colonnes 2 à 7 : cycle de marche.' },
  },
  portrait('portrait_eric', "Portrait buste d'Éric, expression neutre et légèrement amusée, sourire en coin."),
  portrait('portrait_eric_surprised', "Portrait d'Éric surpris : sourcils levés, yeux ouverts, bouche entrouverte."),
  portrait('portrait_eric_weary', "Portrait d'Éric las : paupières mi-closes, soupir, épaules tombantes."),
  portrait('portrait_eric_satisfied', "Portrait d'Éric satisfait : large sourire, regard confiant."),
  portrait('portrait_eric_confused', "Portrait d'Éric perplexe : un sourcil levé, bouche de travers, main au menton."),
  // ------------------------------------------------------------ PNJ
  npc('npc_gerard', 'Gérard, support IT, 55 ans, rondouillard, polo bleu « DSI », lunettes sur le front, sourire sincère. Debout, de face.'),
  npc('npc_sophie', 'Sophie, gouvernance, 45 ans, chignon strict, tailleur prune, classeurs sous le bras, badge à double cordon. Debout.'),
  npc('npc_bruno', 'Bruno, manager transverse, 40 ans, chemise bleu ciel sans cravate, deux téléphones, air serein. Debout.'),
  npc('npc_marc', 'Marc, consultant, 35 ans, costume gris impeccable, cheveux gominés, sacoche, sourire commercial. Debout.'),
  npc('npc_philippe', 'Philippe, Directeur de la Simplification, 58 ans, cheveux gris, costume bleu nuit, cravate, mains jointes. Debout.'),
  npc('npc_isabelle', 'Isabelle, RH, 50 ans, carré blond, gilet rose poudré, carnet de formations. Debout.'),
  npc('npc_nathalie', 'Nathalie, consultante en conduite du changement, 38 ans, cheveux bouclés roux, veste verte, feutres en main. Debout.'),
  npc('npc_vigile', 'Moussa, agent de sécurité, 45 ans, carrure solide, costume noir et oreillette, regard bienveillant. Debout.'),
  npc('npc_codir_president', 'Président du CODIR, 62 ans, cheveux blancs, costume anthracite, assis-debout derrière la table (buste visible).'),
  npc('npc_codir_daf', 'Directrice financière, 52 ans, lunettes rectangulaires, tailleur gris, calculatrice. Buste.'),
  npc('npc_codir_strategy', 'Directeur de la stratégie, 48 ans, crâne rasé, col roulé noir sous veste, regard vers l’horizon. Buste.'),
  npc('npc_codir_risk', 'Directrice des risques, 55 ans, cheveux courts poivre et sel, foulard, dossier « RISQUES ». Buste.'),
  // ------------------------------------------------------------ Portraits PNJ
  portrait('portrait_gerard', 'Portrait de Gérard (support IT).'),
  portrait('portrait_sophie', 'Portrait de Sophie (gouvernance).'),
  portrait('portrait_bruno', 'Portrait de Bruno (manager transverse).'),
  portrait('portrait_marc', 'Portrait de Marc (consultant).'),
  portrait('portrait_philippe', 'Portrait de Philippe (Directeur de la Simplification).'),
  portrait('portrait_isabelle', 'Portrait d’Isabelle (RH).'),
  portrait('portrait_nathalie', 'Portrait de Nathalie (conduite du changement).'),
  portrait('portrait_vigile', 'Portrait de Moussa (vigile).'),
  portrait('portrait_participants', 'Groupe de trois participants de réunion fatigués, devant un écran.'),
  portrait('portrait_codir_president', 'Portrait du Président du CODIR.'),
  portrait('portrait_codir_daf', 'Portrait de la Directrice financière.'),
  portrait('portrait_codir_strategy', 'Portrait du Directeur de la stratégie.'),
  portrait('portrait_codir_risk', 'Portrait de la Directrice des risques.'),
  // ------------------------------------------------------------ Objets
  item('item_badge_off', 'Badge d’entreprise blanc avec photo, cordon orange, LED rouge.'),
  item('item_livret', "Livret d'accueil « Bienvenue ! »."),
  item('item_postit', 'Post-it jaune griffonné.'),
  item('item_mug', "Tasse « J'aime les réunions »."),
  item('item_pencil', 'Crayon à papier HB jaune et noir.'),
  item('item_sticker', 'Sticker rond « Dreev smart charging » un peu corné.'),
  item('item_form_blank', 'Formulaire papier vierge « B-42-bis ».'),
  item('item_ticket_paper', 'Formulaire papier rempli au crayon.'),
  item('item_it_ticket', 'Ticket imprimé « INC0042017 ».'),
  item('item_badge_temp', 'Badge temporaire jaune « VISITEUR PERMANENT ».'),
  item('item_b42', 'Formulaire officiel « B-42 — Demande de sortie ».'),
  item('item_b42_filled', 'Formulaire B-42 rempli au crayon, champs griffonnés, sans tampon.'),
  item('item_b42_stamped', 'Formulaire B-42 avec grand tampon rouge « VALIDÉ ».'),
  item('item_stamp', 'Tampon encreur en bois.'),
  item('item_orgchart_old', 'Organigramme imprimé, plié, daté 2021.'),
  item('item_orgchart_fixed', 'Organigramme corrigé au crayon, flèches et ratures.'),
  item('item_reorg_note', 'Note « NE PAS DIFFUSER » agrafée.'),
  item('item_excel_chart', 'Graphique en courbe simple et lisible.'),
  item('item_chart_enriched', 'Graphique surchargé : axes multiples, flèches, annotations.'),
  item('item_ppt', 'Présentation reliée « Template — 47 slides ».'),
  item('item_ppt_full', 'Présentation reliée épaisse avec graphique en couverture.'),
  item('item_hr_cert', 'Certificat encadré avec sceau doré.'),
  item('item_signature', 'Feuillet volant avec signature illisible.'),
  item('item_remote', 'Télécommande de présentation.'),
  item('item_exit_auth', 'Autorisation de sortie officielle, tampons multiples, ruban.'),
];

export interface AudioDef {
  key: string;
  kind: 'music' | 'sfx';
  file: string;
  brief: string;
}

const mus = (key: string, brief: string): AudioDef => ({ key, kind: 'music', file: `assets/audio/music_${key}.mp3`, brief });
const fx = (key: string, brief: string): AudioDef => ({ key, kind: 'sfx', file: `assets/audio/sfx_${key}.mp3`, brief });

export const AUDIO: AudioDef[] = [
  mus('title', 'Thème principal : jazz corporate entraînant et ironique.'),
  mus('elevator', "Musique d'ascenseur, bossa-nova douce."),
  mus('dsi', 'Ambiance électronique lente, bourdonnement de serveurs.'),
  mus('openspace', 'Jazz corporate léger, pizzicati.'),
  mus('rh', 'Musique bienveillante et légèrement inquiétante.'),
  mus('codir', 'Musique épique de boss final, cordes et percussions.'),
  mus('hall', 'Nappe calme et majestueuse.'),
  mus('triumph', 'Musique de victoire épique.'),
  mus('rebel', 'Rock énergique.'),
  mus('roots', 'Pop optimiste de startup.'),
  fx('click', 'Clic d’interface.'),
  fx('pickup', 'Ramassage d’objet.'),
  fx('badge_refused', 'Bip de badge refusé.'),
  fx('badge_ok', 'Bip de badge accepté.'),
  fx('door', 'Porte de bureau.'),
  fx('door_heavy', 'Lourde porte en bois.'),
  fx('door_unlock', 'Gâche électrique qui se déverrouille.'),
  fx('door_bar', 'Barre anti-panique.'),
  fx('elevator', 'Ding d’ascenseur.'),
  fx('printer', 'Imprimante.'),
  fx('stamp', 'Coup de tampon.'),
  fx('teams', 'Notification de visioconférence (originale).'),
  fx('achievement', 'Succès débloqué.'),
  fx('cabinet_open', 'Cadenas qui s’ouvre.'),
  fx('keypad', 'Touche de téléphone.'),
  fx('wrong', 'Erreur douce.'),
  fx('right', 'Bonne réponse.'),
  fx('coffee', 'Machine à café.'),
];

export const ASSET_BY_KEY: Record<string, AssetDef> = Object.fromEntries(ASSETS.map((a) => [a.key, a]));
