import { describe, it, expect } from "vitest";
import { tickOffline } from "../src/game/offline";
import { newCreature, HOUR } from "../src/game/creature";
import { render, screen, fireEvent } from "@testing-library/react";
import { useState } from "react";
import AwayReport from "../src/components/AwayReport";

describe("tickOffline", () => {
  it("decays stats but never below safe floors", () => {
    const start = newCreature("emberling");
    const { creature, report } = tickOffline(start, 100 * HOUR);
    expect(creature.hunger).toBeGreaterThanOrEqual(5);
    expect(creature.energy).toBeGreaterThanOrEqual(5);
    expect(creature.loyalty).toBeGreaterThanOrEqual(15);
    expect(creature.feral).toBe(false);
    expect(report.hungerLost).toBeCloseTo(start.hunger - creature.hunger, 5);
    expect(report.awayHours).toBeCloseTo(100, 5);
  });

  it("never sets sickness or weight gain while away", () => {
    const start = newCreature("emberling");
    const { creature, report } = tickOffline(start, 100 * HOUR);
    expect(creature.sick).toBe(false);
    expect(report.events).toContain("sickness avoided while away");
    expect(creature.weight).toBe(start.weight);
  });

  it("sleeping creatures recover energy offline", () => {
    const start = { ...newCreature("emberling"), sleeping: true, energy: 20 };
    const { creature } = tickOffline(start, 2 * HOUR);
    expect(creature.energy).toBe(40);
  });

  it("zero dt returns the same state and an empty report", () => {
    const start = newCreature("emberling");
    const { creature, report } = tickOffline(start, 0);
    expect(creature).toBe(start);
    expect(report.hungerLost).toBe(0);
    expect(report.awayHours).toBe(0);
  });
});

describe("AwayReport", () => {
  it("shows what happened while away and dismisses", () => {
    function Harness() {
      const [open, setOpen] = useState(true);
      return open ? (
        <AwayReport hours={12} hungerLost={20} energyLost={30} loyaltyLost={5} events={["sickness avoided while away"]} onDismiss={() => setOpen(false)} />
      ) : null;
    }
    render(<Harness />);
    expect(screen.getByText(/while you were away/i)).toBeInTheDocument();
    expect(screen.getByText(/12h/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /ok/i }));
    expect(screen.queryByText(/while you were away/i)).toBeNull();
  });
});
