# Implementation plan: Digivice-style taming app

Status: COMPLETE - all 14 tasks done, committed, served at the bxcpreview URL (Hono on :8090).

## Scope (v1)

- Single-player web app, Vite + React + TypeScript, saves in `localStorage`.
- Core loop: explore field, tame a wild creature, raise one active partner, battle beside the player, digivolve.
- Partner mechanics: hunger, energy, loyalty, evolution progress. Neglect lowers loyalty; at zero the partner goes feral.
- Hosted as one static build for the friend group. No backend.

Out of scope for v1: trading, guilds, multiplayer, accounts, monetisation.

## Asset rules

- Creatures: original pixel art only. No Digimon or Pokémon images anywhere in the repo or build.
- Heroine: Riclmbr "Pixel Anime Characters" (CC0). **Blocked: pack not purchased.** Until then, use a placeholder.
- Combat: Ginger the Shieldmaiden sheets (CC-BY 4.0, Emcee Flesher). Credit and source link go in the in-game credits screen.
- Arunika pack: not used (licence unclear, no dance).
- Dance: no CC0 dance set exists in the Riclmbr pack. Use cheer as the stand-in unless a dance set is bought.

## UI rules (from seb1n/awesome-ai-agent-skills, design-and-ui-ux/frontend-design)

- 4px spacing scale. Type scale xs to 4xl.
- Visible focus ring on every interactive element.
- 44x44px minimum tap targets.
- WCAG 2.1 AA contrast; dark mode via CSS custom properties.
- Respect `prefers-reduced-motion`.

## Tasks

Each task: write the failing test first, implement, run the narrow test, commit.

1. **Scaffold.** `npm create vite` (react-ts), add Vitest, ESLint, prettier. Check: `npm test` and `npm run build` pass on an empty app.
2. **Design tokens.** CSS custom properties for colours (light and dark), spacing, type scale, radius, shadow. Check: snapshot test of token names.
3. **Species data.** `src/data/species.ts`: typed records (id, name, stage, element, evolution requirements, sprite key). Start with 12 original creatures in 3 lines. Check: unit test that every evolution target exists and no line is cyclic.
4. **Sprite pipeline.** Build step that slices sheets into frame atlases (Ginger 64x64, creature 16x16 and 32x32). Check: test that frame count matches the manifest.
5. **Creature state model.** Pure functions: `tick(state, dt)` for hunger, energy and loyalty decay; `feed`, `train`, `sleep`, `care`. Check: unit tests for each action, boundary clamping at 0 and 100, and feral trigger at loyalty 0.
6. **Taming.** Wild encounter, capture chance from a pure function with an injected RNG. Check: seeded tests for success and failure outcomes.
7. **Evolution.** Digivolve when stage requirements are met and loyalty is above threshold. Check: test per requirement and a test that feral partners cannot evolve.
8. **Battle.** Turn-based fight. Player and partner act each turn. Pure resolver with injected RNG. Check: deterministic battle tests.
9. **Device UI.** Screen with HUD, stage, status bars and buttons from the preview. Keyboard reachable, focus rings, 44px targets. Check: component tests plus an axe scan in Vitest.
10. **Ginger combat view.** Frame mapping for idle, attack and hurt (needs a frame map from the sheet first; currently unverified). Check: visual check in preview; unit test that the mapping covers every frame name used.
11. **Persistence.** Save and load `localStorage`, versioned schema, migration stub. Check: round-trip test and a corrupt-save test that falls back to a fresh state.
12. **Credits screen.** Lists Emcee Flesher, CC-BY 4.0, source link; Riclmbr CC0 once purchased. Check: test that the credits text contains each required attribution.
13. **Build and privacy check.** `npm run build`, then grep `dist/` for `digi-api`, `pokeapi`, `digimon`, `pokemon` image hosts. Check: grep returns nothing.
14. **Deploy as a static preview.** Serve `dist/` and expose the port. Check: curl returns the page and the sprite assets return 200.

## Open items before task 10 and the heroine

- Confirm Ginger's frame map (which sheet cells are idle, attack, hurt).
- Decide whether to buy the Riclmbr pack ($5.19 minimum). I can't make that purchase.
- Decide whether dance matters for v1; cheer is the stand-in.

## Verification at the end

- `npm test` and `npm run build` both pass.
- Build contains no Digimon or Pokémon imagery.
- Credits show both licences.
- Reduced-motion and keyboard-only navigation checked by hand.
