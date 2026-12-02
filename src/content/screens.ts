/**
 * Textes des écrans hors jeu : introduction, crédits, faux formulaire de
 * sortie, enquête parodique, certificat. Contenu séparé du moteur.
 */

export interface IntroSlide {
  illustration: string;
  lines: string[];
  music?: string;
}

export const GAME_TITLE = 'BACK TO CORPORATE SHIT';
export const GAME_SUBTITLE = 'ESCAPE FROM EDF';
export const GAME_EDITION = 'Executive Edition';
export const GAME_SLOGAN = "L'entrée est libre. La sortie est soumise à validation.";

export const INTRO: IntroSlide[] = [
  {
    illustration: 'intro_1',
    music: 'roots',
    lines: [
      "Pendant des années, Éric a vécu dans l'écosystème sauvage des startups.",
      'Là-bas, on décidait autour d’un café. Parfois même avant le café.',
    ],
  },
  {
    illustration: 'intro_2',
    lines: [
      'Les fonctionnalités partaient en production le jour même.',
      'Un comité, c’était trois personnes et un tableau blanc. Le tableau blanc avait voix consultative.',
    ],
  },
  {
    illustration: 'intro_3',
    music: 'elevator',
    lines: [
      'Mais un jour, Éric a décidé de revenir dans un grand groupe.',
      'Premier jour. Badge provisoire. Livret d’accueil de 84 pages. Sourire confiant.',
    ],
  },
  {
    illustration: 'intro_4',
    lines: [
      '17 h 29. Première journée terminée.',
      'Il ne lui reste plus qu’une chose à faire : sortir du bâtiment.',
      'Une simple formalité.',
    ],
  },
];

export const CREDITS: { role: string; names: string[] }[] = [
  { role: 'Héros', names: ['Éric — le seul personnage réel, jouant son propre rôle (sans validation préalable)'] },
  { role: 'Conception, scénario, code', names: ['Une équipe agile de une personne et une IA, en mode startup'] },
  { role: 'Personnages', names: ['Gérard, Sophie, Bruno, Marc, Philippe, Isabelle, Nathalie, Moussa et le CODIR sont entièrement fictifs.', 'Toute ressemblance avec un processus existant serait purement documentée.'] },
  { role: 'Direction artistique', names: ['Placeholders procéduraux en attendant les illustrations définitives (voir docs/ASSET_GENERATION.md)'] },
  { role: 'Musique et bruitages', names: ['Synthèse WebAudio maison, remplaçable par des fichiers'] },
  { role: 'Remerciements', names: ['À tous ceux qui ont un jour rempli un formulaire pour demander un formulaire.', 'Bon retour, Éric.'] },
  { role: 'Avertissement', names: ['Parodie affectueuse. La satire vise les processus, jamais les personnes.'] },
];

export interface QuitField {
  id: string;
  label: string;
  type: 'select' | 'text' | 'checkbox';
  options?: string[];
  placeholder?: string;
}

export const QUIT_FORM = {
  title: 'Formulaire Q-01 — Demande de fermeture de l’application',
  intro: 'Conformément à la note DSI-2022-07, toute fermeture de l’application doit être motivée et validée.',
  fields: [
    { id: 'motive', label: 'Motif de la fermeture', type: 'select', options: ['Fin de journée', 'Réunion imprévue', 'Réunion prévue', 'Besoin de respirer', 'Autre (préciser en annexe B)'] },
    { id: 'manager', label: 'Validateur N+1', type: 'text', placeholder: 'Nom du N+1 (ou de son délégataire)' },
    { id: 'impact', label: 'Impact sur les parties prenantes', type: 'select', options: ['Faible', 'Modéré', 'À évaluer en comité'] },
    { id: 'promise', label: "Je m'engage à revenir dans l'application dans un délai raisonnable", type: 'checkbox' },
  ] as QuitField[],
  pending: 'Demande transmise. Délai de traitement estimé : 3 à 5 jours ouvrés.',
  approved: 'Contre toute attente, votre demande est validée. Vous pouvez fermer l’onglet.',
  achievementHint: 'Un succès a été débloqué pour l’effort.',
};

export interface SurveyQuestion {
  id: string;
  text: string;
  answers: string[];
}

export const SURVEY: { title: string; intro: string; questions: SurveyQuestion[]; outro: string } = {
  title: 'Enquête de satisfaction — Expérience de sortie',
  intro: 'Votre avis compte. Il sera consolidé, présenté en COPIL, puis archivé avec soin.',
  questions: [
    { id: 'q1', text: 'Comment évaluez-vous la fluidité du processus de sortie ?', answers: ['Fluide', 'Visqueux', 'Solide', 'Gazeux'] },
    { id: 'q2', text: 'Recommanderiez-vous ce bâtiment à un ami ?', answers: ['Oui', 'Non', 'Après validation de mon N+1'] },
    { id: 'q3', text: 'Combien de réunions auriez-vous souhaité de plus ?', answers: ['Zéro', 'Une, pour en parler', 'Je préfère ne pas répondre sans ordre du jour'] },
    { id: 'q4', text: 'Ce questionnaire aurait-il pu être un e-mail ?', answers: ['Oui', 'Il aurait pu être rien du tout'] },
  ],
  outro: 'Merci ! Vos réponses ont été transmises au service Qualité, qui les transmettra au service Qualité.',
};

export const CERTIFICATE = {
  heading: 'CERTIFICAT OFFICIEL',
  subheading: 'de Sortie du Bâtiment',
  body: 'Le Comité de Direction certifie que',
  name: 'Éric',
  footer: 'Délivré après validation conjointe de la DSI, des RH, de la Gouvernance et du CODIR.',
  signatory: 'Pour le CODIR, par délégation du délégataire',
  file: 'certificat-sortie-eric.png',
};
