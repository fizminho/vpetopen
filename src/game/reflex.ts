/** Tap-reflex mini-game scoring. Capped: a round pays at most 30 credits
 * (15 taps) so fast tapping/auto-clickers cannot gear the whole shop. */
export const REFLEX_TAP_CAP = 15;
export const REFLEX_CREDITS_PER_TAP = 2;

export function reflexReward(taps: number): number {
  const validTaps = Number.isFinite(taps) ? Math.max(0, Math.floor(taps)) : 0;
  return Math.min(validTaps, REFLEX_TAP_CAP) * REFLEX_CREDITS_PER_TAP;
}
