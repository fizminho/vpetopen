/** Accessibility toggle: reduces battle shake/flash/hit-stop. Persisted in
 * localStorage; the pure load/save lives in game/settings.ts. */
import { useState } from "react";
import { SETTINGS_KEY, loadSettings, saveSettings, type Settings } from "../game/settings";

export default function EffectsToggle() {
  const [settings, setSettings] = useState<Settings>(() =>
    loadSettings(localStorage.getItem(SETTINGS_KEY)),
  );

  const toggle = () => {
    const next = { ...settings, reduceEffects: !settings.reduceEffects };
    setSettings(next);
    localStorage.setItem(SETTINGS_KEY, saveSettings(next));
  };

  return (
    <label style={{ display: "inline-flex", alignItems: "center", gap: "var(--space-2)", fontSize: "var(--text-sm)" }}>
      <input type="checkbox" checked={settings.reduceEffects} onChange={toggle} aria-label="reduce battle effects" />
      Reduce battle effects (shake/flash)
    </label>
  );
}
