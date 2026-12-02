import type { GameContent } from '../engine/GameEngine';
import { achievements } from './achievements';
import { characters } from './characters';
import { dialogues } from './dialogues';
import { endings } from './endings';
import { generic } from './generic';
import { items, recipes } from './items';
import { puzzles } from './puzzles';
import { chapters, quests } from './quests';
import { bureau } from './rooms/bureau';
import { codir } from './rooms/codir';
import { couloir } from './rooms/couloir';
import { dsi } from './rooms/dsi';
import { hall } from './rooms/hall';
import { openspace } from './rooms/openspace';
import { rh } from './rooms/rh';

/** Point d'entrée unique du contenu du jeu (aucune logique, uniquement des données). */
export const content: GameContent = {
  rooms: Object.fromEntries([bureau, couloir, dsi, openspace, rh, codir, hall].map((r) => [r.id, r])),
  items,
  recipes,
  characters,
  dialogues,
  puzzles,
  quests,
  chapters,
  achievements,
  endings,
  generic,
  start: { room: 'bureau', spawn: 'start', clock: 17 * 60 + 29 },
  initialGauges: {
    entrepreneurship: 95,
    autonomy: 90,
    pragmatism: 85,
    compliance: 12,
    acronyms: 20,
    meetingTolerance: 8,
  },
};
