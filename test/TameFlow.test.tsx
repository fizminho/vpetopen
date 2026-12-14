import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import TameFlow from "../src/components/TameFlow";

const successRng = () => 0; // roll below any chance
const failRng = () => 0.999999;

describe("TameFlow", () => {
  it("starts idle, explore reveals a wild encounter", () => {
    render(<TameFlow rng={successRng} />);
    expect(screen.queryByText(/Wild/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /explore/i }));
    expect(screen.getByText(/appeared/)).toBeInTheDocument();
    expect(screen.getByText(/Capture chance/)).toBeInTheDocument();
  });

  it("a successful tame shows the new partner", () => {
    render(<TameFlow rng={successRng} />);
    fireEvent.click(screen.getByRole("button", { name: /explore/i }));
    fireEvent.click(screen.getByRole("button", { name: /attempt tame/i }));
    expect(screen.getByText(/Tamed!/)).toBeInTheDocument();
    expect(screen.getByText(/Loyalty/)).toBeInTheDocument();
  });

  it("a failed tame lets you explore again", () => {
    render(<TameFlow rng={failRng} />);
    fireEvent.click(screen.getByRole("button", { name: /explore/i }));
    fireEvent.click(screen.getByRole("button", { name: /attempt tame/i }));
    expect(screen.getByText(/broke free/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /explore/i }));
    expect(screen.getByText(/appeared/)).toBeInTheDocument();
  });
});

import { newCreature } from "../src/game/creature";

describe("TameFlow evolution button", () => {
  it("shows Evolve only when requirements are met, and evolves on click", () => {
    const ready = { ...newCreature("emberling"), loyalty: 40, wins: 3 };
    render(<TameFlow rng={() => 0} initialCreature={ready} />);
    const btn = screen.getByRole("button", { name: /evolve/i });
    fireEvent.click(btn);
    expect(screen.getByText(/Cinderfur/)).toBeInTheDocument();
  });

  it("does not show Evolve for a final stage", () => {
    render(<TameFlow rng={() => 0} initialCreature={{ ...newCreature("pyrolet") }} />);
    expect(screen.queryByRole("button", { name: /evolve/i })).not.toBeInTheDocument();
  });
});

describe("TameFlow battle", () => {
  it("lets a tamed partner fight: attack reduces enemy hp, victory grants the win", () => {
    const ready = newCreature("emberling");
    render(<TameFlow rng={() => 0} initialCreature={ready} />);
    fireEvent.click(screen.getByRole("button", { name: /battle/i }));
    const hpBefore = screen.getByLabelText(/enemy hp/i).textContent;
    fireEvent.click(screen.getByRole("button", { name: /aggressive/i }));
    expect(Number(screen.getByLabelText(/enemy hp/i).textContent)).toBeLessThan(Number(hpBefore));
  });
});

describe("TameFlow partner sync", () => {
  it("merges a battle win onto the latest parent creature state", () => {
    const onCreatureChange = vi.fn();
    const original = { ...newCreature("emberling"), basePower: 99 };
    const { rerender } = render(<TameFlow rng={() => 0} initialCreature={original} onCreatureChange={onCreatureChange} />);
    fireEvent.click(screen.getByRole("button", { name: /battle a wild creature/i }));
    fireEvent.click(screen.getByRole("button", { name: /aggressive/i }));
    const latest = { ...original, hunger: 23, loyalty: 47 };
    rerender(<TameFlow rng={() => 0} initialCreature={latest} onCreatureChange={onCreatureChange} />);
    for (let i = 0; i < 10 && !screen.getByLabelText(/battle log/i).textContent?.includes("Victory!"); i++) {
      const attack = screen.queryByRole("button", { name: /aggressive/i });
      if (attack) fireEvent.click(attack);
    }
    expect(onCreatureChange).toHaveBeenLastCalledWith(expect.objectContaining({ hunger: 23, loyalty: 52, wins: 1 }));
  });
  it("reports the tamed creature to onCreatureChange", () => {
    const onCreatureChange = vi.fn();
    render(<TameFlow rng={() => 0} onCreatureChange={onCreatureChange} />);
    fireEvent.click(screen.getByRole("button", { name: /explore/i }));
    fireEvent.click(screen.getByRole("button", { name: /attempt tame/i }));
    expect(onCreatureChange).toHaveBeenCalled();
    expect(onCreatureChange.mock.calls.at(-1)![0].speciesId).toBeTruthy();
  });

  it("reports evolution to onCreatureChange", () => {
    const onCreatureChange = vi.fn();
    const ready = { ...newCreature("emberling"), loyalty: 40, wins: 3 };
    render(<TameFlow rng={() => 0} initialCreature={ready} onCreatureChange={onCreatureChange} />);
    fireEvent.click(screen.getByRole("button", { name: /evolve/i }));
    expect(onCreatureChange).toHaveBeenCalled();
    expect(onCreatureChange.mock.calls.at(-1)![0].speciesId).toBe("cinderfur");
  });
});

describe("TameFlow ginger combat view", () => {
  it("shows Ginger in battle and plays her attack row on Attack", () => {
    render(<TameFlow rng={() => 0} initialCreature={newCreature("emberling")} />);
    fireEvent.click(screen.getByRole("button", { name: /battle/i }));
    const ginger = screen.getByLabelText("ginger");
    expect(ginger.style.backgroundPosition).toBe("0px 0px"); // idle frame
    fireEvent.click(screen.getByRole("button", { name: /aggressive/i }));
    expect(screen.getByLabelText("ginger").style.backgroundPosition).toBe("0px -64px"); // attack row frame 0
  });
});

describe("TameFlow coliseum", () => {
  it("offers the quest fight and advances after victory", () => {
    const onQuest = vi.fn();
    render(<TameFlow rng={() => 0} initialCreature={{ ...newCreature("emberling"), basePower: 99 }} quest={{ fight: 0, rewarded: false }} onQuest={onQuest} />);
    fireEvent.click(screen.getByRole("button", { name: /coliseum fight 1/i }));
    fireEvent.click(screen.getByRole("button", { name: /aggressive/i }));
    expect(onQuest).toHaveBeenCalled();
    expect(onQuest.mock.calls.at(-1)![0].fight).toBe(1);
  });
  it("hides the coliseum button when the quest is done", () => {
    render(<TameFlow rng={() => 0} initialCreature={newCreature("emberling")} quest={{ fight: 3, rewarded: true }} />);
    expect(screen.queryByRole("button", { name: /coliseum/i })).toBeNull();
  });
});

describe("TameFlow battle log", () => {
  it("shows the turn log with the chosen order", () => {
    render(<TameFlow rng={() => 0} initialCreature={newCreature("emberling")} />);
    fireEvent.click(screen.getByRole("button", { name: /battle/i }));
    fireEvent.click(screen.getByRole("button", { name: /cautious/i }));
    expect(screen.getByLabelText(/battle log/i).textContent).toContain("cautious");
  });
});


describe("TameFlow shiny collection", () => {
  it("passes the shiny flag when a shiny wild creature is tamed", () => {
    const onTamed = vi.fn();
    render(<TameFlow rng={() => 0} onTamed={onTamed} />);
    fireEvent.click(screen.getByRole("button", { name: /explore/i }));
    fireEvent.click(screen.getByRole("button", { name: /attempt tame/i }));
    expect(onTamed).toHaveBeenCalledWith(expect.any(String), true);
  });
});
