# v-pet taming app

A Digimon-v-pet-inspired creature-raising web app: tame, raise, battle and breed
original pixel creatures inside a fixed-size virtual Digivice.

## Stack
- **Backend/server**: Hono (TypeScript, `server/`) — serves `dist/` + JSON API
- **Frontend**: React + Vite (`src/`), pure TypeScript game modules (`src/game/`)
- **Tests**: Vitest + Testing Library (`test/`, 202 tests)

## Run
```bash
npm install
npm run build
npx tsx server/main.ts        # serves on PORT (default 3000)
npm test                      # vitest run
npm run sprites               # regenerate procedural creature sprites (Python + Pillow)
```

## Features
- v-pet device UI: fixed-size Digivice shell, LCD screen, A/B/C buttons + keyboard mirror,
  screen loop (main / battle / dex / shop / game / settings); screens stay mounted across switches
- Care sim: stat decay, moods/emotes, weight + sickness, gentle offline catch-up,
  multi-pet roster (schema v4 migrations), breeding with care-history inheritance
- Combat: battle orders (aggressive / cautious / focus), personality perks,
  coliseum boss quest with special moves, battle juice (shake / flash / hit-stop / damage pops)
- Bestiary with care-based branching evolution and shiny variants
- Credits economy + shop + tap-rush mini-game, PWA manifest, reduced-motion + a11y support

## Assets & licences
All creature sprites are original, procedurally generated (`scripts/build_creature_sprites.py`).
See `docs/ART-GUIDE.md` and the in-app credits screen for full licence records.
