import type { ChapterDef, QuestDef } from '../../types';
import { any, had, isSet } from '../dsl';

export const chapters: ChapterDef[] = [
  { id: 'ch1', number: 1, title: 'Une simple formalité', subtitle: 'Le bureau d’Éric — 17 h 29' },
  { id: 'ch2', number: 2, title: 'L’enfer de la DSI', subtitle: 'Support de proximité' },
  { id: 'ch3', number: 3, title: 'Le labyrinthe hiérarchique', subtitle: 'Open space — Pôle Simplification & Transformation' },
  { id: 'ch4', number: 4, title: 'La détox startup', subtitle: 'Ressources Humaines' },
  { id: 'ch5', number: 5, title: 'Le boss final : le CODIR', subtitle: 'Salle du Conseil' },
  { id: 'ch6', number: 6, title: 'La délivrance', subtitle: 'Hall d’accueil' },
];

export const quests: QuestDef[] = [
  {
    id: 'q1',
    chapter: 'ch1',
    title: 'Une simple formalité',
    steps: [
      {
        id: 'q1_badge',
        text: 'Récupérer mon badge',
        doneIf: had('badge_off'),
        hints: ['Tout nouvel arrivant reçoit un kit d’accueil.', 'Le kit d’accueil est posé sur le bureau, à gauche de l’écran.', 'Cliquez sur le kit d’accueil posé sur le bureau pour le prendre.'],
      },
      {
        id: 'q1_door',
        text: 'Sortir du bureau',
        visibleIf: had('badge_off'),
        doneIf: any(isSet('badgeRefused'), isSet('doorBureauOpen')),
        hints: ['Un badge, une porte : essayons.', 'La porte a un lecteur de badge.', 'Cliquez sur la porte (ou utilisez le badge sur le lecteur).'],
      },
      {
        id: 'q1_support',
        text: 'Contacter le support informatique',
        visibleIf: isSet('badgeRefused'),
        doneIf: isSet('doorBureauOpen'),
        hints: [
          'Le support a forcément un numéro. Quelqu’un l’a noté près de l’écran.',
          'Le Post-it donne « 42__ » : les deux derniers chiffres sont sous la tasse.',
          'Prenez la tasse, lisez le « 17 » dessous, puis composez 4217 sur le téléphone.',
        ],
      },
      {
        id: 'q1_dsi',
        text: 'Rejoindre le comptoir de la DSI',
        visibleIf: isSet('doorBureauOpen'),
        doneIf: isSet('visited:dsi'),
        hints: ['Gérard vous attend au comptoir.', 'Sortez dans le couloir : la DSI est la deuxième porte.', 'Porte du bureau → couloir → porte « DSI — Support ».'],
      },
    ],
  },
  {
    id: 'q2',
    chapter: 'ch2',
    title: 'L’enfer de la DSI',
    visibleIf: isSet('visited:dsi'),
    steps: [
      {
        id: 'q2_paradox',
        text: 'Faire activer mon badge',
        doneIf: isSet('itParadox'),
        hints: ['Gérard est là pour ça. En théorie.', 'Parlez à Gérard de votre badge.', 'Parlez à Gérard et choisissez « Mon badge n’est pas activé ».'],
      },
      {
        id: 'q2_pra',
        text: 'Trouver une procédure alternative',
        visibleIf: isSet('itParadox'),
        doneIf: isSet('knowsPRA'),
        hints: [
          'Il existe une procédure pour tout. Encore faut-il la trouver.',
          'L’affiche cybersécurité renvoie vers un classeur précis sur l’étagère.',
          'Consultez les classeurs et lisez « PRA — Plan de Reprise d’Activité ».',
        ],
      },
      {
        id: 'q2_convince',
        text: 'Faire reconnaître ma « panne » par Gérard',
        visibleIf: isSet('knowsPRA'),
        doneIf: isSet('praAccepted'),
        hints: ['Selon la PRA-7, vous êtes officiellement en panne.', 'Gérard respecte les procédures écrites.', 'Parlez à Gérard et citez la procédure PRA-7.'],
      },
      {
        id: 'q2_form',
        text: 'Récupérer le formulaire papier de secours',
        visibleIf: isSet('knowsPRA'),
        doneIf: had('form_blank'),
        hints: [
          'Le formulaire est dans l’armoire de secours rouge, fermée par un code.',
          'L’affiche cybersécurité donne un « mauvais exemple » très instructif.',
          'Ouvrez l’armoire de secours avec le code 1984.',
        ],
      },
      {
        id: 'q2_fill',
        text: 'Remplir le ticket papier et le remettre',
        visibleIf: had('form_blank'),
        doneIf: isSet('itTicketDone'),
        hints: [
          'Le formulaire se remplit « au stylo ou à défaut au crayon ».',
          'Il y a un crayon dans le tiroir de votre bureau. Combinez-le avec le formulaire.',
          'Combinez le crayon et le formulaire dans l’inventaire, puis donnez le ticket papier à Gérard (après avoir cité la PRA-7).',
        ],
      },
      {
        id: 'q2_cyber',
        text: 'Suivre la formation cybersécurité obligatoire',
        visibleIf: isSet('itTicketDone'),
        doneIf: isSet('cyberDone'),
        hints: ['Formation obligatoire, poste dédié.', 'Le poste de formation est à droite du comptoir.', 'Utilisez le poste de formation et répondez aux 4 questions avec bon sens.'],
      },
      {
        id: 'q2_badge',
        text: 'Récupérer le badge temporaire',
        visibleIf: isSet('cyberDone'),
        doneIf: had('badge_temp'),
        hints: ['Gérard a quelque chose pour vous.', 'Retournez voir Gérard.', 'Parlez à Gérard : il vous remet le badge temporaire et le ticket IT.'],
      },
    ],
  },
  {
    id: 'q3',
    chapter: 'ch3',
    title: 'Le labyrinthe hiérarchique',
    visibleIf: had('badge_temp'),
    steps: [
      {
        id: 'q3_vigile',
        text: 'Savoir ce qu’il faut pour sortir du bâtiment',
        doneIf: any(isSet('knowsExitReqs'), isSet('knowsCodirReqs')),
        hints: ['Le vigile du hall connaît les consignes.', 'Les ascenseurs du couloir descendent au hall avec le badge temporaire.', 'Prenez l’ascenseur et parlez au vigile.'],
      },
      {
        id: 'q3_b42',
        text: 'Imprimer le formulaire de sortie B-42',
        doneIf: had('b42'),
        hints: ['Le formulaire s’imprime « sur n’importe quelle imprimante, avec un badge ».', 'Il y a une imprimante dans l’open space.', 'Utilisez l’imprimante de l’open space et choisissez « Formulaire B-42 ».'],
      },
      {
        id: 'q3_fill',
        text: 'Remplir le formulaire B-42',
        visibleIf: had('b42'),
        doneIf: had('b42_filled'),
        hints: ['Un formulaire, ça se remplit.', 'Votre crayon fera l’affaire.', 'Combinez le formulaire B-42 avec le crayon.'],
      },
      {
        id: 'q3_stamp',
        text: 'Faire tamponner le formulaire B-42',
        visibleIf: had('b42'),
        doneIf: had('b42_stamped'),
        hints: [
          'C’est la gouvernance qui détient le tampon.',
          'Sophie ne confie son tampon qu’à quelqu’un qui aime vraiment les réunions. Vous avez peut-être l’objet idéal.',
          'Donnez la tasse « J’aime les réunions » à Sophie, puis combinez le tampon avec le B-42 rempli.',
        ],
      },
      {
        id: 'q3_org',
        text: 'Identifier mon responsable hiérarchique',
        visibleIf: had('b42'),
        doneIf: any(had('orgchart_fixed'), had('signature')),
        hints: [
          'L’organigramme mural est périmé. Il faudrait le corriger avec les informations des collègues.',
          'Croisez votre badge (DIO), la note de réorganisation (imprimante), et ce que disent Sophie, Bruno ou la réunion vitrée.',
          'Prenez l’organigramme, combinez-le avec le crayon : DIO → Pôle Simplification & Transformation → Philippe.',
        ],
      },
      {
        id: 'q3_sign',
        text: 'Obtenir la signature hiérarchique',
        visibleIf: any(had('orgchart_fixed'), isSet('cluePhilippe')),
        doneIf: had('signature'),
        hints: ['Votre N+1 a besoin d’une preuve.', 'Philippe veut voir un organigramme à jour.', 'Parlez à Philippe avec l’organigramme corrigé en poche.'],
      },
    ],
  },
  {
    id: 'q4',
    chapter: 'ch4',
    title: 'La détox startup',
    visibleIf: any(isSet('visited:rh'), isSet('knowsCodirReqs'), isSet('knowsB42')),
    steps: [
      {
        id: 'q4_diag',
        text: 'Passer aux Ressources Humaines',
        doneIf: isSet('hrDiagnosed'),
        hints: ['Le certificat RH s’obtient… aux RH.', 'La porte RH est dans le couloir.', 'Allez aux RH et parlez à Isabelle.'],
      },
      {
        id: 'q4_training',
        text: 'Suivre le module de réadaptation corporate',
        visibleIf: isSet('hrDiagnosed'),
        doneIf: isSet('hrTrainingDone'),
        hints: [
          'Le poste de formation RH vous attend.',
          'Nathalie a une méthode : jamais de date, jamais de responsable, jamais de décision.',
          'Choisissez toujours la reformulation la plus vague, sans date ni responsable ni décision.',
        ],
      },
      {
        id: 'q4_cert',
        text: 'Obtenir le certificat RH',
        visibleIf: isSet('hrTrainingDone'),
        doneIf: had('hr_cert'),
        hints: ['Isabelle délivre les certificats.', 'Retournez voir Isabelle.', 'Parlez à Isabelle pour recevoir le certificat RH.'],
      },
    ],
  },
  {
    id: 'q5',
    chapter: 'ch5',
    title: 'Le boss final : le CODIR',
    visibleIf: any(isSet('knowsCodirReqs'), isSet('knowsCodirTonight'), had('hr_cert'), had('signature')),
    steps: [
      {
        id: 'q5_sched',
        text: 'Se faire inscrire au CODIR (B-42 tamponné, signature, certificat RH)',
        doneIf: isSet('codirScheduled'),
        hints: [
          'C’est la gouvernance qui gère l’ordre du jour.',
          'Sophie vous inscrit si le dossier contient : B-42 tamponné, signature hiérarchique, certificat RH.',
          'Avec les trois pièces, parlez à Sophie : « Je voudrais être inscrit au CODIR ».',
        ],
      },
      {
        id: 'q5_ppt',
        text: 'Préparer une présentation avec un graphique',
        doneIf: had('ppt_full'),
        hints: [
          'Un consultant a toujours un template. Et l’imprimante crache un graphique Excel.',
          'Le graphique est trop clair : « enrichissez-le » au crayon avant de l’insérer.',
          'Marc donne le PowerPoint. Graphique Excel + crayon, puis PowerPoint + graphique enrichi.',
        ],
      },
      {
        id: 'q5_remote',
        text: 'Récupérer la télécommande de présentation',
        visibleIf: isSet('visited:codir'),
        doneIf: had('remote'),
        hints: ['On ne présente pas sans télécommande.', 'Elle est sur la grande table.', 'Prenez la télécommande sur la table du CODIR.'],
      },
      {
        id: 'q5_codir',
        text: 'Convaincre le CODIR',
        visibleIf: isSet('codirScheduled'),
        doneIf: isSet('codirDone'),
        hints: [
          'D’abord le support, puis une pièce par objection, et la validation formelle en dernier.',
          'Stratégie : présentation. ROI : graphique enrichi. Parties prenantes : organigramme. Risques : certificat RH. Suivi : ticket. Pilote : badge temporaire.',
          'Projetez la présentation complète, répondez aux objections dans l’ordre, puis présentez le B-42 tamponné (avec la signature en poche).',
        ],
      },
    ],
  },
  {
    id: 'q6',
    chapter: 'ch6',
    title: 'La délivrance',
    visibleIf: isSet('codirDone'),
    steps: [
      {
        id: 'q6_vigile',
        text: 'Présenter l’autorisation de sortie au vigile',
        doneIf: isSet('exitValidated'),
        hints: ['Le hall est au rez-de-chaussée.', 'Le vigile vérifie l’autorisation.', 'Prenez l’ascenseur et donnez l’autorisation de sortie au vigile.'],
      },
      {
        id: 'q6_exit',
        text: 'Franchir les portiques',
        visibleIf: isSet('exitValidated'),
        doneIf: isSet('gatesCrossed'),
        hints: ['Le portique est vert.', 'Badgez au portique.', 'Cliquez sur les portiques de sécurité.'],
      },
    ],
  },
];
