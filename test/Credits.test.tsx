import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Credits from "../src/components/Credits";

describe("Credits", () => {
  it("credits Ginger the Shieldmaiden with the required CC-BY attribution", () => {
    render(<Credits />);
    const text = screen.getByRole("region", { name: /credits/i }).textContent ?? "";
    expect(text).toContain("Emcee Flesher");
    expect(text).toContain("CC-BY 4.0");
    expect(text).toContain("opengameart.org/content/ginger-the-shieldmaiden");
  });

  it("credits the heroine base (CC0, no attribution required but credited)", () => {
    render(<Credits />);
    const text = screen.getByRole("region", { name: /credits/i }).textContent ?? "";
    expect(text).toContain("Girl Run, Idle, and Jump");
    expect(text).toContain("CC0");
  });

  it("notes that creatures are original", () => {
    render(<Credits />);
    const text = screen.getByRole("region", { name: /credits/i }).textContent ?? "";
    expect(text.toLowerCase()).toContain("original");
  });
});
