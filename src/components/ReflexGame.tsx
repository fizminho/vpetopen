import { useEffect, useRef, useState } from "react";
import { reflexReward } from "../game/reflex";

const WINDOW_MS = 3000;

/** 3-second tap rush; earnings call onEarn exactly once per run. */
export default function ReflexGame({ onEarn }: { onEarn: (credits: number) => void }) {
  const [running, setRunning] = useState(false);
  const [taps, setTaps] = useState(0);
  const tapsRef = useRef(0);
  const [result, setResult] = useState<number | null>(null);
  const earnedRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => {
      setRunning(false);
      const reward = reflexReward(tapsRef.current);
      setResult(reward);
      if (!earnedRef.current) {
        earnedRef.current = true;
        onEarn(reward);
      }
    }, WINDOW_MS);
    return () => window.clearTimeout(id);
    // taps intentionally omitted: the window length is fixed
  }, [running, onEarn]);

  const start = () => {
    earnedRef.current = false;
    tapsRef.current = 0;
    setTaps(0);
    setResult(null);
    setRunning(true);
  };

  return (
    <section aria-label="Mini-game" style={{ padding: "var(--space-4)", border: "2px solid var(--color-border)", borderRadius: "var(--radius-lg)", maxWidth: 560 }}>
      <h2 style={{ fontSize: "var(--text-md)", marginTop: 0 }}>Tap rush</h2>
      <p style={{ margin: "0 0 var(--space-2)", fontSize: "var(--text-sm)", color: "var(--color-text-muted)" }}>
        Tap as fast as you can for 3 seconds — 2 credits per tap.
      </p>
      {running ? (
        <button type="button" style={{ minHeight: 44, minWidth: 44, fontSize: "var(--text-lg)" }} onClick={() => {
          tapsRef.current += 1;
          setTaps(tapsRef.current);
        }}>
          Tap! ({taps})
        </button>
      ) : (
        <button type="button" style={{ minHeight: 44 }} onClick={start}>
          Start
        </button>
      )}
      {result !== null && (
        <p style={{ margin: "var(--space-2) 0 0", fontSize: "var(--text-sm)" }}>
          Earned {result} credit{result === 1 ? "" : "s"} ({taps} taps)
        </p>
      )}
    </section>
  );
}
