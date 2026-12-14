/** Battle juice (game-feel): maps a battle turn's events to a feedback
 * bundle. Pure — the UI applies shake/flash/hit-stop/pop as visuals only;
 * nothing here touches the simulation. Tiers follow the game-feel skill:
 * normal hit = medium, crit/special/finishing blow = large. */

export interface TurnEvents {
  crit: boolean;
  /** damage the partner dealt this turn */
  dealt: number;
  /** damage the partner took this turn; undefined when the enemy went down first */
  taken?: number;
  /** enemy fired its special move this turn */
  bossSpecial?: boolean;
  /** cautious dodged the enemy attack this turn */
  dodged?: boolean;
  over: boolean;
  victory: boolean;
}

export interface FeedbackOptions {
  /** player setting: shrink shake/flash/hit-stop to near zero */
  reduceEffects?: boolean;
}

export interface Feedback {
  tier: "medium" | "large";
  shakeMs: number;
  hitstopMs: number;
  flash: boolean;
  /** damage-number pop */
  pop: boolean;
  /** damage numbers to float (dealt on the enemy, taken on the partner) */
  dealt: number;
  taken?: number;
}

export function battleFeedback(ev: TurnEvents, opts: FeedbackOptions = {}): Feedback {
  const large = ev.crit || ev.bossSpecial || ev.over;
  const reduce = opts.reduceEffects === true;
  return {
    tier: large ? "large" : "medium",
    shakeMs: reduce ? 0 : large ? 320 : 180,
    hitstopMs: reduce ? 0 : large ? 100 : 40,
    flash: large && !reduce,
    pop: true,
    dealt: ev.dealt,
    taken: ev.taken,
  };
}
