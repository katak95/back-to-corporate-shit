/**
 * Graphe de dépendances des énigmes (source de vérité pour docs/PUZZLE_GRAPH.md
 * et pour le test d'absence de cycle). Chaque nœud liste ses prérequis.
 */
export interface PuzzleNode {
  id: string;
  chapter: string;
  label: string;
  requires: string[];
  /** Flag ou objet qui atteste que le nœud est résolu. */
  proof: { flag?: string; item?: string };
}

export const puzzleGraph: PuzzleNode[] = [
  { id: 'kit', chapter: 'ch1', label: "Prendre le kit d'accueil (badge)", requires: [], proof: { item: 'badge_off' } },
  { id: 'badge_refused', chapter: 'ch1', label: 'Découvrir que le badge est désactivé', requires: ['kit'], proof: { flag: 'badgeRefused' } },
  { id: 'postit', chapter: 'ch1', label: 'Lire le Post-it (42__)', requires: [], proof: { item: 'postit' } },
  { id: 'mug', chapter: 'ch1', label: 'Soulever la tasse (17)', requires: [], proof: { item: 'mug' } },
  { id: 'pencil', chapter: 'ch1', label: 'Prendre le crayon (tiroir)', requires: [], proof: { item: 'pencil' } },
  { id: 'call_support', chapter: 'ch1', label: 'Appeler le 4217 → porte déverrouillée', requires: ['postit', 'mug'], proof: { flag: 'doorBureauOpen' } },
  { id: 'it_paradox', chapter: 'ch2', label: 'Découvrir le paradoxe ticket/compte', requires: ['call_support'], proof: { flag: 'itParadox' } },
  { id: 'cyber_poster', chapter: 'ch2', label: "Lire l'affiche cyber (code 1984, classeur PRA)", requires: ['call_support'], proof: { flag: 'knowsCabinetCode' } },
  { id: 'pra', chapter: 'ch2', label: 'Lire la procédure PRA-7', requires: ['call_support'], proof: { flag: 'knowsPRA' } },
  { id: 'pra_accepted', chapter: 'ch2', label: 'Faire reconnaître la « panne » par Gérard', requires: ['pra', 'it_paradox'], proof: { flag: 'praAccepted' } },
  { id: 'cabinet', chapter: 'ch2', label: "Ouvrir l'armoire de secours (1984)", requires: ['cyber_poster'], proof: { item: 'form_blank' } },
  { id: 'paper_ticket', chapter: 'ch2', label: 'Remplir le ticket papier (formulaire + crayon)', requires: ['cabinet', 'pencil'], proof: { item: 'ticket_paper_filled' } },
  { id: 'ticket_done', chapter: 'ch2', label: 'Remettre le ticket à Gérard', requires: ['paper_ticket', 'pra_accepted'], proof: { flag: 'itTicketDone' } },
  { id: 'cyber_quiz', chapter: 'ch2', label: 'Formation cybersécurité', requires: ['ticket_done'], proof: { flag: 'cyberDone' } },
  { id: 'badge_temp', chapter: 'ch2', label: 'Badge temporaire + ticket IT', requires: ['cyber_quiz'], proof: { item: 'badge_temp' } },
  { id: 'b42', chapter: 'ch3', label: 'Imprimer le B-42 (imprimante, badge)', requires: ['badge_temp'], proof: { item: 'b42' } },
  { id: 'reorg_note', chapter: 'ch3', label: 'Imprimer la note de réorganisation', requires: ['badge_temp'], proof: { item: 'reorg_note' } },
  { id: 'excel', chapter: 'ch3', label: 'Récupérer le graphique Excel', requires: ['badge_temp'], proof: { item: 'excel_chart' } },
  { id: 'b42_filled', chapter: 'ch3', label: 'Remplir le B-42 (crayon)', requires: ['b42', 'pencil'], proof: { item: 'b42_filled' } },
  { id: 'stamp', chapter: 'ch3', label: 'Obtenir le tampon de Sophie (tasse)', requires: ['badge_temp', 'mug'], proof: { item: 'stamp' } },
  { id: 'b42_stamped', chapter: 'ch3', label: 'Tamponner le B-42', requires: ['b42_filled', 'stamp'], proof: { item: 'b42_stamped' } },
  { id: 'orgchart_old', chapter: 'ch3', label: "Décrocher l'organigramme périmé", requires: ['badge_temp'], proof: { item: 'orgchart_old' } },
  { id: 'orgchart_fixed', chapter: 'ch3', label: "Déduire la chaîne hiérarchique (organigramme + crayon)", requires: ['orgchart_old', 'pencil'], proof: { item: 'orgchart_fixed' } },
  { id: 'signature', chapter: 'ch3', label: 'Signature de Philippe', requires: ['orgchart_fixed'], proof: { item: 'signature' } },
  { id: 'hr_diag', chapter: 'ch4', label: 'Diagnostic RH (ticket IT)', requires: ['badge_temp'], proof: { flag: 'hrDiagnosed' } },
  { id: 'hr_quiz', chapter: 'ch4', label: 'Module de reformulation', requires: ['hr_diag'], proof: { flag: 'hrTrainingDone' } },
  { id: 'hr_cert', chapter: 'ch4', label: 'Certificat RH', requires: ['hr_quiz'], proof: { item: 'hr_cert' } },
  { id: 'ppt', chapter: 'ch5', label: 'Template PowerPoint de Marc', requires: ['badge_temp'], proof: { item: 'ppt' } },
  { id: 'chart_enriched', chapter: 'ch5', label: 'Enrichir le graphique (crayon)', requires: ['excel', 'pencil'], proof: { item: 'chart_enriched' } },
  { id: 'ppt_full', chapter: 'ch5', label: 'Présentation complète', requires: ['ppt', 'chart_enriched'], proof: { item: 'ppt_full' } },
  { id: 'codir_scheduled', chapter: 'ch5', label: 'Inscription au CODIR par Sophie', requires: ['b42_stamped', 'signature', 'hr_cert'], proof: { flag: 'codirScheduled' } },
  { id: 'remote', chapter: 'ch5', label: 'Prendre la télécommande', requires: ['codir_scheduled'], proof: { item: 'remote' } },
  { id: 'codir', chapter: 'ch5', label: 'Convaincre le CODIR', requires: ['codir_scheduled', 'remote', 'ppt_full', 'orgchart_fixed', 'hr_cert', 'badge_temp'], proof: { flag: 'codirDone' } },
  { id: 'vigile', chapter: 'ch6', label: "Présenter l'autorisation au vigile", requires: ['codir'], proof: { flag: 'exitValidated' } },
  { id: 'teams', chapter: 'ch6', label: 'Franchir les portiques → notification Teams → fins', requires: ['vigile'], proof: { flag: 'gatesCrossed' } },
];
