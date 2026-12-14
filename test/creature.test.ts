import { describe, it, expect } from "vitest";
import {
  newCreature,
  tick,
  feed,
  train,
  sleep,
  care,
  HOUR,
  type Creature,
} from "../src/game/creature";

const c = (over: Partial<Creature> = {}): Creature => ({
  ...newCreature("emberling"),
  ...over,
});

describe("newCreature", () => {
  it("starts healthy and tamed", () => {
    const c = newCreature("mosslit");
    expect(c.speciesId).toBe("mosslit");
    expect(c.hunger).toBe(80);
    expect(c.energy).toBe(80);
    expect(c.loyalty).toBe(60);
    expect(c.feral).toBe(false);
    expect(c.wins).toBe(0);
  });
});

describe("tick", () => {
  it("decays hunger and loyalty, restores nothing, over 24h", () => {
    const t = tick(c(), 24 * HOUR);
    expect(t.hunger).toBeLessThan(c().hunger);
    expect(t.loyalty).toBeLessThan(c().loyalty);
    expect(t.energy).toBeLessThan(c().energy);
  });

  it("hunger loss also drains loyalty faster when starving", () => {
    const fed = tick(c({ hunger: 50 }), 4 * HOUR);
    const starving = tick(c({ hunger: 5 }), 4 * HOUR);
    expect(c().loyalty - starving.loyalty).toBeGreaterThan(c().loyalty - fed.loyalty);
  });

  it("clamps all stats to 0..100 and never goes negative", () => {
    const t = tick(c({ hunger: 1, energy: 1, loyalty: 1 }), 100 * HOUR);
    expect(t.hunger).toBe(0);
    expect(t.energy).toBe(0);
    expect(t.loyalty).toBe(0);
  });

  it("marks the creature feral at zero loyalty", () => {
    const t = tick(c({ loyalty: 1 }), 10 * HOUR);
    expect(t.loyalty).toBe(0);
    expect(t.feral).toBe(true);
  });

  it("a feral creature stays feral", () => {
    const t = tick(c({ feral: true, loyalty: 0 }), HOUR);
    expect(t.feral).toBe(true);
  });

  it("is pure: does not mutate its input", () => {
    const before = c();
    tick(before, HOUR);
    expect(before.hunger).toBe(c().hunger);
  });

  it("a sleeping creature regains energy instead of losing it", () => {
    const t = tick(c({ sleeping: true, energy: 50 }), 2 * HOUR);
    expect(t.energy).toBeGreaterThan(50);
    expect(t.hunger).toBeLessThan(c().hunger);
  });
});

describe("actions", () => {
  it("feed raises hunger toward 100, bounded", () => {
    const f = feed(c({ hunger: 60 }), 30);
    expect(f.hunger).toBe(90);
    expect(feed(c({ hunger: 90 }), 30).hunger).toBe(100);
  });

  it("training raises loyalty and power but costs hunger and energy", () => {
    const before = c({ hunger: 80, energy: 80 });
    const t = train(before);
    expect(t.loyalty).toBeGreaterThan(before.loyalty);
    expect(t.basePower).toBeGreaterThan(before.basePower);
    expect(t.hunger).toBeLessThan(before.hunger);
    expect(t.energy).toBeLessThan(before.energy);
  });

  it("training a feral creature does nothing", () => {
    const before = c({ feral: true });
    expect(train(before)).toEqual(before);
  });

  it("sleep toggles sleeping and returns a state that regains energy", () => {
    const asleep = sleep(c({ sleeping: false }));
    expect(asleep.sleeping).toBe(true);
    expect(tick(asleep, 2 * HOUR).energy).toBeGreaterThan(asleep.energy);
  });

  it("care raises loyalty, more when hunger is high", () => {
    const wellFed = care(c({ hunger: 90, loyalty: 50 }));
    const starving = care(c({ hunger: 10, loyalty: 50 }));
    expect(wellFed.loyalty).toBeGreaterThan(starving.loyalty);
  });

  it("feeding does not overfill past 100", () => {
    expect(feed(c({ hunger: 95 }), 50).hunger).toBe(100);
  });
});
