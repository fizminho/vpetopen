import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import Device from "../src/components/Device";

const screens = {
  status: null,
  main: <button type="button">care button</button>,
  battle: <button type="button">explore</button>,
  dex: <button type="button">bestiary</button>,
  shop: <button type="button">buy</button>,
  game: <button type="button">start</button>,
  settings: <button type="button">toggle</button>,
  away: null,
};

describe("Device shell", () => {
  beforeEach(() => {
    render(<Device {...screens} />);
  });
  afterEach(cleanup);

  const lcd = () => screen.getByRole("application", { name: /device/ });

  it("starts on the main screen with focus on a control", () => {
    expect(lcd().getAttribute("aria-label")).toMatch(/main screen/);
    expect(document.activeElement?.textContent).toContain("care button");
  });

  it("menu buttons open screens; C returns to main", () => {
    fireEvent.click(screen.getByRole("button", { name: "shop menu" }));
    expect(lcd().getAttribute("aria-label")).toMatch(/shop screen/);
    expect(screen.getByRole("button", { name: "buy" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "C: back" }));
    expect(lcd().getAttribute("aria-label")).toMatch(/main screen/);
  });

  it("keyboard: Escape and arrows mirror the hardware buttons", () => {
    fireEvent.click(screen.getByRole("button", { name: "dex menu" }));
    fireEvent.keyDown(lcd(), { key: "Escape" });
    expect(lcd().getAttribute("aria-label")).toMatch(/main screen/);
    // Enter presses the focused control (the first main-screen button)
    fireEvent.keyDown(lcd(), { key: "Enter" });
    // no crash, focus stays inside the lcd
    expect(lcd().contains(document.activeElement)).toBe(true);
  });

  it("inactive screens are hidden but stay mounted (state survives switching)", () => {
    fireEvent.click(screen.getByRole("button", { name: "battle menu" }));
    const battleWrap = lcd().querySelector('[data-screen="battle"]') as HTMLElement;
    expect(battleWrap.hasAttribute("hidden")).toBe(false);
    expect(battleWrap.querySelector("button")?.textContent).toBe("explore"); // still mounted
    fireEvent.click(screen.getByRole("button", { name: "C: back" }));
    expect((lcd().querySelector('[data-screen="battle"]') as HTMLElement).hasAttribute("hidden")).toBe(true);
  });
});
