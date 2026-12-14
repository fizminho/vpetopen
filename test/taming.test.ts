import { describe, it, expect } from "vitest";
import { captureChance, attemptTame, rollWildEncounter, type Rng } from "../src/game/taming";
import { SPECIES_IDS } from "../src/data/species";

const never: Rng = () => 0;    // always lowest roll
const always: Rng = () => 0.999999; // always highest roll
const mid: Rng = () => 0.5;

describe("captureChance", () => {
  it("is higher for a low-stage, low-power wild creature", () => {
    const weak = captureChance({ speciesId: "emberling", basePower: 8 });
    const strong = captureChance({ speciesId: "pyrolet", basePower: 34 });
    expect(weak).toBeGreaterThan(strong);
  });

  it("is capped inside 0..1", () => {
    const chance = captureChance({ speciesId: "voltip", basePower: 35 });
    expect(chance).toBeGreaterThan(0);
    expect(chance).toBeLessThan(1);
  });
});

describe("attemptTame", () => {
  it("succeeds when the rng roll is under the chance", () => {
    const result = attemptTame({ speciesId: "emberling", basePower: 8 }, never);
    expect(result.success).toBe(true);
    expect(result.creature?.speciesId).toBe("emberling");
    expect(result.creature?.feral).toBe(false);
  });

  it("fails when the rng roll is over the chance", () => {
    const result = attemptTame({ speciesId: "emberling", basePower: 8 }, always);
    expect(result.success).toBe(false);
    expect(result.creature).toBeUndefined();
  });

  it("is pure: does not mutate the wild creature", () => {
    const wild = { speciesId: "mosslit", basePower: 7 };
    attemptTame(wild, mid);
    expect(wild.basePower).toBe(7);
  });
});

describe("rollWildEncounter", () => {
  it("picks a valid species id", () => {
    const e = rollWildEncounter(mid);
    expect(SPECIES_IDS).toContain(e.speciesId);
    expect(e.basePower).toBeGreaterThan(0);
  });

  it("with a fixed rng returns a deterministic encounter", () => {
    const a = rollWildEncounter(mid);
    const b = rollWildEncounter(mid);
    expect(a).toEqual(b);
  });

  it("stage-1 species are more common than final stages", () => {
    let stage1 = 0;
    let final = 0;
    let n = 0;
    const counter: Rng = () => (n++ * 0.6180339887) % 1;
    for (let i = 0; i < 500; i++) {
      const e = rollWildEncounter(counter);
      if (e.speciesId === "emberling" || e.speciesId === "mosslit" || e.speciesId === "sparksqueak") stage1++;
      if (e.speciesId === "pyrolet" || e.speciesId === "mossel" || e.speciesId === "voltip") final++;
    }
    expect(stage1).toBeGreaterThan(final);
  });
});
