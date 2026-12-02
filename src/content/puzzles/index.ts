import type { PuzzleDef } from '../../types';
import { ach, checkpoint, dialogue, flag, gauge, give, stat, take, time, notify } from '../dsl';
import { bureauPhone } from '../rooms/bureau';
import { dsiCabinet } from '../rooms/dsi';

export const puzzles: Record<string, PuzzleDef> = {
  phone_bureau: bureauPhone,
  cabinet_code: dsiCabinet,

  cyber_quiz: {
    type: 'quiz',
    id: 'cyber_quiz',
    title: 'Formation cybersécurité obligatoire',
    host: 'gerard',
    intro: 'Module « Cyber-vigilance au quotidien » — 4 questions. Durée estimée : 45 minutes. Durée réelle : 2 minutes.',
    questions: [
      {
        prompt: 'Vous recevez un mail : « URGENT — le CODIR a besoin de votre mot de passe pour valider votre sortie ». Que faites-vous ?',
        answers: [
          { text: 'Je réponds avec mon mot de passe : le CODIR est prioritaire.', feedback: 'Le CODIR ne demande jamais de mot de passe. Il demande des slides.' },
          { text: 'Je transfère le mail à toute l’équipe pour avis.', feedback: 'Vous venez de créer une réunion. Et une fuite.' },
          { text: 'Je le signale au support avec le bouton « Signaler ».', correct: true, feedback: 'Excellent réflexe. Le signalement générera un ticket. Qui générera un signalement.' },
        ],
      },
      {
        prompt: 'Quel est un bon mot de passe ?',
        answers: [
          { text: '« Edf2024! »', feedback: 'Trop proche du nom de l’entreprise. Et de l’année. Et du mot de passe de Bruno.' },
          { text: 'Trois mots aléatoires, longs, gérés par un gestionnaire de mots de passe.', correct: true, feedback: 'Correct. Exemple à ne pas utiliser : « Comité-Parapluie-Validation ».' },
          { text: 'Le même partout, c’est plus simple.', feedback: 'La simplicité n’est pas une valeur reconnue par ce module.' },
        ],
      },
      {
        prompt: 'Un inconnu sans badge vous suit pour franchir une porte sécurisée.',
        answers: [
          { text: 'Je lui tiens la porte, c’est poli.', feedback: 'C’est poli. C’est aussi du « talonnage ». La politesse est un vecteur d’attaque.' },
          { text: 'Je lui propose une étude préalable.', feedback: 'Ça, c’est la réponse de Marc.' },
          { text: 'Je l’oriente poliment vers l’accueil pour obtenir un badge.', correct: true, feedback: 'Parfait. Le vigile vous remerciera. Il ne remercie jamais personne.' },
        ],
      },
      {
        prompt: 'Vous trouvez sur le parking une clé USB étiquetée « SALAIRES CODIR ».',
        answers: [
          { text: 'Je la remets à la sécurité sans la brancher.', correct: true, feedback: 'Bravo. La curiosité est un risque cyber. La curiosité salariale aussi.' },
          { text: 'Je la branche pour identifier son propriétaire.', feedback: 'Et vous voilà propriétaire d’un rançongiciel.' },
          { text: 'Je la branche sur le poste de Bruno, au cas où.', feedback: 'Bruno n’a pas l’autorité hiérarchique nécessaire pour être piraté.' },
        ],
      },
    ],
    onWrong: [gauge('compliance', -1)],
    onSolve: [flag('cyberDone'), gauge('compliance', 6), gauge('acronyms', 4), ach('cyber_aware'), notify('Formation validée. Retournez voir Gérard.')],
    outro: '« Félicitations ! Vous êtes désormais certifié cyber-vigilant pour 12 mois. Un rappel vous sera envoyé par mail. Ne cliquez pas dessus. »',
  },

  hr_quiz: {
    type: 'quiz',
    id: 'hr_quiz',
    title: 'Module de réadaptation corporate',
    host: 'isabelle',
    intro: 'Reformulez chaque phrase de startup en langage corporate validé. Astuce de Nathalie : jamais de date, jamais de responsable, jamais de décision.',
    questions: [
      {
        prompt: 'Reformulez :',
        quote: '« On fait ça demain. »',
        answers: [
          { text: '« Nous ferons cela demain. »', feedback: 'Une date ! Et une décision ! Deux infractions en cinq mots.' },
          { text: '« Nous pourrions instruire cette opportunité dans une logique de convergence des parties prenantes. »', correct: true, feedback: 'Parfait : aucune date, aucune décision, beaucoup de parties prenantes.' },
          { text: '« Jean-Luc s’en charge pour mardi. »', feedback: 'Un responsable ET une date. Isabelle a renversé son café.' },
        ],
      },
      {
        prompt: 'Reformulez :',
        quote: '« Ça ne marche pas. »',
        answers: [
          { text: '« C’est cassé, je répare. »', feedback: 'Réparer sans comité : c’est de l’autonomie non encadrée.' },
          { text: '« Échec. On arrête et on pivote. »', feedback: '« Pivoter » est un mot de startup. Le module a émis un bip réprobateur.' },
          { text: '« Nous avons identifié un axe d’amélioration dans la trajectoire opérationnelle. »', correct: true, feedback: 'Superbe. Personne ne saura que ça ne marche pas. Même pas vous.' },
        ],
      },
      {
        prompt: 'Reformulez :',
        quote: '« Qui décide ? »',
        answers: [
          { text: '« Quel est le dispositif de gouvernance associé à cette démarche ? »', correct: true, feedback: 'Excellent. La question est posée, et personne n’aura à y répondre.' },
          { text: '« C’est toi qui décides. »', feedback: 'Désigner un responsable ? Quelle violence.' },
          { text: '« On vote à main levée, maintenant. »', feedback: '« Maintenant » ? Le module est en état de choc.' },
        ],
      },
      {
        prompt: 'Reformulez :',
        quote: '« On a livré en production ce matin. »',
        answers: [
          { text: '« Le déploiement a été réalisé ce matin à 9 h. »', feedback: 'Une heure précise ! Le module vous demande si vous allez bien.' },
          { text: '« Ship it, c’est en prod. »', feedback: 'Le module ne parle pas l’anglais de startup. Seulement l’anglais de consultant.' },
          { text: '« Une première itération a été exposée à un périmètre d’utilisateurs dans une démarche d’apprentissage continu. »', correct: true, feedback: 'Magnifique. On ne sait ni quoi, ni quand, ni pour qui.' },
        ],
      },
      {
        prompt: 'Reformulez :',
        quote: '« Cette réunion aurait pu être un mail. »',
        answers: [
          { text: '« Je propose qu’on remplace cette réunion par un mail. »', feedback: 'Une décision déguisée en proposition. Le module n’est pas dupe.' },
          { text: '« Je quitte la réunion. »', feedback: 'Initiative individuelle détectée. Le signalement est en cours.' },
          { text: '« Je suggère qu’on organise une réunion pour examiner l’opportunité de remplacer certaines réunions par des mails. »', correct: true, feedback: 'Admirable. Une réunion de plus, garantie.' },
        ],
      },
      {
        prompt: 'Reformulez :',
        quote: '« Je m’en occupe. »',
        answers: [
          { text: '« C’est déjà fait. »', feedback: 'Déjà fait ? Sans validation ? Le module envisage d’appeler la sécurité.' },
          { text: '« Je vais porter ce sujet en mode collectif, en lien avec l’ensemble des contributeurs, sous réserve d’arbitrage. »', correct: true, feedback: 'Parfait. Le sujet est porté. Par tout le monde. Donc par personne.' },
          { text: '« Je m’en occupe, seul, d’ici ce soir. »', feedback: 'Seul ? Ce soir ? Sans RACI ? Le module a besoin d’une pause.' },
        ],
      },
    ],
    onWrong: [gauge('entrepreneurship', 1)],
    onSolve: [flag('hrTrainingDone'), gauge('compliance', 8), gauge('acronyms', 8), gauge('entrepreneurship', -6), gauge('pragmatism', -5), notify('Module terminé. Isabelle peut vous certifier.')],
    outro: '« Réadaptation réussie. Votre capacité à ne rien dire avec beaucoup de mots est désormais conforme aux standards du Groupe. »',
  },

  org_chart: {
    type: 'slots',
    id: 'org_chart',
    title: 'Corriger l’organigramme',
    intro:
      'Reconstituez la chaîne hiérarchique à jour, à partir de ce que vous avez appris : votre badge, l’ancien organigramme, la note de réorganisation, et ce qu’ont dit les collègues.',
    slots: [
      { id: 'direction', label: 'Ma direction', options: ['DSI — Systèmes d’information', 'DIO — Innovation Opérationnelle', 'DRH — Ressources humaines'], answer: 'DIO — Innovation Opérationnelle' },
      {
        id: 'pole',
        label: 'Pôle de rattachement à date',
        options: ['Pôle Transformation', 'Pôle Simplification & Transformation', 'Programme « Ambition Alignement 2030 »'],
        answer: 'Pôle Simplification & Transformation',
      },
      { id: 'boss', label: 'Responsable hiérarchique du pôle', options: ['Hélène Vasseur', 'Bruno', 'Philippe', 'Sophie', 'Marc'], answer: 'Philippe' },
    ],
    feedback: {
      'direction:DSI — Systèmes d’information': 'Vous y avez passé une heure, mais vous n’y êtes pas rattaché. Votre badge le dit.',
      'direction:DRH — Ressources humaines': 'La DRH vous accompagne. Elle ne vous héberge pas. Relisez votre badge.',
      'pole:Pôle Transformation': 'Ce pôle n’existe plus depuis lundi : il a fusionné. La note de réorganisation est formelle.',
      'pole:Programme « Ambition Alignement 2030 »': 'Un programme n’est pas un pôle. C’est un état d’esprit. Et c’est là qu’est partie Hélène.',
      'boss:Hélène Vasseur': 'Hélène a rejoint un programme transverse. Elle n’a plus de ligne hiérarchique, seulement des lignes de slides.',
      'boss:Bruno': 'Bruno est manager transverse : fonctionnel. Il coordonne, il ne signe pas. Il l’a dit lui-même, avec fierté.',
      'boss:Sophie': 'Sophie connaît la règle, mais ne l’incarne pas : elle est à la gouvernance.',
      'boss:Marc': 'Marc n’est pas salarié. Il est facturé.',
    },
    genericWrong: 'ce n’est pas cohérent avec les indices recueillis.',
    success: 'DIO → Pôle Simplification & Transformation → Philippe, Directeur de la Simplification (hiérarchique). Bruno : fonctionnel. L’organigramme est enfin exact. C’est sans doute le seul du bâtiment.',
    onSolve: [take('orgchart_old'), give('orgchart_fixed'), gauge('acronyms', 6), gauge('compliance', 4), gauge('pragmatism', 2), ach('transversality')],
  },

  codir: {
    type: 'codir',
    id: 'codir',
    title: 'CODIR extraordinaire — Demande de sortie',
    intro: 'Nous vous écoutons. Commencez par projeter votre support, je vous prie.',
    opening: {
      item: 'ppt_full',
      success: 'La présentation s’affiche. 47 slides de disclaimers défilent. Le CODIR hoche la tête, rassuré par tant de précautions.',
      tooEarly: 'On ne commence pas un CODIR sans support projeté. Une présentation complète, je vous prie. Avec au moins un graphique.',
    },
    steps: [
      {
        id: 'strategy',
        speaker: 'codir_strategy',
        objection: 'Première question : cette sortie est-elle alignée avec la stratégie ?',
        accept: ['ppt_full'],
        success: 'Slide 48 : « Sortir pour mieux revenir ». C’est aligné. C’est même circulaire. J’adore.',
        reactions: {
          orgchart_fixed: 'L’organigramme dit qui, pas pourquoi. La stratégie, c’est le pourquoi. Elle est dans votre support, j’imagine ?',
          sticker: 'Un sticker de startup ? C’est précisément ce qui n’est pas aligné.',
        },
      },
      {
        id: 'roi',
        speaker: 'codir_daf',
        objection: 'Quel est le ROI du départ ?',
        accept: ['chart_enriched'],
        success: 'Quatorze axes, trois courbes, une flèche qui monte. Le ROI est indiscutable, puisque personne ne peut le discuter.',
        reactions: {
          excel_chart: 'Ce graphique est beaucoup trop compréhensible pour un CODIR.',
          ppt_full: 'Le support, nous l’avons vu. Je veux le chiffre. Le graphique, en grand.',
          it_ticket: 'Un ticket n’est pas un ROI. C’est un coût récurrent.',
        },
      },
      {
        id: 'stakeholders',
        speaker: 'codir_president',
        objection: 'Les parties prenantes ont-elles été consultées ?',
        accept: ['orgchart_fixed'],
        success: 'Un organigramme exact, corrigé à la main ! Toutes les parties prenantes y figurent. Même certaines qui ne le savaient pas.',
        reactions: {
          orgchart_old: 'Cet organigramme date de 2021. La moitié des parties prenantes ont été réorganisées depuis.',
          signature: 'Une signature prouve qu’une personne a signé. Pas que toutes ont été consultées.',
        },
      },
      {
        id: 'risks',
        speaker: 'codir_risk',
        objection: 'Quels sont les risques associés ?',
        accept: ['hr_cert'],
        success: 'Risque comportemental certifié maîtrisé par les RH. Le risque résiduel d’initiative est faible. Acceptable.',
        reactions: {
          sticker: 'Un sticker de startup ? C’est précisément le risque.',
          badge_temp: 'Votre badge prouve que vous êtes ici. C’est justement ça, le risque.',
        },
      },
      {
        id: 'followup',
        speaker: 'codir_president',
        objection: 'Un comité de suivi a-t-il été prévu ?',
        accept: ['it_ticket'],
        success: 'Un ticket avec un identifiant ! Le suivi est donc industrialisé. Pas résolu, mais suivi. C’est l’essentiel.',
        reactions: {
          ppt_full: 'Une slide « Prochaines étapes » ne suffit pas. Il faut un dispositif de suivi qui ait un identifiant.',
          hr_cert: 'Le certificat, nous l’avons vu. Je parle de suivi. De numéro. De statut.',
        },
      },
      {
        id: 'pilot',
        speaker: 'codir_daf',
        objection: 'Pourquoi ne pas expérimenter une sortie sur un périmètre pilote ?',
        accept: ['badge_temp'],
        success: 'Un badge temporaire ! La phase pilote a donc déjà commencé. Brillant. Elle est même temporaire.',
        reactions: {
          badge_off: 'Un badge désactivé est un pilote… éteint. Il nous faut un dispositif actif, mais provisoire.',
          sticker: 'Une startup ? Non, un pilote. La nuance est essentielle : un pilote a un badge.',
        },
      },
    ],
    closing: {
      item: 'b42_stamped',
      requires: ['signature'],
      success: 'Le CODIR, après en avoir délibéré pendant un temps raisonnablement déraisonnable, valide la demande de sortie. Voici votre autorisation.',
      tooEarly: 'On ne valide pas avant d’avoir débattu, voyons. Valider d’abord, c’est de la startup.',
      missing: 'Un formulaire sans visa hiérarchique ? Où est la signature de votre N+1 ?',
    },
    extra: [
      {
        speaker: 'codir_risk',
        text: 'Objection supplémentaire : avez-vous mesuré l’impact de votre sortie sur la sortie des autres ?',
        options: [
          { text: 'Non, c’est juste une porte.', reply: '« Juste une porte » ? Il n’y a pas de « juste » ici, monsieur.' },
          { text: 'Oui : un groupe de travail en mesurera les externalités.', correct: true, reply: 'Parfait. « Externalités », c’est un très beau mot.' },
          { text: 'Je sors, et on verra bien.', reply: '« On verra » ? Voilà exactement le problème.' },
        ],
      },
      {
        speaker: 'codir_daf',
        text: 'Objection supplémentaire : votre sortie est-elle budgétée sur l’exercice en cours ?',
        options: [
          { text: 'Ça ne coûte rien de sortir.', reply: 'Rien n’est gratuit. Pas même rien.' },
          { text: 'On peut la passer en note de frais ?', reply: 'Avec un justificatif de sortie. Que vous n’avez pas, puisque vous n’êtes pas sorti.' },
          { text: 'Elle est autofinancée par la réduction de mes heures supplémentaires.', correct: true, reply: 'Une sortie qui crée de la valeur. Je note.' },
        ],
      },
      {
        speaker: 'codir_strategy',
        text: 'Objection supplémentaire : quel est l’acronyme de ce projet ?',
        options: [
          { text: 'SORTIE : Stratégie Opérationnelle de Retour Temporaire Insuffisamment Encadré.', correct: true, reply: 'Superbe. Il faudra une charte graphique.' },
          { text: 'Pas besoin d’acronyme.', reply: 'Pas d’acronyme, pas de projet. Pas de projet, pas de sortie.' },
          { text: 'EXIT.', reply: 'Trop court. Trop anglais. Trop clair.' },
        ],
      },
      {
        speaker: 'codir_president',
        text: 'Objection supplémentaire : n’est-ce pas un peu prématuré ?',
        options: [
          { text: 'Il est déjà presque 19 h.', reply: 'L’heure n’est pas un argument. C’est une donnée.' },
          { text: 'C’est une maturité anticipée, dans une logique de jalons progressifs.', correct: true, reply: '« Jalons progressifs ». J’aime quand on parle comme ça.' },
          { text: 'Non.', reply: 'Une réponse fermée ? En CODIR ?' },
        ],
      },
    ],
    genericWrong: [
      'Je ne vois pas le lien. Et pourtant, je vois des liens partout.',
      'Intéressant, mais hors sujet. Nous adorons le hors sujet, mais pas maintenant.',
      'Ce document ne répond pas à la question. Il répond à une autre question, que personne n’a posée.',
    ],
    onSolve: [
      take('b42_stamped'),
      take('signature'),
      give('exit_auth'),
      flag('codirDone'),
      stat('validations'),
      stat('meetings'),
      time(40),
      gauge('compliance', 10),
      gauge('meetingTolerance', 20),
      ach('codir_master'),
      checkpoint('Fin du CODIR'),
      dialogue('codir_offer'),
    ],
  },
};
