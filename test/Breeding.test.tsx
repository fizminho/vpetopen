import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Breeding from "../src/components/Breeding";
import { newCreature } from "../src/game/creature";

const ready = (speciesId: string) => ({ ...newCreature(speciesId), loyalty: 85 });

describe("Breeding panel", () => {
  it("shows an eligible pair with a Breed button; breeding adds the child", () => {
    const onBreed = vi.fn();
    render(<Breeding pets={[ready("emberling"), ready("mosslit")]} rng={() => 0} onBreed={onBreed} />);
    fireEvent.click(screen.getByRole("button", { name: "Breed" }));
    expect(onBreed).toHaveBeenCalledTimes(1);
    const [child, parents, pair] = onBreed.mock.calls[0];
    expect(child.speciesId).toBe("emberling");
    expect(parents[0].energy).toBeLessThan(80);
    expect(pair).toEqual([0, 1]);
  });
  it("explains when no pair is ready", () => {
    render(<Breeding pets={[ready("emberling"), { ...newCreature("mosslit"), loyalty: 30 }]} />);
    expect(screen.getByText(/No pair is ready/i)).toBeTruthy();
  });
});
