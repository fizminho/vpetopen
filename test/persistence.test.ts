import { describe, it, expect, beforeEach } from "vitest";
import {
  saveGame, loadGame, clearSave, SAVE_KEY, SAVE_BACKUP_KEY, SAVE_QUARANTINE_KEY, SAVE_VERSION,
  type SaveData,
} from "../src/game/persistence";
import { newCreature, type Creature } from "../src/game/creature";

const fresh = (): SaveData => ({ version: SAVE_VERSION, creature: newCreature("mosslit") });

describe("persistence", () => {
  beforeEach(() => {
    clearSave();
  });

  it("round-trips a valid save", () => {
    const data = fresh();
    saveGame(data);
    const loaded = loadGame();
    expect(loaded).not.toBeNull();
    expect(loaded!.version).toBe(data.version);
    expect(loaded!.creature.speciesId).toBe("mosslit");
  });

  it("keeps the previous save as a .bak and falls back to it on corruption", () => {
    saveGame(fresh());
    saveGame({ ...fresh(), creature: { ...newCreature("emberling"), basePower: 42 } });
    // primary save now says emberling; corrupt the primary only — the .bak
    // still holds the previous (mosslit) save, which is what we recover
    localStorage.setItem(SAVE_KEY, "{\"version\": " + SAVE_VERSION + ", \"pla");
    const loaded = loadGame();
    expect(loaded).not.toBeNull();
    expect(loaded!.creature.speciesId).toBe("mosslit");
    expect(loaded!.creature.basePower).toBe(8);
    expect(localStorage.getItem(SAVE_KEY)).toBe(JSON.stringify(loaded));
    expect(localStorage.getItem(SAVE_BACKUP_KEY)).not.toBeNull();
  });

  it("returns null when neither primary nor bak is loadable", () => {
    localStorage.setItem(SAVE_KEY, "garbage");
    localStorage.setItem(SAVE_BACKUP_KEY, "also garbage");
    expect(loadGame()).toBeNull();
  });

  it("quarantines (never deletes) a save from a newer version", () => {
    const future = { version: SAVE_VERSION + 5, creature: newCreature("mosslit") };
    localStorage.setItem(SAVE_KEY, JSON.stringify(future));
    expect(loadGame()).toBeNull();
    expect(localStorage.getItem(SAVE_QUARANTINE_KEY)).toBe(JSON.stringify(future));
    // the raw save is preserved, so a downgrade/upgrade can recover it
    expect(localStorage.getItem(SAVE_KEY)).not.toBeNull();
  });

  it("still clears the quarantine key on explicit clearSave", () => {
    localStorage.setItem(SAVE_QUARANTINE_KEY, "{}");
    clearSave();
    expect(localStorage.getItem(SAVE_QUARANTINE_KEY)).toBeNull();
  });

  it("validates wallet, dex and quest shapes instead of trusting them", () => {
    const bad = { ...fresh(), wallet: { credits: "many", items: {} } };
    localStorage.setItem(SAVE_KEY, JSON.stringify(bad));
    const loaded = loadGame();
    expect(loaded).not.toBeNull();
    expect(loaded!.wallet).toBeUndefined(); // invalid optional section is dropped, not trusted
  });

  it("rejects invalid wallet balances and item quantities", () => {
    const invalidWallets = [
      { credits: -1, items: { medicine: 0, treat: 0, decoration: 0 } },
      { credits: Infinity, items: { medicine: 0, treat: 0, decoration: 0 } },
      { credits: 1, items: { medicine: -1, treat: 0, decoration: 0 } },
      { credits: 1, items: { medicine: 0.5, treat: 0, decoration: 0 } },
    ];
    for (const wallet of invalidWallets) {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ ...fresh(), wallet }));
      expect(loadGame()!.wallet).toBeUndefined();
    }
  });

  it("migrates v3 -> v4: single creature becomes a pets list with active index", () => {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 3, creature: newCreature("emberling") }));
    const loaded = loadGame();
    expect(loaded!.version).toBe(SAVE_VERSION);
    expect(loaded!.pets).toHaveLength(1);
    expect(loaded!.pets![0].speciesId).toBe("emberling");
    expect(loaded!.activePet).toBe(0);
  });

  it("migrates a v3 save with a pets field already present and clamps the active index", () => {
    const pets = [newCreature("mosslit"), newCreature("emberling")];
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 3, creature: pets[0], pets, activePet: 9 }));
    const loaded = loadGame();
    expect(loaded!.version).toBe(SAVE_VERSION);
    expect(loaded!.activePet).toBe(1); // clamped to last valid index
    expect(loaded!.creature.speciesId).toBe(pets[loaded!.activePet!].speciesId);
  });

  it("drops pets entries that fail creature validation during migration", () => {
    const pets = [newCreature("mosslit"), { ...newCreature("emberling"), hunger: 999 } as Creature];
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 3, creature: pets[0], pets, activePet: 0 }));
    const loaded = loadGame();
    expect(loaded!.pets).toHaveLength(1);
    expect(loaded!.pets![0].speciesId).toBe("mosslit");
  });

  it("saves current-version data without downgrading it", () => {
    const data = { ...fresh(), creature: { ...newCreature("mosslit"), weight: 31, sick: true, history: { feeds: 9, trains: 4, plays: 3, cares: 2, battles: 1, wins: 1, sicknesses: 1 } } };
    saveGame(data);
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).version).toBe(SAVE_VERSION);
    expect(loadGame()!.creature).toMatchObject({ weight: 31, sick: true, history: { feeds: 9, trains: 4 } });
  });

  it("filters invalid entries from a current-version roster and clamps active index", () => {
    const pets = [newCreature("mosslit"), { ...newCreature("emberling"), history: null } as unknown as Creature];
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, creature: pets[0], pets, activePet: 99 }));
    const loaded = loadGame()!;
    expect(loaded.pets).toHaveLength(1);
    expect(loaded.activePet).toBe(0);
    expect(loaded.creature.speciesId).toBe("mosslit");
  });

  it("migrates v1 -> current, adding weight/sick/history", () => {
    const v1 = { version: 1, creature: newCreature("mosslit") };
    localStorage.setItem(SAVE_KEY, JSON.stringify(v1));
    const loaded = loadGame();
    expect(loaded!.version).toBe(SAVE_VERSION);
    expect(loaded!.creature.history!.feeds).toBe(0);
  });

  it("migrates v2 -> current, adding care history", () => {
    const c = newCreature("mosslit") as unknown as Record<string, unknown>;
    delete c.history;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 2, creature: c, lastSeen: Date.now() }));
    const loaded = loadGame();
    expect(loaded!.version).toBe(SAVE_VERSION);
    expect(loaded!.creature.history!.plays).toBe(0);
  });

  it("quest state survives a save/load cycle", () => {
    saveGame({ ...fresh(), quest: { fight: 2, rewarded: false } });
    expect(loadGame()!.quest).toEqual({ fight: 2, rewarded: false });
  });
});
