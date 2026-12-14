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
  fight: number;
  rewarded: boolean;
  /** UTC Monday date identifying the week this quest belongs to. */
  weekKey?: string;
}

export function questWeekKey(now = Date.now()): string {
  const monday = new Date(now);
  monday.setUTCHours(0, 0, 0, 0);
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  return monday.toISOString().slice(0, 10);
}

export function newQuest(now = Date.now()): Quest {
  return { fight: 0, rewarded: false, weekKey: questWeekKey(now) };
}

/** Preserve legacy quests once, then reset at the next UTC week. */
export function normalizeQuest(quest: Quest, now = Date.now()): Quest {
  const weekKey = questWeekKey(now);
  if (quest.weekKey && quest.weekKey !== weekKey) return newQuest(now);
  return { ...quest, weekKey };
}

export function questEnemy(index: number): Enemy & { maxHp?: number; boss?: boolean } {
  const safeIndex = Math.max(0, Math.min(Math.trunc(index), QUEST_FIGHTS.length - 1));
  const f = QUEST_FIGHTS[safeIndex];
  return { speciesId: f.speciesId, basePower: f.basePower, maxHp: f.maxHp, boss: f.boss };
}

export function advanceQuest(q: Quest, victory: boolean): Quest {
  if (!victory || questDone(q)) return q;
  const fight = Math.min(q.fight + 1, QUEST_FIGHTS.length);
  return { ...q, fight, rewarded: q.rewarded || fight >= QUEST_FIGHTS.length };
}

export function questDone(q: Quest): boolean {
  return q.rewarded || q.fight >= QUEST_FIGHTS.length;
}
