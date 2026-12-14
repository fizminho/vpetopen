import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { heroineAtlas, animation, ANIMATIONS } from "../src/sprites/atlas";
import { SPECIES_LIST } from "../src/data/species";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");

describe("heroine atlas", () => {
  it("matches the manifest: 14 animations, correct frame counts and cell size", () => {
    expect(heroineAtlas.cell).toEqual([50, 75]);
    expect(Object.keys(heroineAtlas.rows).sort()).toEqual(
      expect.arrayContaining([
        "idle_right", "idle_left", "walk_right", "walk_left",
        "run_right", "run_left", "jump_right", "jump_left",
        "hurt_right", "hurt_left", "attack_right", "attack_left",
        "dance_right", "dance_left",
      ]),
    );
    expect(Object.keys(heroineAtlas.rows).length).toBe(14);
    expect(animation("run_right")).toEqual({ row: 2, frames: 8 });
    expect(animation("idle_right")).toEqual({ row: 0, frames: 4 });
    expect(animation("dance_left")).toEqual({ row: 13, frames: 6 });
  });

  it("sheet png exists in public and has the right size", () => {
    const png = readFileSync(join(ROOT, "public", "sprites", "heroine_sheet.png"));
    // PNG header: width at byte 16, height at 20
    expect(png.readUInt32BE(16)).toBe(400);
    expect(png.readUInt32BE(20)).toBe(1050);
  });
});

describe("creature sprites", () => {
  it("every species has an original 16x16 sprite file", () => {
    for (const s of SPECIES_LIST) {
      const png = readFileSync(join(ROOT, "public", "sprites", "creatures", `${s.spriteKey}.png`));
      expect(png.readUInt32BE(16)).toBe(16);
      expect(png.readUInt32BE(20)).toBe(16);
    }
  });

  it("exposes the animation name list for the device UI", () => {
    expect(ANIMATIONS).toContain("idle");
    expect(ANIMATIONS).toContain("walk");
    expect(ANIMATIONS).toContain("attack");
    expect(ANIMATIONS).toContain("dance");
    expect(ANIMATIONS.length).toBe(7);
  });
});
