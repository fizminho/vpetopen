import { describe, it, expect } from "vitest";
import { SPECIES, SPECIES_IDS } from "../src/data/species";
import { evolutionBranches, pickBranch, canEvolve, evolve } from "../src/game/evolution";
import { newCreature } from "../src/game/creature";

describe("branch species data", () => {
  it("adds 3 gentle-care branch species with valid links", () => {
    for (const id of ["cindervale", "thicketram", "thunderope"]) {
      const s = SPECIES[id];
      expect(s, id).toBeTruthy();
      expect(s.stage).toBe(3);
      expect(SPECIES[s.evolvesInto!].stage).toBe(4);
    }
    expect(SPECIES_IDS.length).toBe(15);
  });
  it("stage-2 species declare branches", () => {
    expect(evolutionBranches("cinderfur")!.length).toBe(1);
    expect(evolutionBranches("emberling")).toBeNull();
    expect(evolutionBranches("pyrolet")).toBeNull();
  });
});

describe("branch selection", () => {
  it("gentle care history (playful, never sick) picks the branch", () => {
    const c = { ...newCreature("cinderfur"), loyalty: 55, wins: 8, history: { feeds: 0, trains: 0, plays: 12, cares: 0, battles: 8, wins: 8, sicknesses: 0 } };
    expect(pickBranch(c)).toBe("cindervale");
    expect(evolve(c)!.speciesId).toBe("cindervale");
  });
  it("hard training history keeps the default path", () => {
    const c = { ...newCreature("cinderfur"), loyalty: 55, wins: 8, history: { feeds: 0, trains: 20, plays: 0, cares: 0, battles: 8, wins: 8, sicknesses: 0 } };
    expect(pickBranch(c)).toBe("blazeback");
  });
  it("a sickness disqualifies the gentle branch", () => {
    const c = { ...newCreature("cinderfur"), loyalty: 55, wins: 8, history: { feeds: 0, trains: 0, plays: 12, cares: 0, battles: 8, wins: 8, sicknesses: 1 } };
    expect(pickBranch(c)).toBe("blazeback");
  });
  it("branch species continue to the same stage-4 final", () => {
    const c = { ...newCreature("cindervale"), loyalty: 70, wins: 15 };
    expect(canEvolve(c)).toBe(true);
    expect(evolve(c)!.speciesId).toBe("pyrolet");
  });
});
