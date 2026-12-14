import { describe, it, expect } from "vitest";
import { newBattle, resolveTurn, BATTLE_ORDERS, type BattleState } from "../src/game/battle";
import { newCreature } from "../src/game/creature";

const enemy = { speciesId: "mosslit", basePower: 10 };
const boss = { speciesId: "stormbeak", basePower: 10, maxHp: 150, boss: true };

/** rng stubs: resolveTurn's rolls in order: partner variance, partner crit,
 * enemy variance, enemy crit, dodge. */
const rngMid = () => 0.5; // no crit, mid variance, no dodge
const makeDodgeRng = () => {
  let n = 0;
  const seq = [0.5, 0.5, 0.1]; // 3rd roll (dodge) is low
  return () => seq[n++ % seq.length];
};

const dealt = (order: keyof typeof BATTLE_ORDERS, rng = rngMid, en = enemy) =>
  newBattle(newCreature("emberling"), en).enemyHp - resolveTurn(newBattle(newCreature("emberling"), en), order, rng).enemyHp;
const taken = (order: keyof typeof BATTLE_ORDERS, rng = rngMid, en = enemy) =>
  resolveTurn(newBattle(newCreature("emberling"), en), order, rng).partnerHp;

describe("battle orders", () => {
  it("defines aggressive/cautious/focus", () => {
    expect(Object.keys(BATTLE_ORDERS).sort()).toEqual(["aggressive", "cautious", "focus"]);
  });
  it("aggressive deals and takes more than focus", () => {
    expect(dealt("aggressive")).toBeGreaterThan(dealt("focus"));
    expect(taken("aggressive")).toBeLessThan(taken("focus"));
  });
  it("cautious deals less than focus", () => {
    expect(dealt("cautious")).toBeLessThan(dealt("focus"));
  });
  it("aggressive boosts crit chance (rng that only lands crits under aggressive)", () => {
    // rng = 0.09: base crit chance 0.12 → crit anyway; use rng 0.15: crits only with the +0.08 bonus
    const rngCritOnly = () => 0.15;
    const aggressive = resolveTurn(newBattle(newCreature("emberling"), enemy), "aggressive", rngCritOnly);
    const focus = resolveTurn(newBattle(newCreature("emberling"), enemy), "focus", rngCritOnly);
    expect(aggressive.lastTurn?.crit).toBe(true);
    expect(focus.lastTurn?.crit).toBe(false);
  });
  it("cautious dodges some attacks and counterattacks for half power, taking 0", () => {
    const b = resolveTurn(newBattle(newCreature("emberling"), enemy), "cautious", makeDodgeRng());
    expect(b.lastTurn?.dodged).toBe(true);
    expect(b.lastTurn?.taken).toBe(0);
    expect(b.partnerHp).toBe(100);
    // counter = 0.5 * power(8), then × careful personality 0.9 on the order hit
    expect(dealt("cautious", makeDodgeRng())).toBe(Math.round(8 * 0.7 * 0.9) + 4);
  });
  it("focus builds charge and the next focus turn is a ×2 charged strike", () => {
    let b: BattleState = newBattle(newCreature("emberling"), enemy);
    expect(b.charge).toBe(0);
    b = resolveTurn(b, "focus", rngMid);
    expect(b.charge).toBeCloseTo(0.5);
    b = resolveTurn(b, "focus", rngMid);
    expect(b.charge).toBe(1); // meter full
    const dmg1 = dealt("focus");
    const hpBefore = b.enemyHp;
    b = resolveTurn(b, "focus", rngMid); // charged ×2
    expect(b.charge).toBe(0); // consumed
    expect(hpBefore - b.enemyHp).toBe(dmg1 * 2);
  });
  it("state stores the order for the UI", () => {
    expect(resolveTurn(newBattle(newCreature("emberling"), enemy), "aggressive", rngMid).lastOrder).toBe("aggressive");
  });
});

describe("boss special move", () => {
  it("a boss at or below half HP unleashes one special (×1.8) per battle", () => {
    let b: BattleState = newBattle(newCreature("emberling"), boss);
    // push the boss to half HP
    b = { ...b, enemyHp: 75 };
    const before = b.partnerHp;
    const t1 = resolveTurn(b, "focus", rngMid);
    expect(t1.lastTurn?.bossSpecial).toBe(true);
    expect(before - t1.partnerHp).toBeGreaterThan(0);
    // second turn at low HP: no second special
    const t2 = resolveTurn(t1, "focus", rngMid);
    expect(t2.lastTurn?.bossSpecial).toBe(false);
  });
  it("a boss above half HP does not use its special", () => {
    const t = resolveTurn(newBattle(newCreature("emberling"), boss), "focus", rngMid);
    expect(t.lastTurn?.bossSpecial).toBe(false);
  });
  it("a non-boss enemy never uses the special", () => {
    const b = resolveTurn(newBattle(newCreature("emberling"), { ...enemy, maxHp: 40, boss: false }), "focus", rngMid);
    expect(b.lastTurn?.bossSpecial).toBe(false);
  });
});
