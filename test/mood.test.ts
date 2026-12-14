import { describe, it, expect } from "vitest";
import { computeMood, MOODS } from "../src/game/mood";
import { newCreature } from "../src/game/creature";

describe("computeMood", () => {
  it("has a stable set of moods with emotes", () => {
    expect(Object.keys(MOODS).sort()).toEqual(["grumpy", "happy", "hungry", "sick", "tired"]);
    for (const m of Object.values(MOODS)) expect(m.emote.length).toBeGreaterThan(0);
  });

  it("priority: sick > hungry > tired > grumpy > happy", () => {
    const base = newCreature("emberling");
    const withSick = { ...base, sick: true, hunger: 0, energy: 0, loyalty: 0 };
    expect(computeMood(withSick)).toBe("sick");
    expect(computeMood({ ...base, hunger: 10, energy: 0 })).toBe("hungry");
    expect(computeMood({ ...base, energy: 10 })).toBe("tired");
    expect(computeMood({ ...base, loyalty: 20 })).toBe("grumpy");
    expect(computeMood(base)).toBe("happy");
  });
});
