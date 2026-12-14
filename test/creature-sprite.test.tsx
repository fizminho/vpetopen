import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import CreatureSprite from "../src/components/CreatureSprite";

describe("CreatureSprite", () => {
  it("animates the 2-frame idle sheet at 2fps with the full 2-column sizing", () => {
    const { container } = render(<CreatureSprite spriteKey="emberling" label="wild emberling" scale={4} />);
    const el = container.querySelector('[aria-label="wild emberling"]') as HTMLElement;
    expect(el.style.backgroundImage).toBe('url("/sprites/creatures/emberling_idle2v1.png")');
    expect(el.style.backgroundSize).toBe("128px 64px"); // 2 cols × 16px × scale 4
    expect(el.style.animation).toContain("steps(2)");
  });
  it("shows the sparkle for shiny creatures", () => {
    const { container } = render(<CreatureSprite spriteKey="emberling" label="x" shiny />);
    expect(container.querySelector('[aria-label="shiny variant"]')).toBeTruthy();
  });
});
