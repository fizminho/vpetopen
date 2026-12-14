import { useEffect, useState } from "react";
import { tick, feed, train, sleep, care, play, medicine, type Creature } from "../game/creature";
import { SPECIES } from "../data/species";
import { heroineAtlas, animation } from "../sprites/atlas";
import AnimatedSprite from "./AnimatedSprite";
import { computeMood, MOODS } from "../game/mood";
import { computePersonality } from "../game/personality";
import type { ItemId, Wallet } from "../game/economy";

/** Digivice-style device screen: heroine on the left, partner stats and
 * care buttons on the right. The caller owns the creature state; time
 * decay arrives as window "creature-tick" events (detail = ms elapsed)
 * and the app schedules them with a real interval. */
export default function DeviceScreen({
  creature,
  onChange,
  feedAmount = 30,
  decorations = 0,
  wallet,
  onUseItem,
  pets,
  activeIndex = 0,
  onSwitch,
}: {
  creature: Creature;
  onChange: (c: Creature) => void;
  feedAmount?: number;
  /** Purchased habitat decorations, rendered so spending is visible. */
  decorations?: number;
  wallet?: Wallet;
  onUseItem?: (item: ItemId) => boolean;
  /** Roster (v4): when more than one pet is raised, show a switcher. */
  pets?: Creature[];
  activeIndex?: number;
  onSwitch?: (index: number) => void;
}) {
  useEffect(() => {
    const onTick = (e: Event) => {
      const dt = (e as CustomEvent<number>).detail;
      const next = tick(creature, dt);
      if (next !== creature) onChange(next);
    };
    window.addEventListener("creature-tick", onTick);
    return () => window.removeEventListener("creature-tick", onTick);
  }, [creature, onChange]);

  const species = SPECIES[creature.speciesId];
  const [squash, setSquash] = useState(0);
  const act = (fn: (c: Creature) => Creature) => () => {
    const next = fn(creature);
    if (next !== creature) {
      onChange(next);
      setSquash(Date.now()); // small-tier juice: squash-and-stretch pop
      window.setTimeout(() => setSquash(0), 240);
    }
  };

  const mood = computeMood(creature);
  const moodInfo = MOODS[mood];
  const bar = (label: string, value: number, low = false) => (
    <label style={{ display: "grid", fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>
      {label} {Math.round(value)}
      {low && <span aria-hidden style={{ color: "var(--color-error)" }}>⚠</span>}
      <span
        aria-label={label}
        style={{
          display: "block",
          height: 8,
          borderRadius: "var(--radius-sm)",
          background: "var(--color-surface-alt)",
          border: "1px solid var(--color-border)",
        }}
      >
        <span
          style={{
            display: "block",
            width: `${value}%`,
            height: "100%",
            borderRadius: "var(--radius-sm)",
            background: value < 20 ? "var(--color-error)" : value < 50 ? "var(--color-warning)" : "var(--color-success)",
          }}
        />
      </span>
    </label>
  );

  return (
    <section
      aria-label="Partner device"
      style={{
        display: "flex",
        gap: "var(--space-6)",
        padding: "var(--space-4)",
        border: "2px solid var(--color-border)",
        borderRadius: "var(--radius-lg)",
        maxWidth: 560,
        alignItems: "center",
      }}
    >
      <div style={{ display: "grid", justifyItems: "center", gap: "var(--space-2)" }}>
        {pets && pets.length > 1 && onSwitch && (
          <div role="group" aria-label="pet roster" style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
            <button type="button" aria-label="previous pet" disabled={activeIndex <= 0} onClick={() => onSwitch(activeIndex - 1)}>‹</button>
            <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>{activeIndex + 1}/{pets.length}</span>
            <button type="button" aria-label="next pet" disabled={activeIndex >= pets.length - 1} onClick={() => onSwitch(activeIndex + 1)}>›</button>
          </div>
        )}
        <div className={squash ? "juice-squash" : ""} style={{ width: 80, height: 120, overflow: "hidden" }}>
          <AnimatedSprite
            label="heroine"
            sheet="/sprites/heroine_sheet_v2.png"
            cellW={heroineAtlas.cell[0]}
            cellH={heroineAtlas.cell[1]}
            sheetCols={8}
            sheetRows={14}
            row={animation("idle_right").row}
            frames={animation("idle_right").frames}
            fps={4}
            scale={1.6}
          />
        </div>
        <span
          aria-label={`mood ${moodInfo.label}`}
          title={moodInfo.label}
          style={{ fontSize: "var(--text-xl)" }}
        >
          {moodInfo.emote}
        </span>
      </div>

      <div style={{ flex: 1, display: "grid", gap: "var(--space-2)" }}>
        <strong style={{ fontSize: "var(--text-lg)" }}>
          {creature.shiny ? "✨ " : ""}{species.name} <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>stage {species.stage}</span>
          {creature.feral && <span style={{ color: "var(--color-error)" }}> · FERAL</span>}
        </strong>
        {bar("Hunger", creature.hunger, creature.hunger < 20)}
        {bar("Energy", creature.energy, creature.energy < 20)}
        {bar("Loyalty", creature.loyalty, creature.loyalty < 40)}
        {bar("Weight", (creature.weight / 50) * 100, creature.weight > 40)}
        <div style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
          Power {creature.basePower} · wins {creature.wins} · {computePersonality(creature.history)} · weight {Math.round(creature.weight)}{creature.sick ? " · SICK" : ""}
          {creature.sleeping ? " · sleeping" : ""}
        </div>
        {decorations > 0 && (
          <div aria-label="habitat decorations" style={{ fontSize: "var(--text-lg)" }}>
            {Array.from({ length: Math.min(decorations, 6) }).map((_, i) => (
              <span key={i}>{["🌿", "🪨", "🎁", "🌸", "🪵", "✨"][i]}</span>
            ))}
          </div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-2)", marginTop: "var(--space-2)" }}>
          <button type="button" onClick={act((c) => feed(c, feedAmount))} disabled={creature.feral}>Feed</button>
          <button type="button" onClick={act(train)} disabled={creature.feral || creature.sick}>Train</button>
          <button type="button" onClick={act(play)} disabled={creature.feral || creature.sick || creature.sleeping}>Play</button>
          <button type="button" onClick={() => {
            if (onUseItem?.("medicine")) {
              const next = medicine(creature);
              if (next !== creature) onChange(next);
            }
          }} disabled={creature.feral || !creature.sick || !wallet || wallet.items.medicine < 1 || !onUseItem}>
            Use medicine{wallet ? ` · ${wallet.items.medicine}` : ""}
          </button>
          <button type="button" onClick={() => {
            if (onUseItem?.("treat")) {
              const next = feed(creature, feedAmount);
              if (next !== creature) onChange(next);
            }
          }} disabled={creature.feral || !wallet || wallet.items.treat < 1 || !onUseItem}>
            Use treat{wallet ? ` · ${wallet.items.treat}` : ""}
          </button>
          <button type="button" onClick={act(sleep)} disabled={creature.feral}>{creature.sleeping ? "Wake" : "Sleep"}</button>
          <button type="button" onClick={act(care)} disabled={creature.feral}>Care</button>
        </div>
      </div>
    </section>
  );
}
