import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { reflexReward } from "../src/game/reflex";
import { render, screen, fireEvent, act } from "@testing-library/react";
import ReflexGame from "../src/components/ReflexGame";

describe("reflexReward", () => {
  it("2 credits per tap, minimum 1 for playing", () => {
    expect(reflexReward(0)).toBe(1);
    expect(reflexReward(7)).toBe(14);
  });
  it("caps the reward at 15 taps (30 credits) so auto-clickers cannot farm", () => {
    expect(reflexReward(15)).toBe(30);
    expect(reflexReward(40)).toBe(30);
    expect(reflexReward(400)).toBe(30);
  });
});

describe("ReflexGame", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("counts taps during the window and reports the reward once", () => {
    const onEarn = vi.fn();
    render(<ReflexGame onEarn={onEarn} />);
    fireEvent.click(screen.getByRole("button", { name: /start/i }));
    const tap = screen.getByRole("button", { name: /tap/i });
    fireEvent.click(tap); fireEvent.click(tap); fireEvent.click(tap);
    act(() => { vi.advanceTimersByTime(3100); });
    expect(screen.getByRole("region", { name: /mini-game/i }).textContent).toContain("Earned 6 credits (3 taps)");
    expect(onEarn).toHaveBeenCalledWith(6);
    expect(onEarn).toHaveBeenCalledTimes(1);
  });
  it("pays the minimum 1 credit when no taps landed", () => {
    const onEarn = vi.fn();
    render(<ReflexGame onEarn={onEarn} />);
    fireEvent.click(screen.getByRole("button", { name: /start/i }));
    act(() => { vi.advanceTimersByTime(3100); });
    expect(screen.getByRole("region", { name: /mini-game/i }).textContent).toContain("Earned 1 credit (0 taps)");
    expect(onEarn).toHaveBeenCalledWith(1);
  });
});
