/** Turn-based battle: the partner fights a wild enemy beside the player.
 * Pure resolver with an injected Rng — same seed, same battle.
 *
 * One turn: the player picks an action for the partner (attack or defend).
 * The enemy then retaliates. HP starts at 100 on both sides; damage scales
 * with the attacker's base power and rolls a critical hit on high rng rolls. */
import type { Rng } from "./taming";
import type { Creature } from "./creature";
import { SPECIES } from "../data/species";
import { computePersonality, personalityBonus } from "./personality";

export type BattleOrder = "aggressive" | "cautious" | "focus";
export interface OrderSpec {
  dealt: number;
  taken: number;
  label: string;
  /** aggressive: extra crit chance on the partner's attack */
  critBonus?: number;
  /** cautious: chance the enemy attack is dodged (then counterattack, take 0) */
  dodgeChance?: number;
  /** focus: builds charge; at full, next focus strike is ×2 and resets */
  charges?: boolean;
}
export const BATTLE_ORDERS: Record<BattleOrder, OrderSpec> = {
  aggressive: { dealt: 1.3, taken: 1.3, label: "Aggressive", critBonus: 0.08 },
  cautious: { dealt: 0.7, taken: 0.5, label: "Cautious", dodgeChance: 0.25 },
  focus: { dealt: 1, taken: 1, label: "Focus", charges: true },
};

export interface Enemy {
  speciesId: string;
  basePower: number;
  /** Bosses bring a bigger hp pool. */
  maxHp?: number;
  /** Bosses unleash a ×1.8 special when at or below half HP, once per battle. */
  boss?: boolean;
}

import type { TurnEvents } from "./feedback";

export interface BattleState {
  partner: Creature; // snapshot at battle start
  enemy: Enemy;
  enemyHp: number;
  partnerHp: number;
  over: boolean;
  victory: boolean;
  log: string[];
  lastOrder?: BattleOrder;
  /** focus charge 0..1; a charged focus strike ×2 consumes it. */
  charge: number;
  /** whether the enemy has fired its boss special this battle */
  enemySpecialUsed?: boolean;
  /** Events of the most recent resolveTurn, for visual feedback (juice). */
  lastTurn?: TurnEvents;
}

const MAX_HP = 100;
const VARIANCE = 0.15; // ±15% damage
const CRIT_CHANCE = 0.12;
const CRIT_MULT = 1.6;

export function newBattle(partner: Creature, enemy: Enemy): BattleState {
  return {
    partner,
    enemy,
    enemyHp: enemy.maxHp ?? MAX_HP,
    partnerHp: MAX_HP,
    over: false,
    victory: false,
    log: [`A wild ${SPECIES[enemy.speciesId].name} attacks!`],
    charge: 0,
  };
}

function damageRoll(power: number, rng: Rng, critBonus = 0): { dmg: number; crit: boolean } {
  const variance = 1 + (rng() * 2 - 1) * VARIANCE;
  const crit = rng() < CRIT_CHANCE + critBonus;
  return { dmg: Math.max(1, Math.round(power * variance * (crit ? CRIT_MULT : 1))), crit };
}

/** One turn: partner acts, then the enemy retaliates. Pure. */
export function resolveTurn(state: BattleState, action: BattleOrder, rng: Rng): BattleState {
  if (state.over) return state;

  const order = BATTLE_ORDERS[action];
  const perks = personalityBonus(computePersonality(state.partner.history));
  const log = [...state.log];
  let enemyHp = state.enemyHp;
  let partnerHp = state.partnerHp;
  let charge = state.charge;
  let enemySpecialUsed = state.enemySpecialUsed ?? false;

  // focus: a charged strike (×2) consumes the meter; otherwise build it
  let charged = false;
  if (order.charges) {
    if (charge >= 1) {
      charged = true;
      charge = 0;
    } else {
      charge = Math.min(1, charge + 0.5);
    }
  }

  // partner acts per its order
  const roll = damageRoll(state.partner.basePower, rng, (order.critBonus ?? 0) + perks.critBonus);
  const { dmg: rolledDmg, crit } = roll;
  const dealt = Math.max(1, Math.round(rolledDmg * order.dealt * perks.dealt * (charged ? 2 : 1)));
  enemyHp -= dealt;
  log.push(
    charged
      ? `${SPECIES[state.partner.speciesId].name} unleashes a charged strike for ${dealt}!`
      : `${SPECIES[state.partner.speciesId].name} hits ${SPECIES[state.enemy.speciesId].name} for ${dealt} (${action}).`,
  );

  // enemy acts (if still standing): boss special > normal attack, dodgeable
  let taken = 0;
  let dodged = false;
  let bossSpecial = false;
  if (enemyHp > 0) {
    const bossHalf = (state.enemy.maxHp ?? MAX_HP) / 2;
    bossSpecial = state.enemy.boss === true && !enemySpecialUsed && enemyHp <= bossHalf;
    if (bossSpecial) {
      enemySpecialUsed = true;
      log.push(`${SPECIES[state.enemy.speciesId].name} unleashes its special!`);
    }
    const dodge = order.dodgeChance !== undefined && rng() < order.dodgeChance;
    if (dodge) {
      dodged = true;
      log.push(`${SPECIES[state.partner.speciesId].name} dodges!`);
      // cautious counterattack: half power, deterministic
      const counter = Math.max(1, Math.round(state.partner.basePower * 0.5));
      enemyHp -= counter;
      log.push(`Counter hits ${SPECIES[state.enemy.speciesId].name} for ${counter}.`);
    } else {
      const enemyRoll = damageRoll(state.enemy.basePower, rng);
      taken = enemyRoll.dmg * order.taken * perks.taken * (bossSpecial ? 1.8 : 1);
      partnerHp -= Math.max(1, Math.round(taken));
      log.push(`${SPECIES[state.enemy.speciesId].name} strikes back for ${Math.max(1, Math.round(taken))}.`);
    }
  }

  const over = enemyHp <= 0 || partnerHp <= 0;
  if (over) {
    log.push(enemyHp <= 0 ? "Victory! The wild creature flees." : "Your partner is down...");
  }

  const lastTurn: TurnEvents = {
    crit,
    dealt,
    taken: !dodged && enemyHp > 0 ? Math.max(1, Math.round(taken)) : 0,
    dodged,
    bossSpecial,
    over,
    victory: over && enemyHp <= 0,
  };

  return {
    ...state,
    enemyHp: Math.max(0, enemyHp),
    partnerHp: Math.max(0, partnerHp),
    over,
    victory: over && enemyHp <= 0,
    log,
    lastOrder: action,
    charge,
    enemySpecialUsed,
    lastTurn,
  };
}
