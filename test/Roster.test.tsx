import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import Roster from "../src/components/Roster";

describe("Roster", () => {
  it("lists all 15 species with name, stage and element", () => {
    render(<Roster />);
    expect(screen.getByText("Emberling")).toBeInTheDocument();
    expect(screen.getByText("Voltip")).toBeInTheDocument();
    expect(screen.getAllByText(/Stage \d/).length).toBe(15);
    expect(screen.getAllByText(/ember|verdant|volt/).length).toBeGreaterThanOrEqual(15);
  });
});
