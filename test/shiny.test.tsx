import { describe, it, expect } from "vitest";
import { rollWildEncounter, attemptTame, type Rng } from "../src/game/taming";
import { emptyDex, recordTamed, recordSeen } from "../src/game/dex";
import { render, screen } from "@testing-library/react";
import Bestiary from "../src/components/Bestiary";
import DeviceScreen from "../src/components/DeviceScreen";
import { newCreature } from "../src/game/creature";

describe("shiny wild variants", () => {
  it("appear at about 1 in 50", () => {
    const shinyRolls: Rng = () => 0.005; // under the 0.02 threshold
    expect(rollWildEncounter(shinyRolls).shiny).toBe(true);
    const normalRolls: Rng = () => 0.5;
    expect(rollWildEncounter(normalRolls).shiny).toBeUndefined();
  });
  it("a shiny tame keeps the shiny flag", () => {
    const wild = { speciesId: "mosslit", basePower: 7, shiny: true };
    const result = attemptTame(wild, () => 0);
    expect(result.creature?.shiny).toBe(true);
  });
  it("normal tames are not shiny", () => {
    const result = attemptTame({ speciesId: "mosslit", basePower: 7 }, () => 0);
    expect(result.creature?.shiny).toBeUndefined();
  });
});

describe("shiny displays", () => {
  it("bestiary marks shiny tames", () => {
    let d = emptyDex();
    d = recordSeen(d, "mosslit");
    d = recordTamed(d, "mosslit", true);
    render(<Bestiary dex={d} />);
    expect(screen.getByRole("region", { name: /bestiary/i }).textContent).toContain("✨");
  });
  it("device shows the sparkle next to a shiny partner", () => {
    render(<DeviceScreen creature={{ ...newCreature("mosslit"), shiny: true }} onChange={() => {}} />);
    expect(screen.getByRole("region", { name: /partner device/i }).textContent).toContain("✨");
  });
});
