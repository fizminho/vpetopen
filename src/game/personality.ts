/** Personality derived from care history; grants combat perks so raising
 * shapes fighting *style*, not just numbers (r/digimon combat thread). */
import type { CareHistory } from "./creature";

export type Personality = "bold" | "careful" | "playful";

export function computePersonality(h: CareHistory): Personality {
  if (h.trains >= 10 && h.wins >= 5) return "bold";
  if (h.plays >= 10) return "playful";
  return "careful";
}

export function personalityBonus(p: Personality): { dealt: number; taken: number; critBonus: number } {
  switch (p) {
    case "bold":
      return { dealt: 1.15, taken: 1.15, critBonus: 0 };
    case "careful":
      return { dealt: 0.9, taken: 0.85, critBonus: 0 };
    case "playful":
      return { dealt: 1, taken: 1, critBonus: 0.1 };
  }
}
