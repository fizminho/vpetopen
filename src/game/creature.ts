/** Creature state model. Pure functions only: every action returns a new
 * state, nothing mutates. Time is measured in ms; HOUR is the tick unit
 * used by tests and the UI. */

export interface Creature {
  speciesId: string;
  /** 0..100: full = well fed. Decays over time. */
  hunger: number;
  /** 0..100: full = rested. Decays awake, recovers asleep. */
  energy: number;
  /** 0..100: decays over time, faster while starving. 0 = feral. */
  loyalty: number;
  basePower: number;
  wins: number;
  /** 0..50, starts at 10. Feeding raises it, training/play/battles lower it. */
  weight: number;
  /** Set by starvation or obesity; cleared by medicine. Sick pets refuse effort. */
  sick: boolean;
  /** Lifetime care counters: drive branching evolution and personality. */
  history: CareHistory;
  /** Rare tint variant (~1/50 wild spawns). */
  shiny?: boolean;
  sleeping: boolean;
  feral: boolean;
}

export const HOUR = 60 * 60 * 1000;

export interface CareHistory {
  feeds: number;
  trains: number;
  plays: number;
  cares: number;
  battles: number;
  wins: number;
  sicknesses: number;
}

export function newHistory(): CareHistory {
  return { feeds: 0, trains: 0, plays: 0, cares: 0, battles: 0, wins: 0, sicknesses: 0 };
}

/** Stat decay per hour (awake). */
const HUNGER_DECAY_PER_HOUR = 2;
const ENERGY_DECAY_PER_HOUR = 3;
const LOYALTY_DECAY_PER_HOUR = 1;
const LOYALTY_STARVING_EXTRA_PER_HOUR = 3; // on top, when hunger < 20
const ENERGY_RECOVERY_PER_HOUR_ASLEEP = 10;

export function newCreature(speciesId: string): Creature {
  return {
    speciesId,
    hunger: 80,
    energy: 80,
    loyalty: 60,
    basePower: 8,
    wins: 0,
    weight: 10,
    sick: false,
    history: newHistory(),
    sleeping: false,
    feral: false,
  };
}

const clamp = (n: number) => Math.max(0, Math.min(100, n));

/** Advance the creature by dt ms. Pure. */
export function tick(state: Creature, dt: number): Creature {
  const hours = dt / HOUR;
  if (state.feral) return state;

  const hunger = clamp(state.hunger - HUNGER_DECAY_PER_HOUR * hours);
  const starving = hunger < 20;

  // Sickness: starvation or obesity makes the pet sick; it stays sick until treated.
  const sick = state.sick || hunger === 0 || state.weight > 40;
  const sicknesses = sick && !state.sick ? state.history.sicknesses + 1 : state.history.sicknesses;

  const energy = state.sleeping
    ? clamp(state.energy + ENERGY_RECOVERY_PER_HOUR_ASLEEP * hours)
    : clamp(state.energy - ENERGY_DECAY_PER_HOUR * hours);

  let loyalty = state.loyalty - LOYALTY_DECAY_PER_HOUR * hours;
  if (starving) loyalty -= LOYALTY_STARVING_EXTRA_PER_HOUR * hours;
  loyalty = clamp(loyalty);

  const feral = loyalty === 0 ? true : state.feral;

  return { ...state, hunger, energy, loyalty, sick, feral, history: { ...state.history, sicknesses } };
}

function apply(state: Creature, patch: Partial<Creature>): Creature {
  return { ...state, ...patch };
}

/** Feed raises hunger by `amount`, bounded at 100. Wakes nothing. */
export function feed(state: Creature, amount: number): Creature {
  if (state.feral) return state;
  return apply(state, {
    hunger: clamp(state.hunger + amount),
    weight: clampWeight(state.weight + amount / 30),
    history: { ...state.history, feeds: state.history.feeds + 1 },
  });
}

/** Train: +loyalty +power, costs hunger and energy. No-op when feral. */
export function train(state: Creature): Creature {
  if (state.feral || state.sick) return state;
  return apply(state, {
    loyalty: clamp(state.loyalty + 6),
    basePower: state.basePower + 1,
    hunger: clamp(state.hunger - 8),
    energy: clamp(state.energy - 12),
    weight: clampWeight(state.weight - 2),
    history: { ...state.history, trains: state.history.trains + 1 },
  });
}

/** Play: +loyalty, -energy, sheds a little weight. Refused when sick, asleep or feral. */
export function play(state: Creature): Creature {
  if (state.feral || state.sick || state.sleeping) return state;
  return apply(state, {
    loyalty: clamp(state.loyalty + 6),
    energy: clamp(state.energy - 10),
    weight: clampWeight(state.weight - 1),
    history: { ...state.history, plays: state.history.plays + 1 },
  });
}

/** Medicine clears sickness. No-op when feral. */
export function medicine(state: Creature): Creature {
  if (state.feral) return state;
  return apply(state, { sick: false });
}

const clampWeight = (n: number) => Math.max(0, Math.min(50, n));

/** Toggle sleep. A feral creature cannot be put to sleep. */
export function sleep(state: Creature): Creature {
  if (state.feral) return state;
  return apply(state, { sleeping: !state.sleeping });
}

/** Care (pet/play): +loyalty, scaled by how well-fed the creature is. */
export function care(state: Creature): Creature {
  if (state.feral) return state;
  const bonus = state.hunger >= 60 ? 8 : state.hunger >= 30 ? 4 : 1;
  return apply(state, { loyalty: clamp(state.loyalty + bonus), history: { ...state.history, cares: state.history.cares + 1 } });
}

/** Record a battle win: +power, +loyalty. */
export function recordWin(state: Creature): Creature {
  return apply(state, {
    wins: state.wins + 1,
    loyalty: clamp(state.loyalty + 5),
    basePower: state.basePower + 1,
    history: { ...state.history, battles: state.history.battles + 1, wins: state.history.wins + 1 },
  });
}
