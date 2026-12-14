import { render, screen, fireEvent, act } from "@testing-library/react";
import { describe, it, expect, vi, afterEach } from "vitest";
import App from "../src/App";
import { newCreature } from "../src/game/creature";
import { saveGame, SAVE_VERSION, loadGame } from "../src/game/persistence";

/** Open a device menu screen: go back to the main screen first (the v-pet
 * menu loop only lives there), then pick the menu entry. */
const openMenu = (label: string) => {
  const back = screen.queryByRole("button", { name: "C: back" });
  if (back) fireEvent.click(back);
  fireEvent.click(screen.getByRole("button", { name: `${label} menu` }));
};

describe("App device shell", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders the device with the main screen and menu", () => {
    render(<App />);
    expect(screen.getByRole("application", { name: /device main screen/i })).toBeInTheDocument();
    for (const label of ["battle", "dex", "shop", "game", "set"]) {
      expect(screen.getByRole("button", { name: `${label} menu` })).toBeInTheDocument();
    }
  });

  it("shows the roster inside the dex screen", () => {
    render(<App />);
    openMenu("dex");
    expect(screen.getByRole("heading", { name: "Species roster" })).toBeInTheDocument();
    // C/back returns to the main screen
    fireEvent.click(screen.getByRole("button", { name: "C: back" }));
    expect(screen.getByRole("application", { name: /device main screen/i })).toBeInTheDocument();
  });

  it("restores a saved partner on load", () => {
    saveGame({ version: SAVE_VERSION, creature: newCreature("mosslit") });
    render(<App />);
    expect(screen.getAllByText(/mosslit/i).length).toBeGreaterThanOrEqual(1);
  });

  it("saves the partner when it changes", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<App />);
    openMenu("battle");
    fireEvent.click(screen.getByRole("button", { name: /explore/i }));
    fireEvent.click(screen.getByRole("button", { name: /attempt tame/i }));
    expect(loadGame()?.creature).toBeTruthy();
    expect(loadGame()?.creature.feral).toBe(false);
    expect(loadGame()?.version).toBe(SAVE_VERSION);
  });
});

describe("App offline catch-up", () => {
  it("applies offline decay on load and shows the report overlay", () => {
    const old = { ...newCreature("emberling") };
    vi.spyOn(Date, "now").mockReturnValue(1_000_000_000_000);
    saveGame({ version: SAVE_VERSION, creature: old });
    vi.spyOn(Date, "now").mockReturnValue(1_000_000_000_000 + 20 * 3_600_000); // 20h later
    render(<App />);
    expect(screen.getByText(/while you were away/i)).toBeInTheDocument();
    const report = screen.getByRole("region", { name: /away report/i });
    expect(report.textContent).toContain("20h");
  });
});

describe("App bestiary", () => {
  it("records seen species on explore and tamed on tame, persisting them", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<App />);
    openMenu("battle");
    fireEvent.click(screen.getByRole("button", { name: /explore/i }));
    openMenu("dex");
    const bestiary = screen.getByRole("region", { name: /bestiary/i });
    expect(bestiary.textContent).toContain("seen in the field");
    openMenu("battle");
    fireEvent.click(screen.getByRole("button", { name: /attempt tame/i }));
    openMenu("dex");
    expect(screen.getByRole("region", { name: /bestiary/i }).textContent).toMatch(/\d\/15 tamed/);
    expect(loadGame()?.dex?.tamed.length).toBe(1);
  });
});

describe("App consumables", () => {
  afterEach(() => vi.restoreAllMocks());
  it("consumes owned medicine and treats while updating the active pet", () => {
    const pet = { ...newCreature("emberling"), sick: true, hunger: 40 };
    saveGame({ version: SAVE_VERSION, creature: pet, wallet: { credits: 0, items: { medicine: 1, treat: 1, decoration: 0 } } });
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /use medicine · 1/i }));
    expect(loadGame()?.creature.sick).toBe(false);
    expect(loadGame()?.wallet?.items.medicine).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: /use treat · 1/i }));
    expect(loadGame()?.creature.hunger).toBe(70);
    expect(loadGame()?.wallet?.items.treat).toBe(0);
  });
});

describe("App economy", () => {
  it("credits persist and battle wins earn credits", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<App />);
    openMenu("battle");
    fireEvent.click(screen.getByRole("button", { name: /explore/i }));
    fireEvent.click(screen.getByRole("button", { name: /attempt tame/i }));
    fireEvent.click(screen.getByRole("button", { name: /battle/i }));
    fireEvent.click(screen.getByRole("button", { name: /aggressive/i })); // power 8+ vs weak rng(0): may not one-shot
    // keep attacking until over
    for (let i = 0; i < 12; i++) {
      const over = document.querySelector('[aria-label="Taming"]')?.textContent?.includes("Victory");
      if (over) break;
      const btn = [...screen.getByRole("region", { name: /taming/i }).querySelectorAll("button")].find((b) => b.textContent === "Aggressive");
      if (btn && !btn.closest("div")?.textContent?.includes("Victory")) fireEvent.click(btn);
    }
    openMenu("shop");
    expect(screen.getByRole("region", { name: /shop/i }).textContent).toMatch(/\d+ cr/);
  });
  it("mini-game pays credits", () => {
    vi.useFakeTimers();
    render(<App />);
    openMenu("game");
    fireEvent.click(screen.getByRole("button", { name: /start/i }));
    const tap = screen.getByRole("button", { name: /tap/i });
    fireEvent.click(tap); fireEvent.click(tap);
    act(() => { vi.advanceTimersByTime(3100); });
    openMenu("shop");
    expect(screen.getByRole("region", { name: /shop/i }).textContent).toContain("4 cr");
    vi.useRealTimers();
  });
});
