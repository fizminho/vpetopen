/** Taming: wild encounters and capture attempts. Pure, with an injected
 * Rng so tests are deterministic. */
import { SPECIES_LIST, SPECIES, type Species } from "../data/species";
import { newCreature, type Creature } from "./creature";

export type Rng = () => number;

export interface WildEncounter {
  speciesId: string;
  basePower: number;
  /** Rare tint variant: ~1 in 50 wild spawns. */
  shiny?: boolean;
}

const TAME_BASE = 0.55;
const TAME_POWER_PENALTY = 0.012; // per point of base power

export function captureChance(wild: WildEncounter): number {
  const chance = TAME_BASE - wild.basePower * TAME_POWER_PENALTY;
  return Math.max(0.05, Math.min(0.95, chance));
}

export interface TameResult {
  success: boolean;
  /** A newly tamed creature on success (feral=false, loyalty reset). */
  creature?: Creature;
  chance: number;
}

/** Try to tame a wild creature. `rng()` returns 0..1; roll < chance wins. */
export function attemptTame(wild: WildEncounter, rng: Rng): TameResult {
  const chance = captureChance(wild);
  const roll = rng();
  if (roll < chance) {
    const creature = newCreature(wild.speciesId);
    creature.basePower = wild.basePower;
    if (wild.shiny) creature.shiny = true;
    return { success: true, creature, chance };
  }
  return { success: false, chance };
}

/** Wild encounters favour early stages: weight falls off with stage. */
const STAGE_WEIGHTS = [6, 3, 1.5, 0.5];

function weightedSpecies(rng: Rng): Species {
  const total = SPECIES_LIST.reduce((sum, s) => sum + STAGE_WEIGHTS[s.stage - 1], 0);
  let roll = rng() * total;
  for (const s of SPECIES_LIST) {
    roll -= STAGE_WEIGHTS[s.stage - 1];
    if (roll <= 0) return s;
  }
  return SPECIES_LIST[0];
}

const SHINY_RATE = 0.02;

export function rollWildEncounter(rng: Rng): WildEncounter {
  const s = weightedSpecies(rng);
  return { speciesId: s.id, basePower: s.basePower, shiny: rng() < SHINY_RATE ? true : undefined };
}

/** Look up the full species record for an encounter (UI helper). */
export const encounterSpecies = (wild: WildEncounter) => SPECIES[wild.speciesId];
