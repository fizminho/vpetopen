/** Weekly coliseum: a 3-fight quest chain ending in a boss. Pure state. */
import type { Enemy } from "./battle";

export interface QuestFight {
  speciesId: string;
  basePower: number;
  maxHp: number;
  boss: boolean;
}

export const QUEST_FIGHTS: QuestFight[] = [
  { speciesId: "jolthare", basePower: 12, maxHp: 100, boss: false },
  { speciesId: "barkhorn", basePower: 16, maxHp: 120, boss: false },
  { speciesId: "stormbeak", basePower: 22, maxHp: 150, boss: true },
];

export interface Quest {
  fight: number; // index of the next fight
  rewarded: boolean;
}

export function newQuest(): Quest {
  return { fight: 0, rewarded: false };
}

export function questEnemy(index: number): Enemy & { maxHp?: number; boss?: boolean } {
  const f = QUEST_FIGHTS[Math.min(index, QUEST_FIGHTS.length - 1)];
  return { speciesId: f.speciesId, basePower: f.basePower, maxHp: f.maxHp, boss: f.boss };
}

export function advanceQuest(q: Quest, victory: boolean): Quest {
  if (!victory) return q;
  return { fight: q.fight + 1, rewarded: q.rewarded || q.fight + 1 >= QUEST_FIGHTS.length };
}

export function questDone(q: Quest): boolean {
  return q.rewarded;
}
