import { GINGER_SHEET, GINGER_ANIMATIONS, gingerFrame } from "../sprites/ginger";
import { animationStyle } from "./AnimatedSprite";
import type { CSSProperties } from "react";

export default function GingerSprite({
  anim,
  frame,
  fps,
}: {
  anim: string;
  frame: number;
  fps?: number;
}) {
  const style: CSSProperties = fps
    ? { ...animationStyle({ sheet: GINGER_SHEET, cellW: 64, cellH: 64, sheetCols: 4, sheetRows: 4, row: GINGER_ANIMATIONS[anim].row, frames: GINGER_ANIMATIONS[anim].frames, fps, scale: 2 }), transform: undefined }
    : {
        width: 64,
        height: 64,
        backgroundImage: `url(${GINGER_SHEET})`,
        backgroundPosition: gingerFrame(anim, frame),
        imageRendering: "pixelated",
        transform: "scale(2)",
        transformOrigin: "top left",
      };
  return (
    <div
      aria-label="ginger"
      role="img"
      style={style}
    />
  );
}
