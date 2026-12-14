import { describe, it, expect } from "vitest";
import { newBattle, resolveTurn, BATTLE_ORDERS, type BattleState } from "../src/game/battle";
import { newCreature, recordWin, type Creature } from "../src/game/creature";

const partner = (over: Partial<Creature> = {}): Creature => ({
  ...newCreature("cinderfur"),
  ...over,
});

const rngLow = () => 0.01;  // low rolls: no crits, minimum variance

describe("newBattle", () => {
  it("creates a battle against a wild enemy with full HP on both sides", () => {
    const b = newBattle(partner(), { speciesId: "mosslit", basePower: 7 });
    expect(b.enemy.speciesId).toBe("mosslit");
    expect(b.enemyHp).toBe(100);
    expect(b.partnerHp).toBe(100);
    expect(b.over).toBe(false);
    expect(b.log.length).toBeGreaterThan(0);
  });
});

describe("resolveTurn", () => {
  it("partner attack damages the enemy, deterministic under fixed rng", () => {
    const b1 = resolveTurn(newBattle(partner({ basePower: 14 }), { speciesId: "mosslit", basePower: 7 }), "aggressive", rngLow);
    const b2 = resolveTurn(newBattle(partner({ basePower: 14 }), { speciesId: "mosslit", basePower: 7 }), "aggressive", rngLow);
    expect(b1.enemyHp).toBe(b2.enemyHp);
    expect(b1.enemyHp).toBeLessThan(100);
  });

  it("defend halves incoming damage that turn", () => {
    const attacked = resolveTurn(newBattle(partner({ basePower: 14 }), { speciesId: "mosslit", basePower: 20 }), "aggressive", rngLow);
    const defended = resolveTurn(newBattle(partner({ basePower: 14 }), { speciesId: "mosslit", basePower: 20 }), "cautious", rngLow);
    expect(defended.partnerHp).toBeGreaterThan(attacked.partnerHp);
  });

  it("enemy at 0 hp ends the battle as a victory", () => {
    let b: BattleState = newBattle(partner({ basePower: 99 }), { speciesId: "mosslit", basePower: 1 });
    for (let i = 0; i < 10 && !b.over; i++) b = resolveTurn(b, "aggressive", rngLow);
    expect(b.over).toBe(true);
    expect(b.victory).toBe(true);
  });

  it("partner at 0 hp ends the battle as a defeat", () => {
    let b: BattleState = newBattle(partner({ basePower: 1 }), { speciesId: "pyrolet", basePower: 99 });
    for (let i = 0; i < 20 && !b.over; i++) b = resolveTurn(b, "aggressive", rngLow);
    expect(b.over).toBe(true);
    expect(b.victory).toBe(false);
  });

  it("a battle that is already over does not change", () => {
    const b: BattleState = { ...newBattle(partner(), { speciesId: "mosslit", basePower: 7 }), over: true, victory: true };
    expect(resolveTurn(b, "aggressive", rngLow)).toEqual(b);
  });

  it("logs each turn's events", () => {
    const b = resolveTurn(newBattle(partner(), { speciesId: "mosslit", basePower: 7 }), "aggressive", rngLow);
    expect(b.log.length).toBeGreaterThan(newBattle(partner(), { speciesId: "mosslit", basePower: 7 }).log.length);
  });

  it("is pure", () => {
    const b = newBattle(partner(), { speciesId: "mosslit", basePower: 7 });
    resolveTurn(b, "aggressive", rngLow);
    expect(b.partnerHp).toBe(100);
  });
});

describe("BATTLE_ORDERS", () => {
  it("exposes the action list", () => {
    expect(Object.keys(BATTLE_ORDERS)).toEqual(["aggressive", "cautious", "focus"]);
  });
});

describe("recordWin", () => {
  it("raises wins, loyalty and power for evolution progress", () => {
    const c = recordWin(partner({ wins: 0, loyalty: 30, basePower: 10 }));
    expect(c.wins).toBe(1);
    expect(c.loyalty).toBe(35);
    expect(c.basePower).toBe(11);
  });
});
