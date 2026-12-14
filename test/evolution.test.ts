import { describe, it, expect } from "vitest";
import { canEvolve, evolve, evolutionRequirements } from "../src/game/evolution";
import { newCreature, type Creature } from "../src/game/creature";

const partner = (over: Partial<Creature> = {}): Creature => ({
  ...newCreature("emberling"),
  ...over,
});

describe("evolutionRequirements", () => {
  it("returns the species evolveNeeds", () => {
    expect(evolutionRequirements("emberling")).toEqual({ loyalty: 40, wins: 3 });
  });

  it("is null for a final stage", () => {
    expect(evolutionRequirements("pyrolet")).toBeNull();
  });
});

describe("canEvolve", () => {
  it("is false when loyalty or wins are below requirements", () => {
    expect(canEvolve(partner({ loyalty: 39, wins: 99 }))).toBe(false);
    expect(canEvolve(partner({ loyalty: 90, wins: 2 }))).toBe(false);
  });

  it("is true when loyalty and wins meet the requirements", () => {
    expect(canEvolve(partner({ loyalty: 40, wins: 3 }))).toBe(true);
  });

  it("is false for a final-stage species", () => {
    expect(canEvolve(partner({ speciesId: "pyrolet" }))).toBe(false);
  });

  it("is false for a feral partner, even with maxed stats", () => {
    expect(canEvolve(partner({ feral: true, loyalty: 100, wins: 99 }))).toBe(false);
  });
});

describe("evolve", () => {
  it("advances the species to the next stage and keeps identity", () => {
    const e = evolve(partner({ loyalty: 50, wins: 5 }))!;
    expect(e.speciesId).toBe("cinderfur");
    expect(e.basePower).toBeGreaterThan(8);
    expect(e.wins).toBe(5); // history kept
    expect(e.loyalty).toBe(50);
  });

  it("refuses (returns null) for a feral partner", () => {
    expect(evolve(partner({ feral: true, loyalty: 100, wins: 99 }))).toBeNull();
  });

  it("refuses for a final stage", () => {
    expect(evolve(partner({ speciesId: "mossel", loyalty: 100, wins: 999 }))).toBeNull();
  });

  it("chains through the whole line to the final stage", () => {
    let c = partner();
    const stages: string[] = [c.speciesId];
    for (let i = 0; i < 3; i++) {
      c = evolve({ ...c, loyalty: 100, wins: 999 })!;
      stages.push(c.speciesId);
    }
    expect(stages).toEqual(["emberling", "cinderfur", "blazeback", "pyrolet"]);
    expect(evolve(c)).toBeNull(); // final stage stops the chain
  });

  it("is pure: input state is unchanged", () => {
    const before = partner({ loyalty: 90, wins: 20 });
    evolve(before);
    expect(before.speciesId).toBe("emberling");
  });
});
