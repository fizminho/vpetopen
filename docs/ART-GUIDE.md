# Art style guide & licence record

All creature art in this project is **original, procedurally generated pixel art**
(`scripts/build_creature_sprites.py`, Python + Pillow). No existing IP (Digimon,
Tamagotchi, Pokémon) is traced, downscaled, or repainted. The Digimon API
(digi-api.com) is metadata-only for us: its illustrations are copyrighted and are
never converted into sprites.

## Style rules

- Canvas: 16×16 RGBA per frame, transparent background.
- Palettes per element (fixed, in `PALETTES`):
  - ember: body `rgb(230,90,40)`, accent `rgb(255,170,60)`, dark `rgb(140,40,20)`
  - verdant: body `rgb(70,160,80)`, accent `rgb(150,220,110)`, dark `rgb(30,90,45)`
  - volt: body `rgb(240,200,50)`, accent `rgb(255,245,150)`, dark `rgb(160,120,20)`
- Eye pixels: `rgb(20,20,30)` at `(cx±2, cy−scale+5)`.
- Stage features stack: stage ≥ 2 adds an accent crown pixel; ≥ 3 adds horn
  pixels; ≥ 4 adds a glowing accent crest.
- Shapes: `blob` (stage 1), `quadruped` / `bird` (stage 2–3), `bipedal` (stage 3–4).
- Outline-free "chunky pixel" look; 1px dark shade on legs/beak only.

## Generated outputs (per species)

| File | Content |
|---|---|
| `<key>.png` | static 16×16 sprite |
| `<key>_shiny.png` | gold-tinted shiny variant (body/accent channels shifted) |
| `<key>_idle2.png` | 32×16, 2-column idle sheet: frame 2 = same drawing shifted 1px down (idle bob), cycled by `CreatureSprite` with `steps(2)` at 2 fps |

Regenerate with `npm run sprites`. The heroine sheet (`Girl Run, Idle, and Jump`
from spritefetch.com, 50×75, idle/run/jump only) is **CC0** — recorded in
`assets/heroine-src/` with a matching SHA-256. Ginger (`ginger_r_swordonly.png`,
256×640, 64×64 cells) is a user-supplied rip; not redistributed.

## Known limits / next art work

- The idle bob is a whole-sprite 1px shift, not per-part animation (head bob,
  breathing). A per-part rig would need the generator to keep layer handles.
- Stage 4 silhouettes are still blocky; a redraw pass on the bipedal shape is
  the highest-value single art task.
- The heroine sheet lacks care-action frames (feed/care) — currently shown via
  emotes only.
