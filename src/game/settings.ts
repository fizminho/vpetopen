/** Small persisted settings store for accessibility toggles. */
export interface Settings {
  reduceEffects: boolean;
}

export const SETTINGS_KEY = "taming-app-settings";
export const DEFAULT_SETTINGS: Settings = { reduceEffects: false };

export function loadSettings(raw: string | null): Settings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const data = JSON.parse(raw) as Partial<Settings>;
    return { reduceEffects: data.reduceEffects === true };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(s: Settings): string {
  return JSON.stringify(s);
}
