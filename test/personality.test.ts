import { describe, it, expect } from "vitest";
import { computePersonality, personalityBonus } from "../src/game/personality";
import { newBattle, resolveTurn } from "../src/game/battle";
import { newCreature, newHistory } from "../src/game/creature";

const enemy = { speciesId: "mosslit", basePower: 10 };
const rngMid = () => 0.5;

describe("computePersonality", () => {
  it("bold when trained hard and battle-proven", () => {
    const h = { ...newHistory(), trains: 10, wins: 5 };
    expect(computePersonality(h)).toBe("bold");
  });
  it("playful when played a lot", () => {
    const h = { ...newHistory(), plays: 10 };
    expect(computePersonality(h)).toBe("playful");
  });
  it("careful otherwise", () => {
    expect(computePersonality(newHistory())).toBe("careful");
  });
});

describe("personalityBonus", () => {
  it("gives each personality a dealt/taken multiplier", () => {
    expect(personalityBonus("bold").dealt).toBeGreaterThan(1);
    expect(personalityBonus("careful").taken).toBeLessThan(1);
    expect(personalityBonus("playful")).toEqual({ dealt: 1, taken: 1, critBonus: 0.1 });
  });
  it("a bold partner deals more than a careful one in the resolver", () => {
    const bold = newBattle({ ...newCreature("emberling"), history: { ...newHistory(), trains: 10, wins: 5 } }, enemy);
    const careful = newBattle({ ...newCreature("emberling"), history: newHistory() }, enemy);
    const boldDealt = bold.enemyHp - resolveTurn(bold, "focus", rngMid).enemyHp;
    const carefulDealt = careful.enemyHp - resolveTurn(careful, "focus", rngMid).enemyHp;
    expect(boldDealt).toBeGreaterThan(carefulDealt);
  });
});
