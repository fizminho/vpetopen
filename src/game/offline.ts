/** Gentle offline catch-up: time passes while the app is closed, but bad
 * outcomes are capped. Community consensus (r/tamagotchi Metamon thread):
 * decay keeps checking-ins meaningful, yet nothing irreversible (feral,
 * sickness, weight gain) happens off-screen. */
import { HOUR, type Creature } from "./creature";

export interface OfflineReport {
  awayHours: number;
  hungerLost: number;
  energyLost: number;
  loyaltyLost: number;
  events: string[];
}

const FLOOR = { hunger: 5, energy: 5, loyalty: 15 };

function decayOne(value: number, perHour: number, hours: number, floor: number): number {
  return Math.max(floor, value - perHour * hours);
}

export function tickOffline(state: Creature, dt: number): { creature: Creature; report: OfflineReport } {
  const hours = dt / HOUR;
  if (state.feral || hours <= 0) {
    return {
      creature: state,
      report: { awayHours: Math.max(0, hours), hungerLost: 0, energyLost: 0, loyaltyLost: 0, events: [] },
    };
  }

  const hunger = decayOne(state.hunger, 2, hours, FLOOR.hunger);
  const energy = state.sleeping
    ? Math.min(100, state.energy + 10 * hours)
    : decayOne(state.energy, 3, hours, FLOOR.energy);
  const loyalty = decayOne(state.loyalty, 1, hours, FLOOR.loyalty);

  const events: string[] = [];
  // Report the avoided sickness only when the pet actually was at risk
  // (would have starved, or was already obese) while the app was closed.
  if (!state.sick && (state.hunger - 2 * hours <= 20 || state.weight > 40)) {
    events.push("sickness avoided while away");
  }

  return {
    creature: { ...state, hunger, energy, loyalty, sick: state.sick },
    report: {
      awayHours: hours,
      hungerLost: state.hunger - hunger,
      energyLost: state.energy - energy,
      loyaltyLost: state.loyalty - loyalty,
      events,
    },
  };
}
