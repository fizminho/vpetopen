import { describe, it, expect } from "vitest";
import { QUEST_FIGHTS, questEnemy, newQuest, advanceQuest, questDone, type Quest } from "../src/game/quest";
import { newBattle, resolveTurn } from "../src/game/battle";
import { newCreature } from "../src/game/creature";

const rngLow = () => 0.01;

describe("coliseum quest", () => {
  it("has 3 escalating fights with a boss finale", () => {
    expect(QUEST_FIGHTS.length).toBe(3);
    expect(QUEST_FIGHTS[2].boss).toBe(true);
    expect(questEnemy(2).maxHp).toBeGreaterThan(100);
    expect(questEnemy(0).maxHp).toBe(100);
  });
  it("advances on victory and completes after the boss", () => {
    let q: Quest = newQuest();
    expect(questDone(q)).toBe(false);
    q = advanceQuest(q, true);
    expect(q.fight).toBe(1);
    q = advanceQuest(q, true);
    q = advanceQuest(q, true);
    expect(questDone(q)).toBe(true);
    expect(q.rewarded).toBe(true);
  });
  it("stays on the same fight after a loss", () => {
    const q = advanceQuest(newQuest(), false);
    expect(q.fight).toBe(0);
    expect(questDone(q)).toBe(false);
  });
  it("boss battles use the boss hp pool", () => {
    const boss = questEnemy(2);
    const b = newBattle(newCreature("pyrolet"), boss);
    expect(b.enemyHp).toBe(boss.maxHp!);
    // winning needs several turns even for a strong partner
    let state = b;
    for (let i = 0; i < 2 && !state.over; i++) state = resolveTurn(state, "aggressive", rngLow);
    expect(state.over).toBe(false); // a 150hp boss outlasts a 2-turn rush
  });
});
