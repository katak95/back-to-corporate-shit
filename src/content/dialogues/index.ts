import type { DialogueDef } from '../../types';
import {
  ach, all, any, checkpoint, E, ending, flag, gauge, give, had, has, isSet, L, N, not, notHas, notify, notSet, puzzle, sfx, stat, take, time, counter, music, anim, chapter, gte,
} from '../dsl';

const G = (t: string) => L('gerard', t);
const S = (t: string) => L('sophie', t);
const B = (t: string) => L('bruno', t);
const M = (t: string) => L('marc', t);
const P = (t: string) => L('philippe', t);
const I = (t: string) => L('isabelle', t);
const NA = (t: string) => L('nathalie', t);
const V = (t: string) => L('vigile', t);
const PR = (t: string) => L('codir_president', t);
const PA = (t: string) => L('participants', t);

export const dialogues: Record<string, DialogueDef> = {
  // ---------------------------------------------------------------- DSI
  gerard: {
    id: 'gerard',
    npc: 'gerard',
    start: 'start',
    nodes: {
      start: {
        redirect: [
          { if: isSet('gotBadgeTemp'), to: 'after' },
          { if: isSet('cyberDone'), to: 'reward' },
          { if: isSet('itTicketDone'), to: 'need_cyber' },
          { if: { counter: 'talk:gerard', gte: 2 }, to: 'menu' },
        ],
        lines: [G('Alors, ce badge ? Racontez-moi tout. Mais lentement : je n’ai pas de ticket pour la vitesse.')],
        next: 'menu',
      },
      menu: {
        choices: [
          { text: 'Mon badge n’est pas activé.', if: notSet('itParadox'), next: 'paradox' },
          { text: 'Vous ne pouvez pas juste… l’activer ?', if: isSet('itParadox'), once: true, next: 'just' },
          { text: 'Il n’existe pas de procédure de secours ?', if: all(isSet('itParadox'), notSet('knowsPRA')), once: true, next: 'backup' },
          { text: 'J’ai lu la procédure PRA-7. Je suis officiellement en panne.', if: all(isSet('knowsPRA'), notSet('praAccepted')), next: 'pra' },
          { text: 'Voici un ticket papier, dûment rempli.', if: has('ticket_paper_filled'), next: 'paper' },
          { text: 'Comment je remplis ce formulaire sans stylo ?', if: has('form_blank'), once: true, next: 'pen' },
          { text: 'Et le code de l’armoire de secours ?', if: all(isSet('praAccepted'), not(had('form_blank'))), once: true, next: 'code' },
          { text: 'Rien, merci.', next: 'end' },
        ],
      },
      paradox: {
        lines: [
          G('Pour l’activer, il me faut un ticket.'),
          E('D’accord. Comment je fais un ticket ?'),
          G('Sur la borne MyIT, là. Avec votre compte.'),
          E('Mon compte n’est pas activé.', 'weary'),
          G('Pour l’activer, il me faut un ticket.'),
          E('…', 'weary'),
          G('Je sais. Nous avons créé un groupe de travail pour déterminer s’il fallait créer un groupe de travail sur le sujet.'),
          G('Il ne s’est pas encore réuni : il n’a pas de ticket.'),
        ],
        effects: [flag('itParadox'), gauge('autonomy', -5), gauge('meetingTolerance', 1)],
        next: 'menu',
      },
      just: {
        lines: [G('Juste l’activer ? Sans ticket ? Vous imaginez, si tout le monde faisait juste les choses ?'), G('Ce serait le chaos. Un chaos efficace, mais le chaos.')],
        effects: [stat('initiatives'), gauge('compliance', -1), gauge('pragmatism', 1)],
        next: 'menu',
      },
      backup: {
        lines: [
          G('Si, sûrement. Il existe une procédure pour tout. Le problème, c’est de la trouver.'),
          G('Essayez les classeurs sur l’étagère. Ou l’affiche cyber : elle dit plein de choses qu’elle ne devrait pas.'),
        ],
        next: 'menu',
      },
      pra: {
        lines: [
          G('… Vous avez lu un classeur. En entier ?'),
          E('La page 7.'),
          G('« Tout collaborateur dans l’impossibilité d’accéder au SI est réputé en situation de panne. »'),
          G('Bon. Techniquement… vous êtes un incident. Je vous félicite.'),
          G('Le formulaire papier de secours est dans l’armoire rouge. Le code, je n’ai pas le droit de vous le donner. Il est affiché quelque part, « pour la sensibilisation ».'),
        ],
        effects: [flag('praAccepted'), gauge('acronyms', 5), gauge('compliance', 4)],
        next: 'menu',
      },
      paper: {
        redirect: [{ if: notSet('praAccepted'), to: 'paper_refused' }],
        lines: [
          G('Un ticket papier ! Je n’en avais pas vu depuis la migration de 2014.'),
          G('Je le saisis… Catégorie : « Autre ». Sous-catégorie : « Autre (autre) ».'),
          G('Votre ticket est bien pris en charge.'),
          E('Donc mon problème est résolu ?', 'satisfied'),
          G('Non, mais il dispose désormais d’un identifiant.'),
          E('…', 'weary'),
          G('Avant d’activer quoi que ce soit : formation cybersécurité obligatoire. Sur le poste de formation, à droite. Votre compte marche en mode dégradé, ça suffira.'),
        ],
        effects: [take('ticket_paper_filled'), flag('itTicketDone'), stat('validations'), ach('first_ticket'), gauge('compliance', 5)],
        next: 'end',
      },
      paper_refused: {
        lines: [
          G('Un ticket papier ? Ce n’est valable qu’en procédure dégradée, en cas de panne du SI.'),
          G('Le SI n’est pas en panne. Il est juste… indisponible pour vous. Si vous me prouviez que vous êtes officiellement en panne, ce serait différent.'),
        ],
        next: 'menu',
      },
      pen: {
        lines: [
          G('Avec un stylo. J’en avais un : il est attaché au comptoir par une chaînette depuis 2016.'),
          G('Le formulaire dit « au stylo ou à défaut au crayon ». Le formulaire pense à tout. Vous n’auriez pas un crayon dans votre bureau ?'),
        ],
        next: 'menu',
      },
      code: {
        lines: [G('Je n’ai pas le droit de le donner. Il est affiché quelque part, pour la sensibilisation.'), G('C’est ça, la cybersécurité : tout le monde sait, personne ne dit.')],
        next: 'menu',
      },
      need_cyber: {
        lines: [G('La formation cybersécurité, sur le poste de droite. Quatre questions. Personne n’a jamais échoué. Personne ne l’a jamais finie non plus, remarquez.')],
        next: 'end',
      },
      reward: {
        lines: [
          G('Formation validée ! Bravo, vous êtes officiellement vigilant.'),
          G('Votre badge sera activé sous 3 à 5 jours ouvrés. En attendant : un badge temporaire. Et votre ticket, imprimé. Gardez-le, il fait foi.'),
          G('Pour sortir du bâtiment, par contre, il vous faudra l’autorisation de sortie B-42. Le vigile du hall vous expliquera. Il explique très bien. Il a l’habitude.'),
        ],
        effects: [give('badge_temp'), give('it_ticket'), flag('gotBadgeTemp'), gauge('compliance', 3), notify('Badge temporaire : open space, RH et ascenseurs accessibles.')],
        next: 'end',
      },
      after: {
        lines: [G('Votre ticket suit son cours. Je suis là si besoin. Avec un ticket.')],
        choices: [
          { text: 'Mon ticket avance ?', next: 'after_ticket' },
          { text: 'C’est quoi, ce ticket JIRA de 2019 ?', once: true, next: 'after_jira' },
          { text: 'Merci pour tout, Gérard.', once: true, next: 'after_thanks' },
          { text: 'À plus tard.', next: 'end' },
        ],
      },
      after_ticket: { lines: [G('Votre ticket est en cours. Il est actuellement en cours de cours.')], next: 'after' },
      after_jira: {
        lines: [
          G('La machine à café du 3e. Elle ne sert que du décaféiné. La réparation a été validée en 2020, mais il faut valider la validation.'),
          G('On attend le comité. Le comité attend un café.'),
        ],
        effects: [flag('egg_jira'), counter('easterEggs')],
        next: 'after',
      },
      after_thanks: {
        lines: [G('Merci à vous. Vous êtes mon premier ticket papier depuis dix ans. Je vais l’encadrer. Enfin, le scanner, puis l’encadrer.')],
        effects: [gauge('pragmatism', 1)],
        next: 'after',
      },
    },
  },

  dsi_binders: {
    id: 'dsi_binders',
    npc: 'eric',
    start: 'start',
    nodes: {
      start: {
        lines: [N('Une étagère de classeurs. Lequel consulter ?')],
        choices: [
          { text: '« Procédures 2014 — tome 1/9 »', next: 'proc' },
          { text: '« PRA — Plan de Reprise d’Activité »', next: 'pra' },
          { text: '« Comptes rendus des COPIL 2017 »', next: 'copil' },
          { text: '« Simplification »', next: 'simpl' },
          { text: 'Reposer les classeurs.', next: 'end' },
        ],
      },
      proc: { lines: [E('Le tome 1 renvoie au tome 9 pour les cas particuliers. Le tome 9 renvoie au tome 1 pour les cas généraux. Élégant.', 'confused')], effects: [stat('documentsExamined')], next: 'start' },
      pra: {
        lines: [
          E('« PRA-7 — Mode dégradé utilisateur. »'),
          E('« Tout collaborateur dans l’impossibilité d’accéder au SI est réputé en situation de panne. Il peut alors remplir le formulaire papier de secours, disponible dans l’armoire de secours de la DSI. »'),
          E('Je suis donc… officiellement en panne. C’est la meilleure nouvelle de la journée.', 'satisfied'),
        ],
        effects: [flag('knowsPRA'), stat('documentsExamined'), ach('archivist'), gauge('acronyms', 3)],
        next: 'start',
      },
      copil: {
        lines: [E('« Point 1 : définir l’ordre du jour. Point 2 : reporter le point 1. Décision : prochain COPIL. »'), E('Ils ont tenu ce rythme pendant toute l’année 2017. Admirable endurance.')],
        effects: [stat('documentsExamined'), gauge('meetingTolerance', 2)],
        next: 'start',
      },
      simpl: {
        lines: [E('Un classeur « Simplification ». Vide.'), E('Mais l’étiquette est plastifiée, et il y a un sommaire en 42 points.', 'weary')],
        effects: [stat('documentsExamined'), flag('heard42')],
        next: 'start',
      },
    },
  },

  // ---------------------------------------------------------------- OPEN SPACE
  printer_menu: {
    id: 'printer_menu',
    npc: 'eric',
    start: 'start',
    nodes: {
      start: {
        lines: [N('« Impression sécurisée — badge reconnu. Documents en attente : »')],
        choices: [
          { text: 'Formulaire B-42 — Demande d’autorisation de sortie (modèle)', if: not(had('b42')), next: 'b42' },
          { text: 'NOTE_REORGANISATION_v3_NE_PAS_DIFFUSER.pdf', if: not(had('reorg_note')), next: 'note' },
          { text: 'FINAL_V12_DEFINITIF_BIS.xlsx (Bruno)', if: not(had('excel_chart')), next: 'xls' },
          { text: 'Industrialisation_du_processus_d_agilite.pptx — 87 pages', once: true, next: 'agile' },
          { text: 'Quitter l’imprimante.', next: 'end' },
        ],
      },
      b42: {
        lines: [E('Le formulaire de sortie ! Imprimé en un exemplaire, sur papier recyclé, cases obligatoires en couleur.', 'satisfied')],
        effects: [sfx('printer'), give('b42')],
        next: 'start',
      },
      note: {
        lines: [E('« Ne pas diffuser », donc imprimée en quarante exemplaires. J’en prends un. Pour ne pas la diffuser.')],
        effects: [sfx('printer'), give('reorg_note'), stat('documentsExamined')],
        next: 'start',
      },
      xls: {
        lines: [E('Un graphique Excel. Ce n’est pas à moi, mais c’est le seul graphique du bâtiment qui montre quelque chose.')],
        effects: [sfx('printer'), give('excel_chart')],
        next: 'start',
      },
      agile: {
        lines: [E('87 pages sur l’industrialisation de l’agilité. J’annule l’impression.'), E('Une forêt vient d’être sauvée. Personne ne le saura.', 'satisfied')],
        effects: [stat('initiatives'), counter('easterEggs'), flag('egg_agility'), gauge('entrepreneurship', 2)],
        next: 'start',
      },
    },
  },

  meeting: {
    id: 'meeting',
    npc: 'participants',
    start: 'start',
    nodes: {
      start: {
        redirect: [{ if: { counter: 'talk:meeting', gte: 2 }, to: 'again' }],
        lines: [
          N('Vous entrez. Huit personnes, un écran, un ordre du jour de trois pages.'),
          PA('Ah, bienvenue ! On fait un tour de table. Vous pouvez vous présenter ? En 30 secondes : on a prévu 45 minutes.'),
        ],
        choices: [
          { text: 'Éric, nouvel arrivant. Je cherche juste à sortir du bâtiment.', next: 'intro_exit' },
          { text: 'Je propose qu’on décide maintenant et qu’on finisse en avance.', next: 'intro_decide' },
        ],
      },
      intro_exit: {
        lines: [PA('Passionnant. Qui porte le sujet ? … Personne ? On crée un groupe de travail.')],
        next: 'mid',
      },
      intro_decide: {
        lines: [N('Silence. Quelqu’un tousse. Un écran se met en veille par solidarité.'), PA('Quelqu’un propose de planifier une réunion pour discuter de cette proposition. Adopté à l’unanimité.')],
        effects: [stat('initiatives'), gauge('compliance', -3), gauge('entrepreneurship', 2)],
        next: 'mid',
      },
      mid: {
        lines: [
          PA('Point suivant : la réorganisation. Depuis lundi, le Pôle Transformation est fusionné avec la Simplification.'),
          PA('C’est Philippe qui a le pôle en direct, en hiérarchique. Bruno reste en transverse. Hélène part sur le programme Ambition 2030.'),
          E('(Note pour moi-même : Philippe, hiérarchique. Bruno, transverse. Hélène, ailleurs.)'),
          PA('Bon, on n’a pas eu le temps de tout voir. On se refait un point la semaine prochaine pour finir ce point.'),
        ],
        effects: [flag('clueMeeting'), stat('meetings'), time(30), gauge('meetingTolerance', 15), gauge('compliance', 3), ach('meeting_survivor')],
        next: 'end',
      },
      again: {
        lines: [
          PA('Ah, re-bienvenue ! Nous en sommes au point 1 : valider le compte rendu de la précédente réunion. Celle où vous étiez.'),
          E('Cette réunion aurait pu être un mail.', 'weary'),
          PA('Excellente idée ! Organisons une réunion pour en parler.'),
        ],
        effects: [stat('meetings'), time(20), gauge('meetingTolerance', 10), ach('could_be_email')],
        next: 'end',
      },
    },
  },

  sophie: {
    id: 'sophie',
    npc: 'sophie',
    start: 'start',
    nodes: {
      start: {
        redirect: [
          { if: all(isSet('offerMugIntent'), has('mug'), not(had('stamp'))), to: 'mug_offer' },
          { if: { counter: 'talk:sophie', gte: 2 }, to: 'menu' },
        ],
        lines: [S('Sophie, gouvernance. Je connais tous les processus. Y compris ceux qui encadrent la création de nouveaux processus.')],
        next: 'menu',
      },
      menu: {
        choices: [
          { text: 'Qui peut signer une autorisation de sortie ?', next: 'who' },
          { text: 'Vous auriez un tampon de validation ?', if: not(had('stamp')), next: 'stamp' },
          { text: 'Je vous offre cette tasse « J’aime les réunions ».', if: all(has('mug'), not(had('stamp'))), next: 'mug_offer' },
          { text: 'Je voudrais être inscrit au CODIR.', if: notSet('codirScheduled'), next: 'codir_check' },
          { text: 'Je pense qu’on pourrait simplifier tout ça.', once: true, next: 'simplify' },
          { text: 'Comment crée-t-on un nouveau processus ?', once: true, next: 'process' },
          { text: 'Merci, à plus tard.', next: 'end' },
        ],
      },
      who: {
        lines: [
          S('Note NG-12, article 3 : l’autorisation est visée par le responsable HIÉRARCHIQUE du pôle de rattachement en vigueur.'),
          S('Pas le fonctionnel. Pas l’ancien responsable. Pas le consultant. Et l’organigramme mural est périmé, évidemment.'),
        ],
        effects: [flag('clueSophie'), gauge('acronyms', 2)],
        next: 'menu',
      },
      stamp: {
        lines: [
          S('Le tampon ne se prête pas. Il se mérite.'),
          S('Je ne le confie qu’aux personnes qui partagent nos valeurs. Celles qui aiment vraiment les réunions, par exemple.'),
        ],
        effects: [flag('askedStamp')],
        next: 'menu',
      },
      mug_offer: {
        lines: [
          S('Oh ! L’édition 2019 ! Celle du séminaire « Réunions & Bienveillance » ! Je la cherchais depuis cinq ans.'),
          S('Vous partagez nos valeurs, je le vois maintenant. Je vous confie le tampon. Une utilisation. Je compte.'),
        ],
        effects: [take('mug'), give('stamp'), flag('offerMugIntent', false), gauge('compliance', 5), ach('diplomat')],
        next: 'menu',
      },
      codir_check: {
        redirect: [{ if: all(has('b42_stamped'), has('signature'), has('hr_cert')), to: 'codir_ok' }],
        lines: [
          S('Un dossier CODIR comprend trois pièces : le formulaire B-42 rempli et tamponné, le visa de votre responsable hiérarchique, et le certificat RH de compatibilité.'),
          S('Sans ça, vous n’êtes pas à l’ordre du jour. Vous êtes à l’ordre de la nuit.'),
        ],
        effects: [flag('knowsCodirReqs')],
        next: 'menu',
      },
      codir_ok: {
        lines: [
          S('B-42 tamponné… visa N+1… certificat RH… Le dossier est complet. C’est rare. C’est presque suspect.'),
          S('Je vous inscris au CODIR extraordinaire de 18 h 30. Salle du Conseil, au bout du couloir.'),
          S('Prévoyez un support. Projeté. Avec une télécommande.'),
        ],
        effects: [flag('codirScheduled'), flag('knowsCodirReqs'), stat('validations'), notify('Inscrit au CODIR extraordinaire — Salle du Conseil.')],
        next: 'end',
      },
      simplify: {
        lines: [
          S('Excellente idée. J’ouvre immédiatement un processus de simplification.'),
          S('Il comporte actuellement 42 étapes. Étape 1 : formaliser l’expression du besoin de simplification.'),
        ],
        effects: [stat('initiatives'), gauge('compliance', -2), flag('heard42')],
        next: 'menu',
      },
      process: {
        lines: [
          S('Il faut suivre le processus de création de processus : le P-0.'),
          S('Le P-0 a lui-même été créé via le P-0. Personne ne sait comment. C’est notre mystère fondateur.'),
        ],
        effects: [gauge('acronyms', 3)],
        next: 'menu',
      },
    },
  },

  bruno: {
    id: 'bruno',
    npc: 'bruno',
    start: 'start',
    nodes: {
      start: {
        redirect: [{ if: { counter: 'talk:bruno', gte: 2 }, to: 'menu' }],
        lines: [B('Bonjour ! Bruno, manager transverse du Pôle Simplification & Transformation. Je coordonne tout, je ne décide de rien. C’est très reposant.')],
        next: 'menu',
      },
      menu: {
        choices: [
          { text: 'Pouvez-vous signer mon autorisation de sortie ?', next: 'sign' },
          { text: 'Qui dirige votre pôle, hiérarchiquement ?', next: 'who' },
          { text: 'Un conseil pour présenter au CODIR ?', next: 'codir' },
          { text: 'Ça ne vous frustre pas, de ne rien décider ?', once: true, next: 'frustr' },
          { text: 'C’est votre graphique, FINAL_V12_DEFINITIF_BIS ?', if: had('excel_chart'), once: true, next: 'xls' },
          { text: 'À plus tard.', next: 'end' },
        ],
      },
      sign: {
        lines: [
          B('Moi ? Je suis fonctionnel, pas hiérarchique. Je peux vous encourager à sortir. Avec beaucoup de conviction.'),
          B('Allez-y ! Sortez ! … Voilà. C’est tout ce que je peux faire.'),
        ],
        effects: [flag('clueBruno')],
        next: 'menu',
      },
      who: {
        lines: [
          B('Depuis la réorganisation de lundi ? C’est dans la note de réorganisation. Je ne l’ai pas lue : je l’ai coordonnée.'),
          B('Elle traîne sûrement dans l’imprimante. Tout finit dans l’imprimante.'),
        ],
        effects: [flag('clueBrunoNote')],
        next: 'menu',
      },
      codir: {
        lines: [
          B('Ne soyez jamais clair. Un graphique lisible, c’est un aveu de simplicité.'),
          B('Ajoutez des axes. Des flèches. Le mot « structurel ». Un crayon suffit, si on a du talent.'),
        ],
        effects: [flag('clueChart')],
        next: 'menu',
      },
      frustr: {
        lines: [B('Au début. Puis j’ai compris : si je ne décide rien, je ne me trompe jamais. J’ai le meilleur taux de réussite du Groupe.')],
        effects: [gauge('pragmatism', -1)],
        next: 'menu',
      },
      xls: {
        lines: [B('Gardez-le. J’en suis à la V13. La V14 sera la définitive. Comme la V12, d’ailleurs.')],
        next: 'menu',
      },
    },
  },

  marc: {
    id: 'marc',
    npc: 'marc',
    start: 'start',
    nodes: {
      start: {
        redirect: [{ if: { counter: 'talk:marc', gte: 2 }, to: 'menu' }],
        lines: [M('Marc, cabinet Stratégie & Alignement. Avant de vous dire bonjour, je vous propose une étude préalable sur l’opportunité de vous dire bonjour.')],
        next: 'menu',
      },
      menu: {
        choices: [
          { text: 'Pouvez-vous m’aider à sortir du bâtiment ?', next: 'study' },
          { text: 'J’aurais besoin d’un PowerPoint pour le CODIR.', if: not(had('ppt')), next: 'ppt' },
          { text: 'Qui signe les autorisations, selon vous ?', next: 'who' },
          { text: 'Combien coûte cette conversation ?', once: true, next: 'cost' },
          { text: 'Vous auriez un conseil gratuit ?', once: true, next: 'free' },
          { text: 'Au revoir, Marc.', next: 'end' },
        ],
      },
      study: {
        lines: [
          M('Bien sûr. Je vous propose une étude préalable de six semaines pour analyser les causes de votre impossibilité de sortir.'),
          M('Livrable : un PowerPoint de 80 slides, dont 12 de méthodologie et 3 de recommandations que personne n’appliquera.'),
          E('(Une étude facturée sur l’impossibilité de sortir… L’idée est absurde. Je la garde dans un coin.)', 'confused'),
        ],
        effects: [flag('marcStudy'), gauge('acronyms', 2)],
        next: 'menu',
      },
      ppt: {
        lines: [
          M('J’ai un template. 47 slides de disclaimers, un sommaire, une slide « Questions ? ». Il ne manque que le fond.'),
          M('Le fond, c’est accessoire. Cadeau. Enfin, ce sera dans la facture du trimestre.'),
        ],
        effects: [give('ppt')],
        next: 'menu',
      },
      who: {
        lines: [M('D’après mon benchmark, dans 73 % des organisations, c’est le N+1 hiérarchique. Dans les 27 % restantes, c’est aussi le N+1, mais il ne le sait pas encore.')],
        next: 'menu',
      },
      cost: { lines: [M('Les deux premières minutes sont offertes. Nous en sommes à quatre.')], effects: [time(2)], next: 'menu' },
      free: {
        lines: [M('Un conseil gratuit n’a aucune valeur. C’est la première chose qu’on apprend au cabinet. La deuxième, c’est la facturation.')],
        next: 'menu',
      },
    },
  },

  philippe: {
    id: 'philippe',
    npc: 'philippe',
    start: 'start',
    nodes: {
      start: {
        redirect: [
          { if: had('signature'), to: 'after' },
          { if: { counter: 'talk:philippe', gte: 2 }, to: 'menu' },
        ],
        lines: [
          P('Philippe, Directeur de la Simplification. 47 personnes chargées de réduire la complexité.'),
          P('Nous recrutons trois personnes de plus pour piloter la réduction des effectifs de la simplification.'),
        ],
        next: 'menu',
      },
      menu: {
        choices: [
          { text: 'Pouvez-vous signer mon autorisation de sortie ?', if: not(had('signature')), next: 'sign_check' },
          { text: 'Comment simplifiez-vous les choses ?', once: true, next: 'how' },
          { text: 'Vous dirigez le Pôle Simplification & Transformation ?', once: true, next: 'pole' },
          { text: 'Au revoir.', next: 'end' },
        ],
      },
      sign_check: {
        redirect: [{ if: has('orgchart_fixed'), to: 'sign_ok' }],
        lines: [
          P('Prouvez-moi que je suis votre responsable hiérarchique. Depuis la réorganisation, je ne suis plus sûr de rien. Ni de mon périmètre, ni de mon bureau.'),
          P('Un organigramme à jour, par exemple. S’il en existe un. Ce serait une première.'),
        ],
        effects: [flag('cluePhilippe')],
        next: 'menu',
      },
      sign_ok: {
        lines: [
          P('Un organigramme corrigé… au crayon… qui démontre que, depuis lundi, je suis votre N+1 hiérarchique.'),
          P('Je l’ignorais. J’en suis ravi. Je crois.'),
          P('Je signe le visa N+1. Sur feuillet séparé : c’est plus simple. Il y a une procédure pour ça.'),
        ],
        effects: [give('signature'), stat('validations'), gauge('compliance', 5), ach('chain_of_command')],
        next: 'end',
      },
      how: {
        lines: [
          P('Nous avons un processus de simplification en 42 étapes. L’étape 1 consiste à simplifier les 41 autres.'),
          P('Nous y travaillons depuis 2019. Nous en sommes à l’étape 1.'),
        ],
        effects: [flag('heard42'), ach('simplification')],
        next: 'menu',
      },
      pole: {
        lines: [
          P('Je dirige la Direction de la Simplification. Pour le reste, une note de réorganisation est sortie lundi.'),
          P('Je ne l’ai pas encore lue : elle est trop longue. Nous allons la simplifier.'),
        ],
        next: 'menu',
      },
      after: {
        lines: [P('Vous avez ma signature. Ne la perdez pas : je ne saurais pas la refaire. Elle est illisible, même pour moi.')],
        next: 'menu',
      },
    },
  },

  // ---------------------------------------------------------------- RH
  isabelle: {
    id: 'isabelle',
    npc: 'isabelle',
    start: 'start',
    nodes: {
      start: {
        redirect: [
          { if: all(notHas('it_ticket'), notSet('hrDiagnosed')), to: 'no_file' },
          { if: notSet('hrDiagnosed'), to: 'diagnose' },
          { if: notSet('hrTrainingDone'), to: 'go_training' },
          { if: not(had('hr_cert')), to: 'certify' },
        ],
        next: 'after',
      },
      no_file: {
        lines: [
          I('Bonjour ! Isabelle, RH. Vous avez un problème ? Nous avons une formation.'),
          I('Mais je ne trouve pas votre dossier. Sans compte activé, vous n’existez pas encore tout à fait.'),
          I('Revenez avec votre ticket IT : chez nous, il fait office d’acte de naissance.'),
        ],
        next: 'end',
      },
      diagnose: {
        lines: [
          I('Isabelle, Ressources Humaines. Bienvenue ! Votre ticket IT ? Parfait, votre dossier existe.'),
          I('Voyons votre profil… Oh. Oh là là.'),
          I('Notre outil a relevé des comportements incompatibles avec votre nouvel environnement :'),
          I('Prise de décision spontanée. Recherche de simplicité. Utilisation excessive du bon sens.'),
          I('Réunions de moins de 30 minutes. Et… responsabilisation directe des équipes.'),
          E('Ce sont des défauts ?', 'surprised'),
          I('Ici, ce sont des signaux faibles. Très forts.'),
          I('Rien de grave ! Un module de réadaptation, sur le poste au fond, et vous serez certifié compatible. Nathalie peut vous coacher.'),
        ],
        effects: [flag('hrDiagnosed'), ach('weak_signals'), gauge('entrepreneurship', 2)],
        next: 'end',
      },
      go_training: {
        lines: [I('Le module de réadaptation vous attend sur le poste au fond. Si vous bloquez, Nathalie a une méthode. Elle a toujours une méthode.')],
        next: 'end',
      },
      certify: {
        redirect: [{ if: { counter: 'quizWrong:hr_quiz', lte: 0 }, to: 'cert_perfect' }],
        next: 'cert_give',
      },
      cert_perfect: {
        lines: [I('Module validé… sans aucune erreur ? C’est la première fois. Je suis émue. Et un peu inquiète.')],
        effects: [ach('zero_initiative')],
        next: 'cert_give',
      },
      cert_give: {
        lines: [
          I('Je vous délivre votre certificat de réadaptation corporate. Félicitations !'),
          I('Encadrez-le. Ou mieux : scannez-le, puis imprimez le scan.'),
        ],
        effects: [give('hr_cert'), stat('validations'), gauge('compliance', 8), gauge('entrepreneurship', -8), ach('full_alignment')],
        next: 'end',
      },
      after: {
        lines: [I('Alors, cette nouvelle vie ? Besoin d’une formation ?')],
        choices: [
          { text: 'Et si un problème ne se résout pas par une formation ?', once: true, next: 'a1' },
          { text: 'Il existe une formation pour sortir du bâtiment ?', once: true, next: 'a2' },
          { text: 'Combien de formations avez-vous suivies, vous ?', once: true, next: 'a3' },
          { text: 'Au revoir, Isabelle.', next: 'end' },
        ],
      },
      a1: { lines: [I('Alors c’est qu’il faut une formation à la résolution de problèmes. Elle dure trois jours. Le problème, lui, attendra.')], next: 'after' },
      a2: { lines: [I('Oui ! « Mobilités et transitions ». Elle se déroule ici, de 18 h à 21 h.'), E('…', 'weary')], next: 'after' },
      a3: { lines: [I('Cent douze. Dont onze sur la gestion du temps. Je n’ai plus le temps d’en suivre d’autres.')], next: 'after' },
    },
  },

  nathalie: {
    id: 'nathalie',
    npc: 'nathalie',
    start: 'start',
    nodes: {
      start: {
        redirect: [{ if: { counter: 'talk:nathalie', gte: 2 }, to: 'menu' }],
        lines: [NA('Nathalie, conduite du changement. Vous êtes à l’étape 2 de la courbe du deuil : le déni. C’est très sain.')],
        next: 'menu',
      },
      menu: {
        choices: [
          { text: 'Comment réussir le module de reformulation ?', next: 'method' },
          { text: 'À quelle étape en êtes-vous, vous ?', once: true, next: 'stage' },
          { text: 'Et si je refuse le changement ?', once: true, next: 'refuse' },
          { text: 'Merci.', next: 'end' },
        ],
      },
      method: {
        lines: [
          NA('C’est simple. Une phrase corporate réussie ne contient jamais trois choses : une date, un responsable, une décision.'),
          NA('Elle peut contenir, en revanche : des parties prenantes, une trajectoire, une démarche, et beaucoup de gouvernance.'),
        ],
        effects: [flag('clueNathalie')],
        next: 'menu',
      },
      stage: { lines: [NA('Étape 4, le marchandage. Depuis 2016. Je négocie avec l’étape 5.')], next: 'menu' },
      refuse: {
        lines: [NA('Alors vous êtes en plein dedans. Le refus, c’est déjà du changement. Je vous facture l’étape.')],
        effects: [gauge('entrepreneurship', 2)],
        next: 'menu',
      },
    },
  },

  // ---------------------------------------------------------------- CODIR
  codir_president: {
    id: 'codir_president',
    npc: 'codir_president',
    start: 'start',
    nodes: {
      start: {
        redirect: [
          { if: isSet('codirDone'), to: 'done' },
          { if: all(has('remote'), any(has('ppt'), has('ppt_full'))), to: 'ready' },
          { if: notHas('remote'), to: 'no_remote' },
        ],
        next: 'no_ppt',
      },
      no_remote: {
        lines: [PR('Nous sommes prêts à vous écouter. Sur support projeté, bien entendu. La télécommande est sur la table. Nous ne sommes pas des sauvages.')],
        next: 'end',
      },
      no_ppt: {
        lines: [PR('Vous n’avez pas de présentation ? Au CODIR, une idée sans slide est une rumeur.'), PR('Un consultant vous aurait fourni un template. Ils en ont toujours un.')],
        next: 'end',
      },
      ready: {
        lines: [PR('Nous vous écoutons. Vous avez sept minutes. Présentez vos pièces dans l’ordre qui vous semble logique.')],
        choices: [
          { text: 'Commencer la présentation.', effects: [flag('codirStarted'), puzzle('codir')], next: 'end' },
          { text: 'Je ne suis pas encore tout à fait prêt.', next: 'end' },
        ],
      },
      done: {
        lines: [PR('La séance est levée. Le vigile vous attend. Il attend tout le monde, mais vous, il vous attend vraiment.')],
        next: 'end',
      },
    },
  },

  codir_offer: {
    id: 'codir_offer',
    npc: 'codir_president',
    start: 'start',
    nodes: {
      start: {
        redirect: [{ if: { counter: 'codirErrors:codir', lte: 0 }, to: 'perfect' }],
        next: 'offer',
      },
      perfect: {
        lines: [L('codir_risk', 'Aucune objection supplémentaire. Aucune. Je n’ai jamais vu ça. C’est… risqué.')],
        effects: [ach('flawless_codir')],
        next: 'offer',
      },
      offer: {
        lines: [
          PR('Votre dossier est d’une conformité exemplaire. Le CODIR s’interroge.'),
          L('codir_strategy', 'Nous envisageons de créer une Direction de la Sortie du Bâtiment. Rattachée à la Simplification. Avec un comité de pilotage.'),
          PR('Monsieur Mevellec, voulez-vous la diriger ?'),
        ],
        choices: [
          { text: 'J’accepte. Il me faudra 12 ETP, un COPIL mensuel et une charte graphique.', effects: [gauge('compliance', 10), ending('director')], next: 'end' },
          { text: 'Non merci. Je voudrais juste rentrer chez moi.', next: 'decline' },
        ],
      },
      decline: {
        lines: [
          PR('Quelle modestie. Le CODIR prend acte. La séance est levée.'),
          L('codir_daf', 'Nous sommes en avance sur notre retard. Notez-le.'),
        ],
        effects: [gauge('entrepreneurship', 3), flag('card:ch6'), chapter('ch6'), notify('Direction le hall : le vigile vous attend.')],
        next: 'end',
      },
    },
  },

  // ---------------------------------------------------------------- HALL
  vigile: {
    id: 'vigile',
    npc: 'vigile',
    start: 'start',
    nodes: {
      start: {
        redirect: [
          { if: isSet('exitValidated'), to: 'validated' },
          { if: has('exit_auth'), to: 'auth' },
          { if: isSet('knowsExitReqs'), to: 'menu' },
        ],
        lines: [
          V('Bonsoir. Sortie ? Il me faut l’autorisation de sortie B-42, validée par le CODIR. Sans ça, le portique reste rouge.'),
          V('Moi, je n’y peux rien. Je suis sans doute le seul ici à savoir que c’est absurde. Mais je respecte les consignes.'),
        ],
        effects: [flag('knowsExitReqs')],
        next: 'menu',
      },
      menu: {
        choices: [
          { text: 'Comment on obtient cette B-42 ?', next: 'how' },
          { text: 'Et si je sautais le portique ?', once: true, next: 'jump' },
          { text: 'Ça fait longtemps que vous êtes là ?', once: true, next: 'long' },
          { text: 'Vous trouvez ça normal, tout ça ?', once: true, next: 'normal' },
          { text: 'Voici mon autorisation de sortie.', if: has('exit_auth'), next: 'auth' },
          { text: 'Bonne soirée.', next: 'end' },
        ],
      },
      how: {
        lines: [
          V('Le formulaire s’imprime sur n’importe quelle imprimante, avec un badge. Il faut le remplir, le faire tamponner par la gouvernance…'),
          V('… le faire viser par votre N+1, avoir le certificat RH, et passer en CODIR. C’est Sophie qui gère l’ordre du jour.'),
          V('Moi, la première fois, j’ai mis trois ans à sortir. Aujourd’hui, je dors ici. C’est plus simple.'),
        ],
        effects: [flag('knowsB42')],
        next: 'menu',
      },
      jump: { lines: [V('Vous pourriez. Mais vous êtes nouveau, et je suis rapide.')], effects: [gauge('entrepreneurship', 1)], next: 'menu' },
      long: { lines: [V('Douze ans. J’ai vu passer quatre réorganisations, deux logos et un projet de simplification des portiques. Les portiques ont gagné.')], next: 'menu' },
      normal: { lines: [V('Normal, non. Habituel, oui. Ici, on confond souvent les deux.')], effects: [gauge('pragmatism', 2)], next: 'menu' },
      auth: {
        lines: [
          V('Autorisation B-42… tamponnée… visa N+1… validée en CODIR extraordinaire.'),
          V('Monsieur Mevellec. Toutes mes félicitations. Vous êtes le premier ce trimestre.'),
          V('Je déverrouille. Allez-y, badgez. Le portique est d’accord, maintenant.'),
        ],
        effects: [take('exit_auth'), flag('exitValidated'), stat('validations'), sfx('badge_ok'), anim('gates_green')],
        next: 'end',
      },
      validated: { lines: [V('Allez-y ! Avant que quelqu’un convoque une réunion.')], next: 'end' },
    },
  },

  exit_sequence: {
    id: 'exit_sequence',
    npc: 'eric',
    start: 'start',
    nodes: {
      start: {
        lines: [N('Éric badge. Le portique devient vert. Les portes vitrées s’ouvrent dans un souffle.'), E('Ça y est. La liberté.', 'satisfied')],
        effects: [flag('gatesCrossed'), sfx('badge_ok'), music('triumph'), anim('walk_out'), checkpoint('Devant les portes du hall'), sfx('teams')],
        next: 'notif',
      },
      notif: {
        lines: [N('Au moment où il franchit le seuil, une notification Teams retentit.'), B('Salut Éric, tu as deux minutes ?')],
        choices: [
          { text: 'Ignorer la notification et franchir la porte.', effects: [ending('freedom')], next: 'end' },
          { text: 'Bien sûr ! Je te propose qu’on en parle en réunion. 19 h, ça te va ?', if: gte('compliance', 40), effects: [stat('meetings'), ending('perfect_corporate')], next: 'end' },
          { text: 'Oui, vas-y, j’ai deux minutes.', next: 'loop' },
          { text: 'Je peux te proposer une étude préalable. Six semaines, facturée en jours-homme.', if: isSet('marcStudy'), effects: [ending('consultant')], next: 'end' },
          { text: '[Coller le sticker Dreev sur le badge] Désolé Bruno, j’ai une startup à lancer.', if: has('sticker'), effects: [stat('initiatives'), ending('back_to_roots')], next: 'end' },
        ],
      },
      loop: {
        lines: [
          B('Super ! Philippe voudrait que tu reprennes la simplification des processus de sortie. Il y a 312 demandes en attente.'),
          B('Tu commences maintenant ? Ton bureau est au 3e. Tu connais le chemin.'),
        ],
        effects: [ending('infinite_loop')],
        next: 'end',
      },
    },
  },

  emergency_choice: {
    id: 'emergency_choice',
    npc: 'eric',
    start: 'start',
    nodes: {
      start: {
        lines: [E('L’escalier B. Pas de portique, pas de vigile, pas de CODIR. Juste une porte, et la nuit.'), E('Si je pousse cette barre, je refuse le processus. Pour de bon.')],
        choices: [
          { text: 'Pousser la barre. Le processus, c’est pour les autres.', effects: [stat('initiatives'), sfx('door_bar'), gauge('compliance', -20), ending('rebel')], next: 'end' },
          { text: 'Non. Je vais faire les choses dans les règles. Enfin… presque.', effects: [gauge('compliance', 2)], next: 'end' },
        ],
      },
    },
  },
};
