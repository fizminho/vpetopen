/** Design tokens: 4px spacing scale, type scale, radii, semantic colours
 * for light and dark. These also generate the CSS custom properties in
 * styles/tokens.css. */
export const spacing = {
  "1": "4px",
  "2": "8px",
  "3": "12px",
  "4": "16px",
  "6": "24px",
  "8": "32px",
  "12": "48px",
  "16": "64px",
} as const;

export const typeScale = {
  xs: { size: "12px", lineHeight: "1.5" },
  sm: { size: "14px", lineHeight: "1.5" },
  base: { size: "16px", lineHeight: "1.5" },
  lg: { size: "18px", lineHeight: "1.4" },
  xl: { size: "20px", lineHeight: "1.3" },
  "2xl": { size: "24px", lineHeight: "1.3" },
  "3xl": { size: "30px", lineHeight: "1.2" },
  "4xl": { size: "36px", lineHeight: "1.1" },
} as const;

export const radii = {
  sm: "4px",
  md: "8px",
  lg: "12px",
} as const;

export const lightColors = {
  primary: "#3b5bdb",
  secondary: "#7048e8",
  success: "#2f9e44",
  warning: "#e8590c",
  error: "#c92a2a",
  surface: "#ffffff",
  surfaceAlt: "#f1f3f5",
  text: "#1a1d21",
  textMuted: "#5c6470",
  border: "#d0d4da",
} as const;

export const darkColors = {
  primary: "#748ffc",
  secondary: "#b197fc",
  success: "#69db7c",
  warning: "#ffa94d",
  error: "#ff6b6b",
  surface: "#1a1d21",
  surfaceAlt: "#252a31",
  text: "#eef0f3",
  textMuted: "#9aa1ac",
  border: "#3a4148",
} as const;
