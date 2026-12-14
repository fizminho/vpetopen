/** Breeding (v3): two well-cared-for pets produce an egg that hatches into a
 * stage-1 child of one parent's line, with a care-history bias and a chance
 * to inherit a shiny tint. Pure functions with an injected Rng. */
import { SPECIES_LIST, SPECIES, type Species } from "../data/species";
import { newCreature, type CareHistory, type Creature } from "./creature";
import type { Rng } from "./taming";

const LOYALTY_REQUIRED = 80;
const SHINY_INHERIT_CHANCE = 0.25;
const BIAS_THRESHOLD = 15; // parent counters above this bias the child
const BIAS_AMOUNT = 5;
const ENERGY_COST = 20;
const LOYALTY_COST = 10;

export function canBreed(a: Creature, b: Creature): boolean {
  return !!SPECIES[a.speciesId] && !!SPECIES[b.speciesId] && !a.feral && !b.feral && !a.sick && !b.sick && a.loyalty >= LOYALTY_REQUIRED && b.loyalty >= LOYALTY_REQUIRED;
}

/** Every eligible index pair in the roster. */
export function eligiblePairs(pets: Creature[]): Array<[number, number]> {
  const pairs: Array<[number, number]> = [];
  for (let i = 0; i < pets.length; i++) {
    for (let j = i + 1; j < pets.length; j++) {
      if (canBreed(pets[i], pets[j])) pairs.push([i, j]);
    }
  }
  return pairs;
}

function lineStage1(speciesId: string): Species | undefined {
  const species = SPECIES[speciesId];
  if (!species) return undefined;
  const line = SPECIES_LIST.filter((s) => s.element === species.element).sort((x, y) => x.stage - y.stage);
  return line[0];
}

/** Combine the parents' histories: dominant counters pass down as a head start. */
function childHistory(a: CareHistory, b: CareHistory): CareHistory {
  const bias = (key: keyof CareHistory) => (a[key] >= BIAS_THRESHOLD || b[key] >= BIAS_THRESHOLD ? BIAS_AMOUNT : 0);
  return {
    feeds: 0,
    trains: bias("trains"),
    plays: bias("plays"),
    cares: bias("cares"),
    battles: 0,
    wins: 0,
    sicknesses: 0,
  };
}

export interface BreedResult {
  ok: boolean;
  child?: Creature;
  /** The parents after paying the breeding cost (apply these to the roster). */
  parents?: [Creature, Creature];
  reason?: string;
}

export function breed(a: Creature, b: Creature, rng: Rng): BreedResult {
  if (!canBreed(a, b)) {
    return { ok: false, reason: "Both pets must be healthy and loyal (loyalty ≥ 80)." };
  }
  // rolls: 0 = which parent's line, 1 = shiny inheritance
  const lineParent = rng() < 0.5 ? a : b;
  const childSpecies = lineStage1(lineParent.speciesId);
  if (!childSpecies) return { ok: false, reason: "A parent has no valid evolution line." };
  const child = newCreature(childSpecies.id);
  child.loyalty = 75;
  child.history = childHistory(a.history, b.history);
  const shinyRoll = rng();
  const shiny = (a.shiny || b.shiny) && shinyRoll < SHINY_INHERIT_CHANCE;
  if (shiny) child.shiny = true;
  const pay = (p: Creature): Creature => ({
    ...p,
    energy: Math.max(0, p.energy - ENERGY_COST),
    loyalty: Math.max(0, p.loyalty - LOYALTY_COST),
  });
  return { ok: true, child, parents: [pay(a), pay(b)] };
}
