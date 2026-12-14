import { useEffect, useState } from "react";
import type { Creature } from "../game/creature";

/** Optional care reminder: while the app is open, fires a local notification
 * when a creature-tick event reports stats in the danger zone. */
export default function ReminderToggle({ creature }: { creature?: Creature | null }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!enabled || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const onTick = () => {
      if (!creature) return;
      const hungry = creature.hunger < 15;
      const exhausted = creature.energy < 10;
      const sick = creature.sick;
      if (hungry || exhausted || sick) {
        new Notification("Your creature needs care!", {
          body: sick ? "It is sick — give it medicine." : hungry ? "It is starving — feed it soon." : "It is exhausted — let it sleep.",
        });
      }
    };
    window.addEventListener("creature-tick", onTick);
    return () => window.removeEventListener("creature-tick", onTick);
  }, [enabled, creature]);

  if (typeof Notification === "undefined") return null;
  if (Notification.permission === "granted") {
    return (
      <button type="button" onClick={() => setEnabled((e) => !e)}>
        {enabled ? "Disable care reminders" : "Enable care reminders"}
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={async () => {
        const p = await Notification.requestPermission();
        if (p === "granted") setEnabled(true);
      }}
    >
      Enable care reminders
    </button>
  );
}
