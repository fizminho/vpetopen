/** Evolution: digivolve a partner when its species requirements are met.
 * Feral partners can never evolve; final stages are the end of the line.
 * Pure functions. */
import { SPECIES, type Species } from "../data/species";
import type { Creature } from "./creature";

export interface EvolutionRequirements {
  loyalty: number;
  wins: number;
}

export function evolutionRequirements(speciesId: string): EvolutionRequirements | null {
  return SPECIES[speciesId]?.evolveNeeds ?? null;
}

function nextStage(c: Creature): Species | null {
  const next = pickBranch(c);
  return next ? (SPECIES[next] ?? null) : null;
}

export function canEvolve(c: Creature): boolean {
  if (c.feral) return false;
  const req = evolutionRequirements(c.speciesId);
  if (!req) return false;
  return c.loyalty >= req.loyalty && c.wins >= req.wins;
}

/** Evolve the partner. Returns null when evolution is not allowed. */
export function evolve(c: Creature): Creature | null {
  const next = nextStage(c);
  if (!next || !canEvolve(c)) return null;
  // power carries over from the wild/earned base, boosted by the new stage
  const powerGain = next.basePower - SPECIES[c.speciesId].basePower;
  return { ...c, speciesId: next.id, basePower: c.basePower + powerGain };
}

/** Care-based branch targets for a species (null when it has none). */
export function evolutionBranches(speciesId: string): Species["branches"] | null {
  return SPECIES[speciesId]?.branches ?? null;
}

/** Choose the evolution target from care history: first satisfied branch,
 * else the species' default path. */
export function pickBranch(c: Creature): string {
  const branches = evolutionBranches(c.speciesId) ?? [];
  const h = c.history;
  for (const b of branches) {
    if (b.requires.trainsAtLeast !== undefined && h.trains < b.requires.trainsAtLeast) continue;
    if (b.requires.playsAtLeast !== undefined && h.plays < b.requires.playsAtLeast) continue;
    if (b.requires.sicknessesAtMost !== undefined && h.sicknesses > b.requires.sicknessesAtMost) continue;
    return b.into;
  }
  return SPECIES[c.speciesId]?.evolvesInto ?? "";
}
