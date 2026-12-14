/** Heroine sprite atlas. The sheet is assets/heroine/heroine_sheet.png
 * (built by assets/heroine-src/build_heroine.py): 50x75 cells, right-facing
 * rows 0..6 then mirrored left-facing rows 7..13. Manifest lives next to
 * this file. */
import manifest from "./heroine_manifest.json";

export interface AtlasRow {
  row: number;
  frames: number;
}

export interface Atlas {
  cell: [number, number];
  rows: Record<string, AtlasRow>;
}

export const heroineAtlas: Atlas = manifest as unknown as Atlas;

export const ANIMATIONS: string[] = Object.keys(heroineAtlas.rows)
  .filter((k) => k.endsWith("_right"))
  .map((k) => k.replace("_right", ""));

/** v2 path: the sheet was repacked (700x450 -> 400x1050). A NEW PATH, not a
 * query bump, is the only cache-bust that survives stale device caches and
 * query-normalising cache layers. */
export const SHEET_URL = "/sprites/heroine_sheet_v2.png";

export function animation(name: string): AtlasRow {
  const row = heroineAtlas.rows[name];
  if (!row) throw new Error(`unknown animation: ${name}`);
  return row;
}

/** CSS background-position for a frame index in the given animation. */
export function framePosition(name: string, frame: number): string {
  const { row } = animation(name);
  const [w, h] = heroineAtlas.cell;
  return `-${frame * w}px -${row * h}px`;
}
