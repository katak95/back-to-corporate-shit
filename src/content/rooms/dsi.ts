import type { KeypadPuzzle, RoomDef } from '../../types';
import { chapterOnce, counter, cycle, dialogue, flag, isSet, notSet, puzzle, R, RL, E, L, sfx, stat, gauge } from '../dsl';

/** CHAPITRE 2 — L'enfer de la DSI. */
export const dsi: RoomDef = {
  id: 'dsi',
  name: 'DSI — Support de proximité',
  chapter: 'ch2',
  background: 'bg_dsi',
  music: 'dsi',
  ambience: 'servers',
  walkable: [
    { x: 30, y: 820 },
    { x: 1900, y: 820 },
    { x: 1910, y: 1050 },
    { x: 10, y: 1050 },
  ],
  scale: { yFar: 820, far: 0.84, yNear: 1050, near: 1.0 },
  spawns: {
    fromCouloir: { x: 180, y: 940, facing: 'right' },
  },
  props: [
    { id: 'gerard', texture: 'npc_gerard', x: 930, y: 700, depth: 600, idle: 'breathe', scale: 0.86 },
    { id: 'counter', texture: 'prop_dsi_counter', x: 920, y: 790, depth: 700 },
  ],
  hotspots: [
    {
      id: 'exit',
      name: 'Couloir',
      kind: 'exit',
      rect: { x: 0, y: 820, w: 110, h: 260 },
      walkTo: { x: 60, y: 960 },
      verb: 'Sortir',
      look: 'Le couloir. Là où les problèmes circulent librement.',
      exit: { to: 'couloir', spawn: 'fromDsi', effects: [sfx('door')] },
    },
    {
      id: 'gerard',
      name: 'Gérard',
      kind: 'character',
      rect: { x: 845, y: 320, w: 170, h: 280 },
      walkTo: { x: 920, y: 860 },
      facing: 'back',
      look: [
        R(isSet('itTicketDone'), "Gérard. Il a traité mon ticket avec la tendresse d'un horloger. Il regarde l'écran comme on regarde la mer."),
        R(undefined, "Gérard, du support IT. Polo DSI, lunettes sur le front, sourire sincère. Le genre d'homme qui voudrait vous aider, s'il avait un ticket."),
      ],
      use: [R(undefined, [], [dialogue('gerard')])],
      items: {
        ticket_paper_filled: [R(undefined, [], [dialogue('gerard')])],
        form_blank: [RL(undefined, [L('gerard', 'Il faut le remplir. Avec un stylo. J’en avais un, il est attaché au comptoir par une chaînette depuis 2016, par sécurité.'), E('Et sans stylo ?'), L('gerard', 'Un crayon fera l’affaire. Le formulaire dit « à défaut ». Le formulaire pense à tout.')])],
        badge_off: [RL(undefined, [L('gerard', 'Votre badge désactivé. Je ne peux pas l’activer sans ticket. Mais il est très joli.')])],
        mug: [RL(undefined, [L('gerard', 'Une tasse « J’aime les réunions » ? Non merci, je bois dans ma tasse « J’aime les tickets ». Sophie, elle, collectionne ce genre de choses.')], [flag('clueMugSophie')])],
        sticker: [RL(undefined, [L('gerard', 'Un sticker de startup ? On a une politique « bureau propre ». Le sticker sera décommissionné avec le reste.')])],
        postit: [RL(undefined, [L('gerard', 'Ah, l’écriture de votre prédécesseur. Il m’appelait tous les jours. Puis un jour, plus rien. On pense qu’il est sorti. On n’a pas de ticket pour le confirmer.')])],
        it_ticket: [RL(undefined, [L('gerard', 'Votre ticket est en cours. Il est actuellement en cours de cours.')])],
      },
      itemFallback: [RL(undefined, [L('gerard', 'Je ne peux rien en faire sans ticket. Mais je le note mentalement. Mentalement, j’ai 4 000 tickets ouverts.')])],
    },
    {
      id: 'kiosk',
      name: 'Borne libre-service MyIT',
      kind: 'object',
      rect: { x: 400, y: 470, w: 130, h: 330 },
      walkTo: { x: 465, y: 860 },
      facing: 'back',
      look: "Borne libre-service « MyIT — Votre DSI en autonomie ! ». L'autonomie, version borne.",
      use: [
        R(isSet('itTicketDone'), "« Bienvenue Éric ! 1 ticket en cours, 0 résolu, 14 enquêtes de satisfaction en attente. » Je réponds « Très satisfait » à tout. C'est plus rapide."),
        R(undefined, [
          "« Identifiez-vous. » … « Compte non activé. Pour activer votre compte, créez un ticket. »",
          "« Pour créer un ticket, identifiez-vous. »",
          "C'est donc ça, une boucle infinie vue de l'intérieur.",
        ], [flag('itParadoxKiosk'), gauge('autonomy', -3)], 'weary'),
      ],
      items: {
        badge_off: 'Je badge sur la borne. « Badge non reconnu. Créez un ticket. » Évidemment.',
        badge_temp: '« Badge temporaire reconnu. Bienvenue, visiteur permanent. » Même la borne trouve ça normal.',
      },
    },
    {
      id: 'screens',
      name: 'Écrans des tickets',
      kind: 'object',
      rect: { x: 640, y: 140, w: 560, h: 190 },
      walkTo: { x: 900, y: 860 },
      facing: 'back',
      look: [
        R(undefined, [
          "Les écrans listent les tickets en cours. Le plus ancien : « JIRA-2019 — Machine à café 3e étage : ne sert que du décaféiné ».",
          'Statut : « En attente de validation ». Depuis 2019. On ne réveille pas une machine à café validée.',
        ], [stat('documentsExamined'), counter('easterEggs'), flag('egg_jira')]),
      ],
      use: "Ce sont des écrans de supervision. On les supervise. Ils supervisent. Personne n'agit.",
    },
    {
      id: 'racks',
      name: 'Baies informatiques',
      kind: 'object',
      rect: { x: 30, y: 120, w: 330, h: 580 },
      walkTo: { x: 200, y: 860 },
      facing: 'back',
      look: cycle(
        'Des baies informatiques derrière une vitre. Les LED clignotent en rythme, comme une réunion où tout le monde acquiesce.',
        "Une étiquette : « Serveur critique — ne pas éteindre — personne ne sait ce qu'il fait ». La définition même du legacy.",
      ),
      use: "Toucher aux baies sans habilitation ? Même moi, je sais que c'est une très mauvaise idée.",
    },
    {
      id: 'hardware',
      name: 'Pile de matériel',
      kind: 'object',
      rect: { x: 1270, y: 600, w: 120, h: 190 },
      walkTo: { x: 1320, y: 860 },
      facing: 'back',
      look: "Quatorze souris, trois adaptateurs VGA, un fax. Un Post-it : « À décommissionner — en attente de comité de décommissionnement ».",
      use: "Je pourrais récupérer un adaptateur. Mais il faudrait un ticket de prêt. Et un comité de restitution.",
    },
    {
      id: 'poster_cyber',
      name: 'Affiche cybersécurité',
      kind: 'object',
      rect: { x: 1420, y: 200, w: 160, h: 230 },
      walkTo: { x: 1500, y: 860 },
      facing: 'back',
      look: [
        R(undefined, [
          "« CYBER-VIGILANCE : ne notez JAMAIS vos codes ! Mauvais exemple : “Armoire de secours : 1984”. »",
          "En bas : « Accès au SI impossible ? Consultez le classeur PRA. »",
          "Donc le code de l'armoire de secours est 1984. Merci la sensibilisation.",
        ], [flag('knowsCabinetCode'), flag('sawCyberPoster'), stat('documentsExamined')], 'surprised'),
      ],
    },
    {
      id: 'cabinet',
      name: 'Armoire de secours',
      kind: 'object',
      rect: { x: 1420, y: 460, w: 160, h: 330 },
      walkTo: { x: 1500, y: 860 },
      facing: 'back',
      verb: 'Ouvrir',
      look: [
        R(isSet('cabinetOpen'), "L'armoire de secours, ouverte. Une lampe torche sans piles et un kit « Cellule de crise — à ouvrir en cas de crise de la cellule »."),
        R(undefined, "Une armoire rouge : « ARMOIRE DE SECOURS — procédures dégradées ». Cadenas à code, 4 chiffres."),
      ],
      use: [
        { if: isSet('cabinetOpen'), cycle: ['Il reste une lampe torche sans piles. Symbolique.', "Le kit de crise contient un autre kit de crise, plus petit. J'ai peur d'aller plus loin."] },
        R(undefined, [], [puzzle('cabinet_code')]),
      ],
    },
    {
      id: 'binders',
      name: 'Classeurs de procédures',
      kind: 'object',
      rect: { x: 1630, y: 160, w: 260, h: 400 },
      walkTo: { x: 1740, y: 860 },
      facing: 'back',
      verb: 'Consulter',
      look: "Une étagère de classeurs. Procédures 2014, PRA, comptes rendus de COPIL, et un classeur « Simplification » étrangement fin.",
      use: [R(undefined, [], [dialogue('dsi_binders')])],
    },
    {
      id: 'training_pc',
      name: 'Poste de formation',
      kind: 'object',
      rect: { x: 1640, y: 590, w: 240, h: 210 },
      walkTo: { x: 1740, y: 880 },
      facing: 'back',
      look: [
        R(isSet('cyberDone'), 'Formation terminée. Le poste me propose maintenant une formation sur la formation.'),
        R(undefined, "Un poste dédié : « Formation cybersécurité obligatoire — 4 questions — durée estimée : 45 minutes ». Le calcul m'échappe."),
      ],
      use: [
        R(isSet('cyberDone'), "« Félicitations ! Prochaine formation : “Se former à se former” (module 1/12). » Une autre fois."),
        R(notSet('itTicketDone'), "« Veuillez vous identifier. » Compte non activé. Évidemment. Il me faut d'abord un ticket pris en charge.", [], 'weary'),
        R(undefined, [], [puzzle('cyber_quiz')]),
      ],
    },
  ],
  onEnter: [
    chapterOnce('ch2'),
    RL(notSet('metGerardIntro'), [L('gerard', 'Ah ! C’est vous, le bureau verrouillé ? Approchez, approchez. Ici on résout tous les problèmes. Enfin… tous ceux qui ont un ticket.')], [flag('metGerardIntro')]),
  ],
};

export const dsiCabinet: KeypadPuzzle = {
  type: 'keypad',
  id: 'cabinet_code',
  title: 'Cadenas de l’armoire de secours',
  prompt: 'Code à 4 chiffres.',
  digits: 4,
  solveCode: '1984',
  wrong: ['Le cadenas ne bouge pas. Il a été formé à résister.', 'Clic. Non. Le cadenas reste fermé, imperturbable comme un comité.', "Ce n'est pas le bon code. Quelqu'un l'a forcément affiché quelque part, « pour la sensibilisation »."],
  entries: [
    {
      code: '1984',
      closes: true,
      rule: [
        R(undefined, ["Clic. L'armoire s'ouvre. Big Brother approuverait le choix du code.", "À l'intérieur : un formulaire papier de secours vierge. « B-42-bis — Déclaration d'incident en mode dégradé »."], [
          sfx('cabinet_open'),
          flag('cabinetOpen'),
          { type: 'give', item: 'form_blank' },
          gauge('pragmatism', 2),
        ], 'satisfied'),
      ],
    },
    { code: '0000', rule: [R(undefined, 'Le code par défaut ne marche pas. Ce qui, en soi, est un progrès en sécurité.')] },
    { code: '1234', rule: [R(undefined, "1234 ? Non. Quelqu'un a lu l'affiche cyber. Mais visiblement pas jusqu'au bout.")] },
  ],
};
