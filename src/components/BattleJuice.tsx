/** Applies battle juice to the battle panel: shake/flash/hit-stop on the
 * container plus floating damage pops. Visuals only; honours the
 * reduce-effects setting and prefers-reduced-motion (CSS side). */
import { useEffect, useState } from "react";
import { battleFeedback, type Feedback, type TurnEvents } from "../game/feedback";

export function useJuice(turn: TurnEvents | undefined, reduceEffects: boolean) {
  const [juice, setJuice] = useState<{ fb: Feedback; nonce: number } | null>(null);

  useEffect(() => {
    if (!turn) return;
    const fb = battleFeedback(turn, { reduceEffects });
    const nonce = Date.now() + Math.floor(Math.random() * 1000);
    setJuice({ fb, nonce });
    const t = window.setTimeout(() => setJuice(null), Math.max(fb.shakeMs, 100));
    return () => window.clearTimeout(t);
    // turn identity changes only when a new turn resolves
  }, [turn, reduceEffects]);

  return juice;
}

export default function BattleJuice({ juice }: { juice: { fb: Feedback; nonce: number } | null }) {
  if (!juice) return null;
  const { fb, nonce } = juice;
  return (
    <>
      <span
        aria-hidden
        key={`dealt-${nonce}`}
        className="juice-pop"
        style={{
          position: "absolute",
          top: 8,
          left: "55%",
          fontWeight: 700,
          color: "var(--color-warning, orange)",
          pointerEvents: "none",
        }}
      >
        −{fb.dealt}
      </span>
      {fb.taken !== undefined && (
        <span
          aria-hidden
          key={`taken-${nonce}`}
          className="juice-pop"
          style={{
            position: "absolute",
            bottom: 8,
            left: "20%",
            fontWeight: 700,
            color: "var(--color-error)",
            pointerEvents: "none",
          }}
        >
          −{fb.taken}
        </span>
      )}
    </>
  );
}

/** Shake + flash classes for the battle container, keyed so re-triggers restart. */
export function juiceContainerClass(juice: { fb: Feedback; nonce: number } | null): { className: string; style: React.CSSProperties } {
  if (!juice) return { className: "", style: { position: "relative" } };
  const shake = juice.fb.shakeMs > 0 ? (juice.fb.tier === "large" ? "juice-shake-large" : "juice-shake") : "";
  return {
    className: shake,
    style: { position: "relative" },
  };
}

export function Flash({ juice }: { juice: { fb: Feedback; nonce: number } | null }) {
  if (!juice || !juice.fb.flash) return null;
  return (
    <span
      aria-hidden
      key={`flash-${juice.nonce}`}
      className="juice-flash"
      style={{
        position: "absolute",
        inset: 0,
        background: "var(--color-surface, white)",
        pointerEvents: "none",
        borderRadius: "inherit",
      }}
    />
  );
}
