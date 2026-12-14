import { describe, it, expect } from "vitest";
import { newCreature, feed, train, play, medicine, tick, HOUR } from "../src/game/creature";

describe("weight", () => {
  it("starts at 10", () => {
    expect(newCreature("emberling").weight).toBe(10);
  });
  it("rises with feeding and falls with training/play", () => {
    const fed = feed(newCreature("emberling"), 30);
    expect(fed.weight).toBeCloseTo(11);
    const trained = train({ ...fed, energy: 100 });
    expect(trained.weight).toBeCloseTo(9);
    const played = play({ ...fed, energy: 100 });
    expect(played.weight).toBeCloseTo(10);
  });
  it("weight never goes below 0", () => {
    const c = train({ ...newCreature("emberling"), weight: 0, energy: 100 });
    expect(c.weight).toBe(0);
  });
});

describe("sickness", () => {
  it("is set when hunger hits 0 or weight exceeds 40", () => {
    expect(tick({ ...newCreature("emberling"), hunger: 0 }, HOUR).sick).toBe(true);
    expect(tick({ ...newCreature("emberling"), weight: 45 }, HOUR).sick).toBe(true);
    expect(tick(newCreature("emberling"), HOUR).sick).toBe(false);
  });
  it("persists in state, cleared only by medicine", () => {
    const sick = { ...newCreature("emberling"), sick: true };
    expect(tick(sick, HOUR).sick).toBe(true);
    expect(medicine(sick).sick).toBe(false);
    expect(medicine(newCreature("emberling")).sick).toBe(false);
  });
  it("sick partners refuse training and playing", () => {
    const sick = { ...newCreature("emberling"), sick: true };
    expect(train(sick)).toBe(sick);
    expect(play(sick)).toBe(sick);
  });
  it("medicine is a no-op when feral", () => {
    const feral = { ...newCreature("emberling"), feral: true, sick: true };
    expect(medicine(feral)).toBe(feral);
  });
});

describe("play", () => {
  it("raises loyalty, costs energy, no-op when sleeping or feral", () => {
    const base = newCreature("emberling");
    const p = play({ ...base, energy: 80 });
    expect(p.loyalty).toBe(base.loyalty + 6);
    expect(p.energy).toBe(base.energy - 10);
    const asleep = { ...base, sleeping: true };
    expect(play(asleep)).toBe(asleep);
    const feral = { ...base, feral: true };
    expect(play(feral)).toBe(feral);
  });
});
