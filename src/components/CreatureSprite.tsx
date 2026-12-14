/** Animated creature sprite: cycles the procedurally generated 2-frame idle
 * sheet (32x16, 2 columns) at 2 fps for a gentle bob. Pauses under
 * prefers-reduced-motion via animations.css. Shiny creatures get a sparkle. */
import AnimatedSprite from "./AnimatedSprite";

export default function CreatureSprite({
  spriteKey,
  scale = 4,
  label,
  shiny = false,
}: {
  spriteKey: string;
  scale?: number;
  label: string;
  shiny?: boolean;
}) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
      <AnimatedSprite
        label={label}
        sheet={`/sprites/creatures/${spriteKey}_idle2v1.png`}
        cellW={16}
        cellH={16}
        sheetCols={2}
        row={0}
        frames={2}
        fps={2}
        scale={scale}
      />
      {shiny && <span aria-label="shiny variant" title="Shiny variant">✨</span>}
    </span>
  );
}
