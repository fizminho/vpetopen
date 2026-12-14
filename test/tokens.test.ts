import { describe, it, expect } from "vitest";
import { spacing, typeScale, radii, lightColors, darkColors } from "../src/design/tokens";

describe("design tokens", () => {
  it("has a 4px spacing scale", () => {
    expect(Object.keys(spacing)).toEqual(["1", "2", "3", "4", "6", "8", "12", "16"]);
    expect(spacing["1"]).toBe("4px");
    expect(spacing["16"]).toBe("64px");
  });

  it("has a type scale from xs to 4xl", () => {
    expect(Object.keys(typeScale)).toEqual(["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl"]);
    expect(typeScale["base"].size).toBe("16px");
    expect(typeScale["base"].lineHeight).toBe("1.5");
  });

  it("has semantic colors in light and dark variants", () => {
    for (const key of ["primary", "secondary", "success", "warning", "error", "surface", "surfaceAlt", "text", "textMuted", "border"]) {
      expect(lightColors).toHaveProperty(key);
      expect(darkColors).toHaveProperty(key);
    }
    expect(lightColors.surface).not.toBe(darkColors.surface);
  });

  it("has radius tokens", () => {
    expect(radii).toEqual({ sm: "4px", md: "8px", lg: "12px" });
  });
});
