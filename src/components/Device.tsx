/** v-pet device shell: an LCD screen inside a Digimon-style body with three
 * hardware buttons A (select) / B (next) / C (back). All features are
 * screens in a loop, driven by the buttons or the keyboard
 * (Up/Down = move, Enter/A = press, Escape/C = back). The control that
 * opens each screen gets focus, so keyboard and gamepad users are never
 * stranded (game-ui-ux). */
import { useEffect, useRef, useState, type ReactNode } from "react";
import "./device.css";

export type ScreenId = "main" | "battle" | "dex" | "shop" | "game" | "settings";

export const MENU: Array<{ id: ScreenId; icon: string; label: string }> = [
  { id: "battle", icon: "⚔", label: "battle" },
  { id: "dex", icon: "📖", label: "dex" },
  { id: "shop", icon: "🛒", label: "shop" },
  { id: "game", icon: "🎮", label: "game" },
  { id: "settings", icon: "⚙", label: "set" },
];

export default function Device({
  status,
  main,
  battle,
  dex,
  shop,
  game,
  settings,
  away,
}: {
  /** status strip content on the main screen (icons + clock) */
  status?: ReactNode;
  main: ReactNode;
  battle: ReactNode;
  dex: ReactNode;
  shop: ReactNode;
  game: ReactNode;
  settings: ReactNode;
  /** "while you were away" overlay content, or null */
  away?: ReactNode;
}) {
  const [screen, setScreen] = useState<ScreenId>("main");
  const lcdRef = useRef<HTMLDivElement>(null);

  // one control focused on open (game-ui-ux): focus the first visible button
  useEffect(() => {
    const buttons = lcdRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [];
    for (const b of buttons) {
      if (!b.closest("[data-screen][hidden]")) {
        b.focus();
        break;
      }
    }
  }, [screen]);

  const focusables = (): HTMLElement[] =>
    Array.from(lcdRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? []).filter(
      (b) => !b.closest("[data-screen][hidden]"),
    );

  const cycle = (dir: 1 | -1) => {
    const items = focusables();
    if (items.length === 0) return;
    const idx = items.indexOf(document.activeElement as HTMLElement);
    const next = items[(idx + dir + items.length) % items.length] ?? items[0];
    next.focus();
  };

  const pressA = () => {
    const el = document.activeElement as HTMLElement | null;
    if (el && lcdRef.current?.contains(el)) el.click();
    else focusables()[0]?.click();
  };

  const back = () => {
    if (screen !== "main") setScreen("main");
  };

  // keyboard mirror of the hardware buttons
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      cycle(1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      cycle(-1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      pressA();
    } else if (e.key === "Escape" || e.key === "Backspace") {
      e.preventDefault();
      back();
    }
  };

  // screens stay mounted (display:none when inactive) so taming progress,
  // mini-game timers etc. survive screen switches — like a real v-pet
  const screens: Array<[ScreenId, ReactNode]> = [
    ["main", main],
    ["battle", battle],
    ["dex", dex],
    ["shop", shop],
    ["game", game],
    ["settings", settings],
  ];

  return (
    <div className="vp-page">
      <div className="vp-device">
        <div className="vp-antenna" aria-hidden="true" />
        <div className="vp-lcd-frame">
          <div
            ref={lcdRef}
            className="vp-lcd vp-dotfont"
            role="application"
            aria-label={`device ${screen === "main" ? "main screen" : `${screen} screen`}`}
            onKeyDown={onKeyDown}
          >
            {screen === "main" && status}
            {screens.map(([id, node]) => (
              <div key={id} data-screen={id} hidden={id !== screen}>
                {node}
              </div>
            ))}
            {screen === "main" && (
              <nav className="vp-menu" aria-label="device menu">
                {MENU.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-label={`${m.label} menu`}
                    onClick={() => setScreen(m.id)}
                  >
                    <span className="icon" aria-hidden="true">
                      {m.icon}
                    </span>
                    {m.label}
                  </button>
                ))}
              </nav>
            )}
            {away && <div className="vp-away">{away}</div>}
          </div>
        </div>
        <div className="vp-buttons" role="toolbar" aria-label="device buttons">
          <button type="button" className="vp-btn" aria-label="A: select" onClick={pressA}>
            A<small>SEL</small>
          </button>
          <button type="button" className="vp-btn" aria-label="B: next" onClick={() => cycle(1)}>
            B<small>NEXT</small>
          </button>
          <button type="button" className="vp-btn" aria-label="C: back" onClick={back}>
            C<small>BACK</small>
          </button>
        </div>
        <div className="vp-label">taming · v-pet</div>
      </div>
    </div>
  );
}
