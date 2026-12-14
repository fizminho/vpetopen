import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { GINGER_SHEET, gingerFrame, GINGER_ANIMATIONS } from "../src/sprites/ginger";
import GingerSprite from "../src/components/GingerSprite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const ROOT = join(fileURLToPath(import.meta.url), "..", "..");

describe("ginger atlas", () => {
  it("has the verified row mapping", () => {
    expect(GINGER_ANIMATIONS.idle).toEqual({ row: 0, frames: 2 });
    expect(GINGER_ANIMATIONS.attack).toEqual({ row: 1, frames: 3 });
    expect(GINGER_ANIMATIONS.run).toEqual({ row: 2, frames: 4 });
    expect(GINGER_ANIMATIONS.walk).toEqual({ row: 3, frames: 4 });
  });

  it("computes frame positions on the 64px grid", () => {
    expect(gingerFrame("idle", 0)).toBe("0px 0px");
    expect(gingerFrame("idle", 1)).toBe("-64px 0px");
    expect(gingerFrame("attack", 2)).toBe("-128px -64px");
  });

  it("sheet file is served at the right size", () => {
    const png = readFileSync(join(ROOT, "public", "sprites", "ginger_r_swordonly.png"));
    expect(png.readUInt32BE(16)).toBe(256);
    expect(png.readUInt32BE(20)).toBe(640);
    expect(GINGER_SHEET).toBe("/sprites/ginger_r_swordonly.png?v=2"); // ?v busts stale mobile caches
  });

  it("does not claim hurt/death animations that the sheet lacks", () => {
    expect(Object.keys(GINGER_ANIMATIONS)).toEqual(["idle", "attack", "run", "walk"]);
  });
});

describe("GingerSprite", () => {
  it("renders a 64x64 pixelated sprite of the requested animation", () => {
    render(<GingerSprite anim="idle" frame={0} />);
    const el = screen.getByLabelText("ginger");
    expect(el.style.backgroundImage).toContain("ginger_r_swordonly.png");
    expect(el.style.backgroundPosition).toBe("0px 0px");
    expect(el.style.width).toBe("64px");
  });
});

describe("GingerSprite looping animation", () => {
  it("uses an AnimatedSprite loop when fps is given", () => {
    render(<GingerSprite anim="idle" frame={0} fps={4} />);
    const el = screen.getByLabelText("ginger");
    expect(el.style.animation).toContain("steps(2)");
  });
  it("stays frame-based without fps", () => {
    render(<GingerSprite anim="idle" frame={1} />);
    const el = screen.getByLabelText("ginger");
    expect(el.style.animation).toBe("");
    expect(el.style.backgroundPosition).toBe("-64px 0px");
  });
});
