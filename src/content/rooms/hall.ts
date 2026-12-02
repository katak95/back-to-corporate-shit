import type { RoomDef } from '../../types';
import { counter, cycle, dialogue, flag, isSet, notSet, R, RL, L, sfx, stat } from '../dsl';

/** CHAPITRE 6 — La délivrance. Hall d'accueil. */
export const hall: RoomDef = {
  id: 'hall',
  name: "Hall d'accueil",
  chapter: 'ch6',
  background: 'bg_hall',
  music: 'hall',
  ambience: 'hall',
  walkable: [
    { x: 30, y: 850 },
    { x: 1900, y: 850 },
    { x: 1910, y: 1050 },
    { x: 10, y: 1050 },
  ],
  obstacles: [
    [
      { x: 1300, y: 830 },
      { x: 1650, y: 830 },
      { x: 1650, y: 880 },
      { x: 1300, y: 880 },
    ],
  ],
  scale: { yFar: 850, far: 0.86, yNear: 1050, near: 1.0 },
  spawns: {
    fromElevator: { x: 260, y: 900, facing: 'right' },
    gate: { x: 960, y: 880, facing: 'back' },
  },
  props: [
    { id: 'vigile', texture: 'npc_vigile', x: 1480, y: 740, depth: 600, idle: 'breathe', scale: 0.86 },
    { id: 'desk', texture: 'prop_hall_desk', x: 1480, y: 850, depth: 700 },
    { id: 'gates', texture: 'prop_gates', x: 960, y: 845, depth: 720 },
  ],
  hotspots: [
    {
      id: 'elevator',
      name: 'Ascenseurs',
      kind: 'exit',
      rect: { x: 60, y: 200, w: 360, h: 640 },
      walkTo: { x: 240, y: 900 },
      verb: 'Remonter',
      look: "Les ascenseurs. Remonter au 3e étage. Le chemin inverse de la liberté.",
      exit: { to: 'couloir', spawn: 'fromHall', effects: [sfx('elevator')] },
    },
    {
      id: 'vigile',
      name: 'Le vigile',
      kind: 'character',
      rect: { x: 1400, y: 380, w: 160, h: 330 },
      walkTo: { x: 1300, y: 940 },
      facing: 'right',
      look: "Le vigile, Moussa. Le seul ici à regarder les choses en face. Il les regarde, et il soupire.",
      use: [R(undefined, [], [dialogue('vigile')])],
      items: {
        exit_auth: [R(undefined, [], [flag('presentAuth'), dialogue('vigile')])],
        badge_off: [RL(undefined, [L('vigile', 'Badge désactivé. Je le vois d’ici. Je vois tout, d’ici. C’est pour ça qu’on m’a mis là.')])],
        badge_temp: [RL(undefined, [L('vigile', 'Un badge temporaire. Il vous fait monter et descendre. Pas sortir. Pour sortir, il faut la B-42 validée.')])],
        b42_stamped: [RL(undefined, [L('vigile', 'Tamponné, c’est bien. Mais il faut la validation du CODIR. Le tampon, c’est le début de la fin. Pas la fin.')])],
        sticker: [RL(undefined, [L('vigile', 'Dreev ? Mon cousin a une borne chez eux. Elle marche très bien. Elle n’a jamais demandé l’avis d’un comité.')])],
      },
      itemFallback: [RL(undefined, [L('vigile', 'Ça, ce n’est pas une autorisation de sortie. Je suis désolé. Vraiment.')])],
    },
    {
      id: 'gates',
      name: 'Portiques de sécurité',
      kind: 'object',
      rect: { x: 640, y: 560, w: 640, h: 290 },
      walkTo: { x: 960, y: 900 },
      facing: 'back',
      verb: 'Franchir',
      look: [
        R(isSet('exitValidated'), 'Les portiques sont verts. VERTS. Je ne savais pas qu’ils connaissaient cette couleur.'),
        R(undefined, "Des portiques vitrés. Une lumière rouge, patiente, éternelle. Derrière : les portes, la nuit, la liberté."),
      ],
      use: [
        R(isSet('exitValidated'), [], [dialogue('exit_sequence')]),
        R(undefined, ['BIP. Rouge.', "Le portique m'a reconnu. Et il n'est pas d'accord."], [sfx('badge_refused'), flag('triedGates')], 'weary'),
      ],
      items: {
        badge_temp: [
          R(isSet('exitValidated'), [], [dialogue('exit_sequence')]),
          R(undefined, ['BIP. Rouge.', 'Badge temporaire : accès intérieur uniquement. Le portique a été très clair.'], [sfx('badge_refused'), flag('triedGates')]),
        ],
        exit_auth: [RL(notSet('exitValidated'), [L('vigile', 'Ce n’est pas au portique qu’il faut la montrer. C’est à moi. Le portique ne lit pas, il obéit.')])]
      },
    },
    {
      id: 'doors',
      name: 'Portes vitrées',
      kind: 'object',
      rect: { x: 760, y: 160, w: 400, h: 390 },
      walkTo: { x: 960, y: 900 },
      facing: 'back',
      look: cycle(
        "Les portes vitrées. Derrière, La Défense au coucher du soleil, l'esplanade, des gens qui marchent sans badge. Des sauvages.",
        "Un pigeon se pose devant la porte, me regarde, repart. Lui n'a pas eu besoin de passer en CODIR.",
      ),
    },
    {
      id: 'borne',
      name: 'Borne de recharge',
      kind: 'object',
      rect: { x: 1700, y: 430, w: 170, h: 400 },
      walkTo: { x: 1760, y: 920 },
      facing: 'back',
      look: [
        R(undefined, [
          "Une borne de recharge flambant neuve, exposée dans le hall. Panneau : « Mise en service en attente de validation — Comité Mobilité, session de mars ».",
          'Elle a l’air prête. Elle attend. On se comprend.',
        ], [counter('easterEggs'), flag('egg_borne')]),
      ],
      use: "Je la branche ? Sans validation ? Elle me regarde avec le même espoir que moi tout à l'heure.",
      items: { sticker: "Coller mon sticker Dreev sur la borne ? Ce serait un retour aux sources un peu trop littéral." },
    },
    {
      id: 'sculpture',
      name: 'Sculpture « L’Alignement »',
      kind: 'object',
      rect: { x: 470, y: 380, w: 150, h: 440 },
      walkTo: { x: 540, y: 920 },
      facing: 'back',
      look: "Une sculpture monumentale : trois barres d'acier parfaitement parallèles. Titre : « L'Alignement ». Budget : non communiqué.",
      use: "Je la touche. Elle est froide, lisse et parfaitement alignée. On ne peut rien y accrocher. C'est le concept.",
    },
    {
      id: 'reception',
      name: 'Écran d’accueil',
      kind: 'object',
      rect: { x: 1220, y: 220, w: 200, h: 120 },
      walkTo: { x: 1250, y: 920 },
      facing: 'back',
      look: [R(undefined, "« Bienvenue ! Aujourd'hui : 3 CODIR, 47 COPIL, 212 réunions. Sorties validées : 0. » Je compte bien améliorer ce KPI.", [stat('documentsExamined')])],
    },
  ],
  onEnter: [
    RL(notSet('hallGreeted'), [L('vigile', 'Bonsoir. Vous êtes le nouveau ? Je vous attendais. Enfin, j’attends tout le monde. Venez me voir avant de tenter les portiques.')], [flag('hallGreeted')]),
  ],
};
