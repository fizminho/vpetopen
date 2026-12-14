import { describe, it, expect } from "vitest";
import { emptyDex, recordSeen, recordTamed } from "../src/game/dex";
import { render, screen } from "@testing-library/react";
import Bestiary from "../src/components/Bestiary";

describe("dex logic", () => {
  it("starts empty", () => {
    expect(emptyDex()).toEqual({ seen: [], tamed: [], shiny: [] });
  });
  it("records sightings and tames without duplicates", () => {
    let d = emptyDex();
    d = recordSeen(d, "emberling");
    d = recordSeen(d, "emberling");
    d = recordTamed(d, "mosslit");
    expect(d.seen).toEqual(["emberling", "mosslit"]); // tamed implies seen
    expect(d.tamed).toEqual(["mosslit"]);
  });
});

describe("Bestiary component", () => {
  it("lists every species with caught/seen state", () => {
    render(<Bestiary dex={{ seen: ["emberling"], tamed: ["emberling"], shiny: [] }} />);
    expect(screen.getAllByText(/emberling|Emberling/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("heading").textContent).toContain("1/15 tamed");
    const rows = screen.getAllByRole("listitem");
    expect(rows.length).toBe(15);
    expect(screen.getAllByText(/not yet seen/i).length).toBe(14);
  });
});
