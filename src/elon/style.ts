import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadMono } from "@remotion/google-fonts/RobotoMono";

// Heavy condensed display + tabular mono for the money figures.
export const anton = loadAnton().fontFamily; // ultra-heavy impact headlines
export const bebas = loadBebas().fontFamily; // condensed sub-headlines
export const mono = loadMono().fontFamily; // tabular numerals

// Money / high-energy palette: deep black, neon cash-green, gold.
export const E = {
  black: "#050505",
  ink: "#0E0E0E",
  green: "#00E676", // neon money green
  greenDeep: "#0B5E32",
  gold: "#FFC53D",
  white: "#FFFFFF",
  smoke: "#B9C0C9",
} as const;

// Deep-black stage with a subtle green money-glow from below.
export const stageGlow = (intensity = 1): React.CSSProperties => ({
  background: `radial-gradient(120% 90% at 50% 62%, ${E.green}${Math.round(
    20 * intensity,
  )
    .toString(16)
    .padStart(2, "0")} 0%, ${E.black} 58%, #000 100%)`,
});
