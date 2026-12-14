/** Looping sprite animation: cycles a sheet row with a CSS steps() keyframe.
 * Pauses under prefers-reduced-motion (animations.css). */
import type { CSSProperties } from "react";

export function animationStyle(opts: {
  sheet: string;
  cellW: number;
  cellH: number;
  /** Columns in the whole sheet image. background-size must keep the full
   * sheet unsqueezed; the steps() walk then lands exactly on real cells. */
  sheetCols: number;
  row: number;
  frames: number;
  fps: number;
  scale?: number;
}): CSSProperties {
  const { sheet, cellW, cellH, sheetCols, row, frames, fps, scale = 1 } = opts;
  const duration = (1000 / fps) * frames;
  return {
    width: cellW * scale,
    height: cellH * scale,
    backgroundImage: `url(${sheet})`,
    backgroundSize: `${cellW * sheetCols * scale}px ${cellH * scale}px`,
    backgroundPositionY: `-${row * cellH * scale}px`,
    imageRendering: "pixelated",
    animation: `sprite-crawl ${duration}ms steps(${frames}) infinite`,
    "--sw": `${cellW * scale}px`,
    "--frames": frames,
  } as CSSProperties;
}

export default function AnimatedSprite(
  props: Parameters<typeof animationStyle>[0] & { label: string },
) {
  const { label, ...anim } = props;
  return <div aria-label={label} role="img" style={animationStyle(anim)} />;
}
