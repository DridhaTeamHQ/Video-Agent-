import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { E, mono } from "./style";

// ---------------------------------------------------------------------------
// Word-by-word kinetic reveal. Each word springs up + fades, staggered.
// ---------------------------------------------------------------------------
export const Words: React.FC<{
  text: string;
  startFrame?: number;
  stagger?: number;
  style?: React.CSSProperties;
  wordStyle?: React.CSSProperties;
}> = ({ text, startFrame = 0, stagger = 4, style, wordStyle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0.18em 0.28em",
        ...style,
      }}
    >
      {words.map((w, i) => {
        const s = spring({
          frame: frame - startFrame - i * stagger,
          fps,
          config: { damping: 14, stiffness: 180, mass: 0.6 },
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: s,
              transform: `translateY(${interpolate(s, [0, 1], [70, 0])}px) scale(${interpolate(
                s,
                [0, 1],
                [0.8, 1],
              )})`,
              ...wordStyle,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Colored accent line that wipes across the screen, then out.
// ---------------------------------------------------------------------------
export const Wipe: React.FC<{
  localStart: number;
  thickness?: number;
  color?: string;
}> = ({ localStart, thickness = 16, color = E.green }) => {
  const frame = useCurrentFrame() - localStart;
  if (frame < 0 || frame > 26) return null;
  const enter = interpolate(frame, [0, 8], [-110, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const exit = interpolate(frame, [12, 24], [0, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.7, 0, 0.84, 0),
  });
  return (
    <AbsoluteFill style={{ justifyContent: "center" }}>
      <div
        style={{
          height: thickness,
          width: "100%",
          background: color,
          transform: `translateX(${enter + exit}%)`,
          boxShadow: `0 0 60px ${color}`,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// A comma-grouped figure where each group flashes in, staggered.
// e.g. "$1,000,000,000,000" => groups slam in left-to-right.
// ---------------------------------------------------------------------------
export const BigFigure: React.FC<{
  text: string;
  startFrame?: number;
  stagger?: number;
  fontSize: number;
  color?: string;
}> = ({ text, startFrame = 0, stagger = 3, fontSize, color = E.green }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const groups = text.split(/(,)/); // keep commas as their own tokens
  let revealIndex = 0;
  return (
    <div
      style={{
        display: "flex",
        fontFamily: mono,
        fontWeight: 700,
        fontSize,
        color,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: -2,
        lineHeight: 1,
        textShadow: `0 0 40px ${color}66`,
      }}
    >
      {groups.map((g, i) => {
        const idx = revealIndex++;
        const s = spring({
          frame: frame - startFrame - idx * stagger,
          fps,
          config: { damping: 12, stiffness: 220, mass: 0.5 },
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: s,
              transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)`,
            }}
          >
            {g}
          </span>
        );
      })}
    </div>
  );
};
