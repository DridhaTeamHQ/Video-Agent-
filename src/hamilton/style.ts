import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadMono } from "@remotion/google-fonts/RobotoMono";

// Heavy condensed display (Druk/Bebas energy) + tabular mono for stats.
export const anton = loadAnton().fontFamily; // ultra-heavy impact headlines
export const bebas = loadBebas().fontFamily; // condensed sub-headlines
export const mono = loadMono().fontFamily; // tabular numerals

export const C = {
  red: "#DC0000",
  redDeep: "#7A0000",
  black: "#0A0A0A",
  white: "#FFFFFF",
  silver: "#C8CCD0", // Mercedes references
  gold: "#FFC53D",
  ink: "#161616",
} as const;

// Reusable deep-black background with a subtle red radial glow.
export const stageGlow = (intensity = 1): React.CSSProperties => ({
  background: `radial-gradient(120% 80% at 50% 38%, ${C.red}${Math.round(
    22 * intensity,
  )
    .toString(16)
    .padStart(2, "0")} 0%, ${C.black} 55%, #000 100%)`,
});
