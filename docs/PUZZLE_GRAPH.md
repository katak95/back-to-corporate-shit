# Graphe des énigmes

> Document **généré** par `npm run docs` depuis `src/content/puzzles/graph.ts`. Le test `content.test.ts` vérifie que ce graphe est acyclique et que le parcours principal atteint chaque preuve (objet/drapeau).

```mermaid
flowchart TD
  subgraph ch1
    kit["Prendre le kit d'accueil (badge)"]
    badge_refused["Découvrir que le badge est désactivé"]
    postit["Lire le Post-it (42__)"]
    mug["Soulever la tasse (17)"]
    pencil["Prendre le crayon (tiroir)"]
    call_support["Appeler le 4217 → porte déverrouillée"]
  end
  subgraph ch2
    it_paradox["Découvrir le paradoxe ticket/compte"]
    cyber_poster["Lire l'affiche cyber (code 1984, classeur PRA)"]
    pra["Lire la procédure PRA-7"]
    pra_accepted["Faire reconnaître la « panne » par Gérard"]
    cabinet["Ouvrir l'armoire de secours (1984)"]
    paper_ticket["Remplir le ticket papier (formulaire + crayon)"]
    ticket_done["Remettre le ticket à Gérard"]
    cyber_quiz["Formation cybersécurité"]
    badge_temp["Badge temporaire + ticket IT"]
  end
  subgraph ch3
    b42["Imprimer le B-42 (imprimante, badge)"]
    reorg_note["Imprimer la note de réorganisation"]
    excel["Récupérer le graphique Excel"]
    b42_filled["Remplir le B-42 (crayon)"]
    stamp["Obtenir le tampon de Sophie (tasse)"]
    b42_stamped["Tamponner le B-42"]
    orgchart_old["Décrocher l'organigramme périmé"]
    orgchart_fixed["Déduire la chaîne hiérarchique (organigramme + crayon)"]
    signature["Signature de Philippe"]
  end
  subgraph ch4
    hr_diag["Diagnostic RH (ticket IT)"]
    hr_quiz["Module de reformulation"]
    hr_cert["Certificat RH"]
  end
  subgraph ch5
    ppt["Template PowerPoint de Marc"]
    chart_enriched["Enrichir le graphique (crayon)"]
    ppt_full["Présentation complète"]
    codir_scheduled["Inscription au CODIR par Sophie"]
    remote["Prendre la télécommande"]
    codir["Convaincre le CODIR"]
  end
  subgraph ch6
    vigile["Présenter l'autorisation au vigile"]
    teams["Franchir les portiques → notification Teams → fins"]
  end
  kit --> badge_refused
  postit --> call_support
  mug --> call_support
  call_support --> it_paradox
  call_support --> cyber_poster
  call_support --> pra
  pra --> pra_accepted
  it_paradox --> pra_accepted
  cyber_poster --> cabinet
  cabinet --> paper_ticket
  pencil --> paper_ticket
  paper_ticket --> ticket_done
  pra_accepted --> ticket_done
  ticket_done --> cyber_quiz
  cyber_quiz --> badge_temp
  badge_temp --> b42
  badge_temp --> reorg_note
  badge_temp --> excel
  b42 --> b42_filled
  pencil --> b42_filled
  badge_temp --> stamp
  mug --> stamp
  b42_filled --> b42_stamped
  stamp --> b42_stamped
  badge_temp --> orgchart_old
  orgchart_old --> orgchart_fixed
  pencil --> orgchart_fixed
  orgchart_fixed --> signature
  badge_temp --> hr_diag
  hr_diag --> hr_quiz
  hr_quiz --> hr_cert
  badge_temp --> ppt
  excel --> chart_enriched
  pencil --> chart_enriched
  ppt --> ppt_full
  chart_enriched --> ppt_full
  b42_stamped --> codir_scheduled
  signature --> codir_scheduled
  hr_cert --> codir_scheduled
  codir_scheduled --> remote
  codir_scheduled --> codir
  remote --> codir
  ppt_full --> codir
  orgchart_fixed --> codir
  hr_cert --> codir
  badge_temp --> codir
  codir --> vigile
  vigile --> teams
```

| Nœud | Chapitre | Étape | Prérequis | Preuve |
|---|---|---|---|---|
| `kit` | ch1 | Prendre le kit d'accueil (badge) | — | objet `badge_off` |
| `badge_refused` | ch1 | Découvrir que le badge est désactivé | `kit` | drapeau `badgeRefused` |
| `postit` | ch1 | Lire le Post-it (42__) | — | objet `postit` |
| `mug` | ch1 | Soulever la tasse (17) | — | objet `mug` |
| `pencil` | ch1 | Prendre le crayon (tiroir) | — | objet `pencil` |
| `call_support` | ch1 | Appeler le 4217 → porte déverrouillée | `postit`, `mug` | drapeau `doorBureauOpen` |
| `it_paradox` | ch2 | Découvrir le paradoxe ticket/compte | `call_support` | drapeau `itParadox` |
| `cyber_poster` | ch2 | Lire l'affiche cyber (code 1984, classeur PRA) | `call_support` | drapeau `knowsCabinetCode` |
| `pra` | ch2 | Lire la procédure PRA-7 | `call_support` | drapeau `knowsPRA` |
| `pra_accepted` | ch2 | Faire reconnaître la « panne » par Gérard | `pra`, `it_paradox` | drapeau `praAccepted` |
| `cabinet` | ch2 | Ouvrir l'armoire de secours (1984) | `cyber_poster` | objet `form_blank` |
| `paper_ticket` | ch2 | Remplir le ticket papier (formulaire + crayon) | `cabinet`, `pencil` | objet `ticket_paper_filled` |
| `ticket_done` | ch2 | Remettre le ticket à Gérard | `paper_ticket`, `pra_accepted` | drapeau `itTicketDone` |
| `cyber_quiz` | ch2 | Formation cybersécurité | `ticket_done` | drapeau `cyberDone` |
| `badge_temp` | ch2 | Badge temporaire + ticket IT | `cyber_quiz` | objet `badge_temp` |
| `b42` | ch3 | Imprimer le B-42 (imprimante, badge) | `badge_temp` | objet `b42` |
| `reorg_note` | ch3 | Imprimer la note de réorganisation | `badge_temp` | objet `reorg_note` |
| `excel` | ch3 | Récupérer le graphique Excel | `badge_temp` | objet `excel_chart` |
| `b42_filled` | ch3 | Remplir le B-42 (crayon) | `b42`, `pencil` | objet `b42_filled` |
| `stamp` | ch3 | Obtenir le tampon de Sophie (tasse) | `badge_temp`, `mug` | objet `stamp` |
| `b42_stamped` | ch3 | Tamponner le B-42 | `b42_filled`, `stamp` | objet `b42_stamped` |
| `orgchart_old` | ch3 | Décrocher l'organigramme périmé | `badge_temp` | objet `orgchart_old` |
| `orgchart_fixed` | ch3 | Déduire la chaîne hiérarchique (organigramme + crayon) | `orgchart_old`, `pencil` | objet `orgchart_fixed` |
| `signature` | ch3 | Signature de Philippe | `orgchart_fixed` | objet `signature` |
| `hr_diag` | ch4 | Diagnostic RH (ticket IT) | `badge_temp` | drapeau `hrDiagnosed` |
| `hr_quiz` | ch4 | Module de reformulation | `hr_diag` | drapeau `hrTrainingDone` |
| `hr_cert` | ch4 | Certificat RH | `hr_quiz` | objet `hr_cert` |
| `ppt` | ch5 | Template PowerPoint de Marc | `badge_temp` | objet `ppt` |
| `chart_enriched` | ch5 | Enrichir le graphique (crayon) | `excel`, `pencil` | objet `chart_enriched` |
| `ppt_full` | ch5 | Présentation complète | `ppt`, `chart_enriched` | objet `ppt_full` |
| `codir_scheduled` | ch5 | Inscription au CODIR par Sophie | `b42_stamped`, `signature`, `hr_cert` | drapeau `codirScheduled` |
| `remote` | ch5 | Prendre la télécommande | `codir_scheduled` | objet `remote` |
| `codir` | ch5 | Convaincre le CODIR | `codir_scheduled`, `remote`, `ppt_full`, `orgchart_fixed`, `hr_cert`, `badge_temp` | drapeau `codirDone` |
| `vigile` | ch6 | Présenter l'autorisation au vigile | `codir` | drapeau `exitValidated` |
| `teams` | ch6 | Franchir les portiques → notification Teams → fins | `vigile` | drapeau `gatesCrossed` |
