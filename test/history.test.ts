import { describe, it, expect } from "vitest";
import { newCreature, feed, train, play, care, recordWin, medicine, tick, HOUR } from "../src/game/creature";

describe("care history", () => {
  it("starts at all zeros", () => {
    expect(newCreature("emberling").history).toEqual({ feeds: 0, trains: 0, plays: 0, cares: 0, battles: 0, wins: 0, sicknesses: 0 });
  });
  it("counts each action", () => {
    let c = newCreature("emberling");
    c = feed(c, 10); c = feed(c, 10);
    c = train({ ...c, energy: 100 });
    c = play({ ...c, energy: 100 });
    c = care(c);
    c = recordWin(c);
    expect(c.history).toEqual({ feeds: 2, trains: 1, plays: 1, cares: 1, battles: 1, wins: 1, sicknesses: 0 });
  });
  it("counts a sickness the first time the flag is set", () => {
    const healthy = newCreature("emberling");
    const sick = tick({ ...healthy, hunger: 0 }, HOUR);
    expect(sick.history.sicknesses).toBe(1);
    expect(tick(sick, HOUR).history.sicknesses).toBe(1); // not counted again
  });
  it("medicine does not reset the sickness count", () => {
    const sick = tick({ ...newCreature("emberling"), hunger: 0 }, HOUR);
    expect(medicine(sick).history.sicknesses).toBe(1);
  });
  it("battles counter increments via recordBattle", () => {
    const c = recordWin(newCreature("emberling"));
    expect(c.history.battles).toBe(1);
  });
});
