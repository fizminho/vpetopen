import { describe, it, expect } from "vitest";
import { reflexReward, REFLEX_TAP_CAP, REFLEX_CREDITS_PER_TAP } from "../src/game/reflex";

describe("reflex rewards", () => {
  it("pays nothing for zero or invalid taps", () => {
    expect(reflexReward(0)).toBe(0);
    expect(reflexReward(-4)).toBe(0);
    expect(reflexReward(Number.NaN)).toBe(0);
  });

  it("pays per whole tap and caps the round reward", () => {
    expect(reflexReward(1)).toBe(REFLEX_CREDITS_PER_TAP);
    expect(reflexReward(2.9)).toBe(2 * REFLEX_CREDITS_PER_TAP);
    expect(reflexReward(REFLEX_TAP_CAP)).toBe(30);
    expect(reflexReward(REFLEX_TAP_CAP + 100)).toBe(30);
  });
});
