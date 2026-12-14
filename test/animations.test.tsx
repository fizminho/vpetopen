import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import AnimatedSprite, { animationStyle } from "../src/components/AnimatedSprite";
import { heroineAtlas, ANIMATIONS, animation } from "../src/sprites/atlas";
import { GINGER_ANIMATIONS } from "../src/sprites/ginger";
import { readFileSync } from "node:fs";

describe("animationStyle helper", () => {
  it("builds steps() animation values from a manifest row", () => {
    const idle = heroineAtlas.rows.idle_right;
    const style = animationStyle({
      sheet: "/sprites/heroine_sheet.png",
      cellW: heroineAtlas.cell[0],
      cellH: heroineAtlas.cell[1],
      sheetCols: 8, // the built heroine sheet is 8 columns wide
      sheetRows: 14, // the atlas contains 14 animation rows
      row: idle.row,
      frames: idle.frames,
      fps: 6,
    });
    expect(style.backgroundImage).toBe("url(/sprites/heroine_sheet.png)");
    // the FULL sheet must be sized to its column count, never squeezed to the
    // animation's frame count (that distortion was the animation bug)
    expect(style.backgroundSize).toBe(`${8 * heroineAtlas.cell[0]}px ${14 * heroineAtlas.cell[1]}px`);
    expect(style.backgroundPositionY).toBe(`-${idle.row * heroineAtlas.cell[1]}px`);
    expect(style.animation).toBe(`sprite-crawl ${(1000 / 6) * idle.frames}ms steps(${idle.frames}) infinite`);
    const vars = style as unknown as Record<string, unknown>;
    expect(vars["--sw"]).toBe(`${heroineAtlas.cell[0]}px`);
    expect(vars["--frames"]).toBe(idle.frames);
  });
});

describe("AnimatedSprite", () => {
  it("renders a labelled looping sprite for every heroine animation", () => {
    for (const name of ANIMATIONS) {
      const row = animation(`${name}_right`);
      const { container, unmount } = render(
        <AnimatedSprite
          label={`heroine-${name}`}
          sheet="/sprites/heroine_sheet.png"
          cellW={heroineAtlas.cell[0]}
          cellH={heroineAtlas.cell[1]}
          sheetCols={8}
          sheetRows={14}
          row={row.row}
          frames={row.frames}
          fps={6}
        />,
      );
      const el = container.querySelector(`[aria-label="heroine-${name}"]`) as HTMLElement;
      expect(el.style.animation).toContain("sprite-crawl");
      expect(el.style.animation).toContain(`steps(${row.frames})`);
      unmount();
    }
  });
});

describe("animations.css", () => {
  const css = readFileSync("src/styles/animations.css", "utf8");
  it("defines the sprite-crawl keyframes", () => {
    expect(css).toContain("@keyframes sprite-crawl");
  });
  it("pauses animation under prefers-reduced-motion", () => {
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("animation-play-state: paused");
  });
});

describe("Ginger rows are animation-ready", () => {
  it("every ginger animation has at least 2 frames", () => {
    for (const [name, row] of Object.entries(GINGER_ANIMATIONS)) {
      expect(row.frames, name).toBeGreaterThanOrEqual(2);
    }
  });
});
