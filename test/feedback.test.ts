import { describe, it, expect } from "vitest";
import { battleFeedback, type TurnEvents } from "../src/game/feedback";

const base: TurnEvents = { crit: false, dealt: 10, over: false, victory: false };

describe("battleFeedback", () => {
  it("normal hit = medium tier: shake, small hit-stop, pop, no flash", () => {
    const fb = battleFeedback({ ...base, taken: 8 });
    expect(fb.tier).toBe("medium");
    expect(fb.shakeMs).toBeGreaterThan(0);
    expect(fb.hitstopMs).toBeGreaterThan(0);
    expect(fb.hitstopMs).toBeLessThanOrEqual(60);
    expect(fb.pop).toBe(true);
    expect(fb.flash).toBe(false);
  });

  it("crit or boss special = large tier: stronger shake, longer hit-stop, flash", () => {
    const crit = battleFeedback({ ...base, crit: true, taken: 8 });
    expect(crit.tier).toBe("large");
    const special = battleFeedback({ ...base, taken: 8, bossSpecial: true });
    expect(special.tier).toBe("large");
    expect(crit.hitstopMs).toBeGreaterThan(60);
    expect(crit.flash).toBe(true);
  });

  it("victory/defeat = large tier", () => {
    expect(battleFeedback({ ...base, taken: 8, over: true, victory: true }).tier).toBe("large");
    expect(battleFeedback({ ...base, taken: 8, over: true, victory: false }).tier).toBe("large");
  });

  it("reduce-effects setting zeroes motion but keeps pops", () => {
    const fb = battleFeedback({ ...base, crit: true, taken: 8 }, { reduceEffects: true });
    expect(fb.shakeMs).toBe(0);
    expect(fb.hitstopMs).toBe(0);
    expect(fb.flash).toBe(false);
    expect(fb.pop).toBe(true);
  });
});
