/** Ginger the Shieldmaiden atlas (CC-BY 4.0 Emcee Flesher, sheets by Calyad).
 * 64x64 cells, 4 columns; rows verified against the sheet visually:
 * row 0 idle (2 frames), row 1 slash attack (3), row 2 run (4), row 3 walk (4).
 * The sheet has no hurt/death rows, so none are claimed. */
export const GINGER_SHEET = "/sprites/ginger_r_swordonly.png?v=2";

export interface GingerRow {
  row: number;
  frames: number;
}

export const GINGER_ANIMATIONS: Record<string, GingerRow> = {
  idle: { row: 0, frames: 2 },
  attack: { row: 1, frames: 3 },
  run: { row: 2, frames: 4 },
  walk: { row: 3, frames: 4 },
};

export function gingerFrame(anim: string, frame: number): string {
  const r = GINGER_ANIMATIONS[anim];
  if (!r) throw new Error(`unknown ginger animation: ${anim}`);
  return `${-frame * 64}px ${-r.row * 64}px`;
}
