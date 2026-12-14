import { describe, it, expect } from "vitest";
import { canBreed, breed, eligiblePairs } from "../src/game/breeding";
import { newCreature, type Creature } from "../src/game/creature";

const ready = (over: Partial<Creature> = {}): Creature => ({
  ...newCreature("emberling"),
  loyalty: 85,
  ...over,
});

describe("breeding eligibility", () => {
  it("requires both pets healthy and loyal (>= 80), not feral or sick", () => {
    expect(canBreed(ready(), ready({ speciesId: "mosslit" }))).toBe(true);
    expect(canBreed(ready({ loyalty: 79 }), ready({ speciesId: "mosslit" }))).toBe(false);
    expect(canBreed(ready(), ready({ speciesId: "mosslit", sick: true }))).toBe(false);
    expect(canBreed(ready(), ready({ speciesId: "mosslit", feral: true }))).toBe(false);
  });
  it("lists every eligible index pair", () => {
    const pets = [ready(), ready({ speciesId: "mosslit", loyalty: 85 }), ready({ speciesId: "sproutle", loyalty: 90 })];
    expect(eligiblePairs(pets)).toEqual([
      [0, 1],
      [0, 2],
      [1, 2],
    ]);
  });
});

describe("breed", () => {
  it("produces a stage-1 child from one parent's line", () => {
    const a = ready(); // ember line
    const b = ready({ speciesId: "mosslit" }); // verdant line
    const r = breed(a, b, () => 0); // first roll picks parent A's line
    expect(r.ok).toBe(true);
    const child = r.child!;
    expect(child.speciesId).toBe("emberling");
    expect(child.feral).toBe(false);
  });

  it("shiny parents can pass the tint on (~1/4)", () => {
    const a = ready({ shiny: true });
    const b = ready({ speciesId: "mosslit" });
    const inherits = breed(a, b, () => 0.1); // line roll 0, shiny roll 0.1 < 0.25
    expect(inherits.child?.shiny).toBe(true);
    const notInherited = breed(a, b, () => 0.9);
    expect(notInherited.child?.shiny).toBeUndefined();
  });

  it("the child inherits a care-history bias from its parents", () => {
    const a = ready(); // untrained
    const b = ready({ speciesId: "mosslit", history: { ...b1() } });
    function b1() {
      return { feeds: 0, trains: 30, plays: 0, cares: 0, battles: 0, wins: 0, sicknesses: 0 };
    }
    const r = breed(a, b, () => 0);
    expect(r.child!.history.trains).toBeGreaterThan(0);
  });

  it("breeding costs the parents energy and loyalty", () => {
    const a = ready();
    const b = ready({ speciesId: "mosslit" });
    const r = breed(a, b, () => 0);
    expect(r.parents![0].energy).toBeLessThan(a.energy);
    expect(r.parents![0].loyalty).toBeLessThan(a.loyalty);
    expect(r.parents![1].loyalty).toBeLessThan(b.loyalty);
  });

  it("refuses ineligible pairs", () => {
    const r = breed(ready(), ready({ speciesId: "mosslit", loyalty: 10 }), () => 0);
    expect(r.ok).toBe(false);
    expect(r.child).toBeUndefined();
  });
});
