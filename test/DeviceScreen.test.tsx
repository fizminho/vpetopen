import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import DeviceScreen from "../src/components/DeviceScreen";
import { newCreature } from "../src/game/creature";

describe("DeviceScreen accessibility", () => {
  it("shows a warning icon on low bars, not just red colour", () => {
    const c = { ...newCreature("mosslit"), hunger: 10, energy: 15, loyalty: 30 };
    const { container } = render(<DeviceScreen creature={c} onChange={() => {}} />);
    const warnings = container.querySelectorAll('span[aria-hidden]');
    const warnTexts = Array.from(warnings).filter((w) => w.textContent === "⚠");
    expect(warnTexts.length).toBe(3); // hunger, energy, loyalty all low
  });
  it("no warning icons when stats are healthy", () => {
    render(<DeviceScreen creature={newCreature("mosslit")} onChange={() => {}} />);
    expect(screen.queryAllByText("⚠").length).toBe(0);
  });
  it("shows a pet switcher when the roster has more than one pet", () => {
    const pets = [newCreature("mosslit"), newCreature("emberling")];
    render(<DeviceScreen creature={pets[0]} onChange={() => {}} pets={pets} activeIndex={0} onSwitch={() => {}} />);
    expect(screen.getByRole("group", { name: "pet roster" }).textContent).toContain("1/2");
    expect(screen.getByRole("button", { name: "next pet" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "previous pet" })).toBeDisabled();
  });
  it("no switcher with a single pet", () => {
    render(<DeviceScreen creature={newCreature("mosslit")} onChange={() => {}} />);
    expect(screen.queryByRole("group", { name: "pet roster" })).toBeNull();
  });
  it("renders purchased habitat decorations", () => {
    render(<DeviceScreen creature={newCreature("mosslit")} onChange={() => {}} decorations={2} />);
    expect(Array.from(screen.getByLabelText("habitat decorations").textContent!).length).toBe(2);
  });
});
