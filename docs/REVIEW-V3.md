# Post-completion review (v2) → improvement plan for v3

Reviewed against the installed gamedev skills: **game-feel**, **game-ai**, **save-systems**,
**game-ui-ux**. Phases A–D are done and solid: pure simulation, injected RNG, versioned saves
with migrations, event-driven ticks, reduced-motion support, testable reward math. The plan
below is what the skills say is missing or weak, prioritised.

## Findings by area

### 1. Game feel — battle has no juice (highest impact)
`resolveTurn` output is text log lines only. Hits, crits, victory and care actions have no
visual/audio feedback, so combat reads flat. Per the game-feel tiers:

| Event | Tier | Feedback bundle |
|---|---|---|
| normal hit | medium | panel micro-shake (0.3 trauma-equivalent), damage number pop, hit flash |
| crit / boss hit | large | stronger shake, hit-stop ~0.1s (pause the steps() animation), zoom pulse |
| feed / care / play | small | creature squash-and-stretch pop (TRANS_BACK overshoot via CSS) |
| victory / evolution | large | flash + emote burst |

Rules to respect: effects never change the simulation; every effect returns to rest; add a
"reduce flashing/shake" setting alongside the existing reduced-motion support; hit-stop must
not eat queued clicks (< 0.15s).

### 2. Battle depth — orders and personality are nearly the same knob
`BATTLE_ORDERS` and `personalityBonus` are both flat dealt/taken multipliers that multiply
together, so Cautious+Careful ≈ Focus, and Aggressive+Bold is just "numbers up". The plan
promised boss *special moves*; the boss currently only has more HP/power (`QUEST_FIGHTS`).

Improvements:
- Differentiate orders: **cautious** = dodge chance + counterattack on dodge; **focus** =
  builds a charge meter, next attack ×2; **aggressive** = +crit chance, +taken.
- Enemy behaviour per species: a tiny FSM (aggressive bosses attack twice at low HP,
  cautious enemies heal once). One priority-ordered action table is enough — no BT needed.
- Personality should be *visible in the resolver log* ("bold partner presses the attack").

### 3. Save system — resilient but silent on data loss
Solid: version field, sequential migrations, `validCreature` range validation. Gaps per
save-systems checklist:
- **Corrupt/invalid saves are deleted silently** (`catch { localStorage.removeItem }`).
  A shiny stage-3 tamed over weeks should not vanish on one bad write. Write the previous
  good save to a `*.bak` key before overwriting, and on parse failure fall back to the bak
  and tell the player.
- **Newer-version saves are refused by being deleted.** Refuse but *keep the raw string* in a
  quarantine key so a downgrade doesn't destroy it.
- Wallet/dex/quest are optional and unvalidated — validate shapes during migration instead
  of trusting them at use sites.
- Offline report omits weight and the "sickness avoided" event fires even when nothing was
  at risk; make events conditional.

### 4. Economy balance — tap-rush is a money printer
`reflexReward = taps * 2` with no cap in the 3s window: an auto-clicker or fast tapping
gears the whole shop. Fix: diminishing reward per tap within a round, or a flat score cap
per round (e.g. reward = min(taps, 15) * 2). Also: **decoration (25 credits) is inventory
with no effect** — make purchased decorations render in the habitat so spending is visible.

### 5. UI/UX — accessibility and mobile polish
- Danger is colour-only (red bar < 20). Add an icon/emote next to low bars (colour-blind rule).
- Stat/mood values are derived inline three times per render; hoist `computeMood` once.
- Fixed `maxWidth: 560` device panel: verify at 360px-wide phones and 2560×1080 — bars should
  stretch, buttons wrap (they do) — screenshot sweep recommended.
- Bestiary/shop/battle screens: confirm one control is focused on open for keyboard flow.

### 6. Content gaps vs the original research (v3 scope)
From the deferred list, in rough order of community demand:
1. **Multiple pets / roster rotation** — the save already has a single `creature`; extend to
   a list with an active slot (biggest schema change; do migrations first).
2. **Breeding / generations** — pairs cared to high loyalty produce an egg with inherited
   care-history bias.
3. **Trading / multiplayer** — still out of scope; needs server authority, do not use the
   local save as the source of truth.
4. **Art track**: procedural creature frames + hand-drawn heroine frames remain the visual
   ceiling; per create-game-assets, batch them with a style guide + licence record.

## Suggested v3 task order (test-first per task, as before)

1. Battle juice bundle (shake/flash/number pops/hit-stop) + settings toggles — small, high impact.
2. Order/personality differentiation + boss special move FSM (pure resolver tests).
3. Save .bak/quarantine + conditional offline events — protects player progress.
4. Tap-rush reward cap + decoration rendering.
5. UI accessibility sweep (icons on danger, focus-on-open, responsive screenshots).
6. Multiple pets schema (v4 migration) — unlock breeding afterwards.
7. Breeding/generations.
8. Art batch (procedural frames + heroine redraw).
