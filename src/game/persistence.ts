/** Versioned localStorage persistence with crash-safety (save-systems skill):
 * the previous good save is kept as a .bak and used as a fallback; saves from
 * newer builds are quarantined, never deleted; optional sections (wallet,
 * dex, quest) are shape-validated instead of trusted. Corrupt saves with no
 * fallback are still dropped (fresh start), never crash the app. */
import { SPECIES } from "../data/species";
import type { Creature } from "./creature";

export const SAVE_KEY = "taming-app-save-v1";
export const SAVE_BACKUP_KEY = \`\${SAVE_KEY}.bak\`;
export const SAVE_QUARANTINE_KEY = \`\${SAVE_KEY}.quarantine\`;
export const SAVE_VERSION = 4;

export interface SaveData {
  version: number;
  creature: Creature;
  /** Wall-clock ms when the game was last saved; powers offline catch-up. */
  lastSeen?: number;
  dex?: { seen: string[]; tamed: string[]; shiny: string[] };
  quest?: { fight: number; rewarded: boolean };
  wallet?: { credits: number; items: { medicine: number; treat: number; decoration: number } };
  /** v4: the full roster; \`creature\` mirrors pets[activePet] for back-compat. */
  pets?: Creature[];
  activePet?: number;
}

export function saveGame(data: SaveData): void {
  const raw = JSON.stringify({ ...data, lastSeen: Date.now() });
  const previous = localStorage.getItem(SAVE_KEY);
  if (previous !== null) localStorage.setItem(SAVE_BACKUP_KEY, previous);
  localStorage.setItem(SAVE_KEY, raw);
}

function validCreature(c: unknown): c is Creature {
  if (typeof c !== "object" || c === null) return false;
  const x = c as Record<string, unknown>;
  if (typeof x.speciesId !== "string" || !SPECIES[x.speciesId]) return false;
  for (const k of ["hunger", "energy", "loyalty", "basePower", "wins", "weight"]) {
    if (typeof x[k] !== "number" || !Number.isFinite(x[k])) return false;
  }
  for (const k of ["hunger", "energy", "loyalty"]) {
    if ((x[k] as number) < 0 || (x[k] as number) > 100) return false;
  }
  if (typeof x.weight !== "number" || x.weight < 0 || x.weight > 50) return false;
  if (typeof x.feral !== "boolean" || typeof x.sleeping !== "boolean") return false;
  if (typeof x.sick !== "boolean" || (x.shiny !== undefined && typeof x.shiny !== "boolean")) return false;
  if (typeof x.history !== "object" || x.history === null) return false;
  const history = x.history as Record<string, unknown>;
  for (const key of ["feeds", "trains", "plays", "cares", "battles", "wins", "sicknesses"]) {
    if (typeof history[key] !== "number" || !Number.isFinite(history[key]) || (history[key] as number) < 0) return false;
  }
  return true;
}

/** Optional sections are kept only when they have the right shape. */
function validDex(d: unknown): d is NonNullable<SaveData["dex"]> {
  if (typeof d !== "object" || d === null) return false;
  const x = d as Record<string, unknown>;
  return (
    Array.isArray(x.seen) && x.seen.every((s) => typeof s === "string") &&
    Array.isArray(x.tamed) && x.tamed.every((s) => typeof s === "string") &&
    Array.isArray(x.shiny) && x.shiny.every((s) => typeof s === "string")
  );
}

function validQuest(q: unknown): q is NonNullable<SaveData["quest"]> {
  if (typeof q !== "object" || q === null) return false;
  const x = q as Record<string, unknown>;
  return Number.isInteger(x.fight) && (x.fight as number) >= 0 && typeof x.rewarded === "boolean" && (x.weekKey === undefined || typeof x.weekKey === "string");
}

function validWallet(w: unknown): w is NonNullable<SaveData["wallet"]> {
  if (typeof w !== "object" || w === null) return false;
  const x = w as Record<string, unknown>;
  if (typeof x.credits !== "number" || !Number.isFinite(x.credits) || x.credits < 0) return false;
  if (typeof x.items !== "object" || x.items === null) return false;
  const items = x.items as Record<string, unknown>;
  for (const k of ["medicine", "treat", "decoration"]) {
    if (typeof items[k] !== "number" || !Number.isSafeInteger(items[k]) || (items[k] as number) < 0) return false;
  }
  return true;
}

function parseAndMigrate(raw: string): SaveData | null {
  let data = JSON.parse(raw) as SaveData;
  if (typeof data.version !== "number") throw new Error("missing version");
  if (data.version > SAVE_VERSION) return null; // caller quarantines
  if (data.version === 2 && data.lastSeen === undefined) {
    data = { ...data, lastSeen: Date.now() };
  }
  if (data.version === 1) {
    // v1 -> v2: weight/sick did not exist.
    data = { ...data, version: 2, creature: { ...data.creature, weight: 10, sick: false } };
  }
  if (data.version === 2) {
    // v2 -> v3: care history did not exist.
    const c = data.creature as Creature & { history?: unknown };
    data = { ...data, version: 3, creature: { ...c, history: { feeds: 0, trains: 0, plays: 0, cares: 0, battles: 0, wins: 0, sicknesses: 0 } } };
  }
  if (data.version === 3) {
    // v3 -> v4: a single creature becomes the pets roster.
    const legacy = data as SaveData & { pets?: unknown; activePet?: unknown };
    const rawPets = Array.isArray(legacy.pets) ? legacy.pets : [data.creature];
    const pets = rawPets.filter(validCreature);
    if (pets.length === 0) pets.push(data.creature);
    const activeRaw = typeof legacy.activePet === "number" ? legacy.activePet : 0;
    const activePet = Math.max(0, Math.min(activeRaw, pets.length - 1));
    data = { ...data, version: 4, creature: pets[activePet], pets, activePet };
  }
  if (data.version !== SAVE_VERSION) throw new Error("version mismatch");
  if (!validCreature(data.creature)) throw new Error("invalid creature");
  const pets = Array.isArray(data.pets) ? data.pets.filter(validCreature) : [data.creature];
  if (pets.length === 0) pets.push(data.creature);
  const requestedActive = Number.isInteger(data.activePet) ? data.activePet! : 0;
  const activePet = Math.max(0, Math.min(requestedActive, pets.length - 1));
  // An invalid optional timestamp must not poison offline stat calculations.
  const lastSeen = typeof data.lastSeen === "number" && Number.isFinite(data.lastSeen) && data.lastSeen >= 0
    ? data.lastSeen
    : Date.now();
  return {
    version: data.version,
    creature: pets[activePet],
    lastSeen,
    dex: validDex(data.dex) ? data.dex : undefined,
    quest: validQuest(data.quest) ? data.quest : undefined,
    wallet: validWallet(data.wallet) ? data.wallet : undefined,
    pets,
    activePet,
  };
}

/** Load: primary first, then the .bak fallback. Newer-version saves are
 * quarantined, never deleted. A missing primary can also be recovered from
 * the last known-good backup. */
export function loadGame(): SaveData | null {
  const raw = localStorage.getItem(SAVE_KEY);
  const bak = localStorage.getItem(SAVE_BACKUP_KEY);

  if (raw === null) {
    if (bak === null) return null;
    try {
      const fromBak = parseAndMigrate(bak);
      if (fromBak === null) {
        localStorage.setItem(SAVE_QUARANTINE_KEY, bak);
        console.warn("Backup save is from a newer version — quarantined, not deleted.");
        return null;
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(fromBak));
      console.warn("Primary save was missing — recovered from backup.");
      return fromBak;
    } catch {
      console.warn("Backup save was unusable — starting fresh.");
      return null;
    }
  }

  try {
    const parsed = parseAndMigrate(raw);
    if (parsed === null) {
      // newer build's save: quarantine the raw string, do not delete or
      // silently replace it with an older backup.
      localStorage.setItem(SAVE_QUARANTINE_KEY, raw);
      console.warn("Save is from a newer version — quarantined, not deleted.");
      return null;
    }
    return parsed;
  } catch {
    // primary unusable: fall back to the previous good save
    if (bak !== null) {
      try {
        const fromBak = parseAndMigrate(bak);
        if (fromBak !== null) {
          localStorage.setItem(SAVE_KEY, JSON.stringify(fromBak));
          console.warn("Primary save was corrupt — recovered from backup.");
          return fromBak;
        }
        localStorage.setItem(SAVE_QUARANTINE_KEY, bak);
      } catch {
        /* fall through */
      }
    }
    localStorage.removeItem(SAVE_KEY);
    console.warn("Save was corrupt and no backup could be recovered — starting fresh.");
    return null;
  }
}

export function clearSave(): void {
  localStorage.removeItem(SAVE_KEY);
  localStorage.removeItem(SAVE_BACKUP_KEY);
  localStorage.removeItem(SAVE_QUARANTINE_KEY);
}
