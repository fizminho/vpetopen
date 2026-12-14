/** Creature mood derived from its stats. Priority: sick > hungry > tired >
 * grumpy > happy. Used by the device screen for the speech-bubble emote. */
import type { Creature } from "./creature";

export interface Mood {
  emote: string;
  label: string;
}

export const MOODS: Record<string, Mood> = {
  sick: { emote: "🤒", label: "sick" },
  hungry: { emote: "🍽️", label: "hungry" },
  tired: { emote: "🥱", label: "tired" },
  grumpy: { emote: "😠", label: "grumpy" },
  happy: { emote: "😊", label: "happy" },
};

export function computeMood(c: Creature): keyof typeof MOODS {
  if (c.sick) return "sick";
  if (c.hunger < 25) return "hungry";
  if (c.energy < 25) return "tired";
  if (c.loyalty < 40) return "grumpy";
  return "happy";
}
