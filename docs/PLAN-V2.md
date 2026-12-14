# Improvement plan (v2): taming app

Status: COMPLETE - Phases A-D all done (14 tasks), 171 tests, live at the bxcpreview URL.
what players say they want, based on Reddit threads (r/tamagotchi, r/digimon) and
the open-source vpet "HATCH" (github.com/SamFirn/hatch).

## What the research says is missing from v1

From **HATCH** (reference repo):
- Care-based *branching* evolution (how you raise it decides what it becomes) — v1 has fixed linear lines.
- A collection bestiary ("records every species you raise!") — v1 has none.
- Illness, moods, day–night — v1 has only 3 stats.
- Mini-games — v1 has none.

From **r/digimon "ideal combat"** thread:
- Orders/behaviour in battle (aggressive / cautious / defend-focused), not just Attack/Defend.
- Raising should affect the creature's *style*, not just numbers (personality-driven AI).
- Boss battles / coliseum quest with XP + item rewards (from the Digitama 20th/X thread).

From **r/tamagotchi threads**:
- Pets must be *expressive*: react, get moody, refuse to listen ("If you can just feed them, the relationship is one sided").
- Weight & sickness mechanics (Metamon thread), gentle handling of offline time:
  community consensus = "good stuff happens while you're away, bad stuff caps" + a
  visible pre-crisis warning (skull emote) instead of silent off-screen death.
- Animation! Multiple expressions/frames ("more animations" is the #1 request on the Digitama thread) — v1 shows static frames.
- Customization/decorating (devices, habitats) — later phase.

## Phases (each task test-first, then commit, then live preview)

### Phase A — Make it feel alive (highest impact, lowest art cost)
1. **Sprite animation loop.** CSS `steps()` cycling of atlas frames: heroine idle/run/attack,
   Ginger idle→attack on battle actions, creatures idle bounce (2-frame bob via transform).
   Test: animation duration/steps computed from the manifest; reduced-motion pauses it.
2. **Moods & expressions.** `mood` derived from stats (happy / hungry / tired / grumpy / sick);
   speech-bubble emote above the creature (5 emoticon states — cheap, expressive).
   Test: pure `computeMood(state)` + emote renders the right label per state.
3. **Weight, sickness, care depth.** New stats: weight (feed raises it, battle/train lowers),
   `sick` flag from neglect or overweight; Medicine + Play actions; sick partners refuse
   training. Test: weight drift math, sickness triggers, medicine clears it.
4. **Gentle offline catch-up.** Cap negative drift while away (never feral/dead off-screen);
   show a "while you were away" report + warning emote when stats are low.
   Test: tick with large dt clamps decay; report lists what happened.

### Phase B — Deeper raising & evolution
5. **Care-based branching evolution.** Each species gains 2 optional branch targets chosen by
   how it was raised (e.g. trained-hard vs cared-gentle leads to different stage 3).
   Data-driven `evolutionRules` table. Test: branch selection from care history flags.
6. **Care history tracking.** Record feed/train/battle/care counts + sicknesses on the save
   (schema v2 with migration). Feeds phase 5. Test: migration from v1 save preserves stats.
7. **Bestiary.** Every species ever tamed (and every wild one seen) recorded in a Dex screen
   with silhouette for uncaught. Test: dex records tames and sightings, persists.

### Phase C — Combat that rewards raising
8. **Battle orders.** Aggressive / Cautious / Focus (replaces bare Attack): changes damage
   taken vs dealt trade-off. Test: pure resolver honours order effects deterministically.
9. **Personality-driven style.** Care history picks a personality (bold / careful / playful);
   personality grants passive perks (bold +dmg -def, careful dodge chance, playful crit).
   Test: perk math per personality.
10. **Boss / coliseum quest.** A 3-fight quest chain with a boss (higher HP, special moves),
    granting credits + a rare item on clear; weekly rotation. Test: quest state machine.

### Phase D — Charm & retention
11. **Mini-game** (reflex tap game) to earn credits/treats. Test: score → reward math.
12. **Credits economy + shop.** Spend credits on treats/medicine/habitat decorations.
    Test: purchase math, inventory persistence.
13. **Rare variants.** 1-in-50 shiny tint variants recorded separately in the dex.
    Test: seeded RNG variant flag + dex entry.
14. **PWA install + notification nudge** (optional): installable, optional local reminder
    when the pet is in a pre-crisis state. Test: manifest + service worker registration.

## Deferred (from research, too big for now)
- Town building / multiple pets / breeding & generations (r/tamagotchi town thread) — v3 scope.
- Trading & multiplayer — still out of scope.
- Redrawn 32×32 creature sprites & real hand-drawn heroine frames — art task, parallel track.
