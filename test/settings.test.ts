import { describe, it, expect } from "vitest";
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from "../src/game/settings";

describe("settings", () => {
  it("defaults to effects on", () => {
    expect(loadSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(loadSettings("not json")).toEqual(DEFAULT_SETTINGS);
  });

  it("round-trips reduceEffects", () => {
    const s = { reduceEffects: true };
    expect(loadSettings(saveSettings(s))).toEqual(s);
    expect(loadSettings(JSON.stringify({ reduceEffects: "yes" })).reduceEffects).toBe(false);
  });
});
