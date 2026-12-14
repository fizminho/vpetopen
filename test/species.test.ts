import { describe, it, expect } from "vitest";
import { SPECIES, evolutionLines, SPECIES_IDS } from "../src/data/species";
import type { Species } from "../src/data/species";

describe("species data", () => {
  it("has 15 original creatures across 3 evolution lines (incl. care branches)", () => {
    expect(SPECIES_IDS.length).toBe(15);
    expect(evolutionLines.length).toBe(3);
    for (const line of evolutionLines) {
      expect(line.length).toBe(5); // stage 1 -> 2 -> {3, branch 3} -> final
    }
  });

  it("has a record for every species id", () => {
    for (const id of SPECIES_IDS) {
      const s = SPECIES[id];
      expect(s).toBeTruthy();
      expect(s.id).toBe(id);
      expect(s.name.length).toBeGreaterThan(0);
      expect(["ember", "verdant", "volt"]).toContain(s.element);
    }
  });

  it("every evolution target exists and no line is cyclic", () => {
    for (const id of SPECIES_IDS) {
      const next = SPECIES[id].evolvesInto;
      if (next !== null) {
        expect(SPECIES_IDS).toContain(next);
      }
    }
    // walk each chain; must terminate within SPECIES_IDS.length steps
    for (const id of SPECIES_IDS) {
      let cur: string | null = id;
      for (let i = 0; i <= SPECIES_IDS.length; i++) {
        if (cur === null) break;
        cur = SPECIES[cur].evolvesInto;
        expect(cur === null || SPECIES[cur]).toBeTruthy();
        if (i === SPECIES_IDS.length) throw new Error(`cycle at ${id}`);
      }
    }
  });

  it("sprites only reference original creature keys", () => {
    for (const id of SPECIES_IDS) {
      expect(SPECIES[id].spriteKey).toMatch(/^[a-z0-9_]+$/);
    }
    const banned = ["digimon", "pokemon", "agumon", "pikachu"];
    const json = JSON.stringify(SPECIES).toLowerCase();
    for (const b of banned) expect(json).not.toContain(b);
  });

  it("types the species record fully", () => {
    const s: Species = SPECIES[evolutionLines[0][0]];
    expect(typeof s.stage).toBe("number");
    expect(typeof s.basePower).toBe("number");
  });
});
