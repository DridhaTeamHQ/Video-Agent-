import {
  AbsoluteFill,
  interpolate,
  random,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { C, mono } from "./style";

// ---------------------------------------------------------------------------
// Film grain — animated SVG turbulence, re-seeded each frame deterministically.
// ---------------------------------------------------------------------------
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => {
  const frame = useCurrentFrame();
  // Shift the noise tile each frame so grain "boils".
  const tx = (random(`gx-${frame}`) - 0.5) * 40;
  const ty = (random(`gy-${frame}`) - 0.5) * 40;
  return (
    <AbsoluteFill style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            stitchTiles="stitch"
          />
        </filter>
        <rect
          x={-20 + tx}
          y={-20 + ty}
          width="110%"
          height="110%"
          filter="url(#grain)"
        />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Chromatic aberration wrapper — splits content into R/cyan ghosts on impact.
// `impact` 0..1 controls split distance (drive it with a spring on cuts).
// ---------------------------------------------------------------------------
export const Chroma: React.FC<{
  impact: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ impact, children, style }) => {
  const d = impact * 14;
  return (
    <div style={{ position: "relative", ...style }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${-d}px)`, opacity: impact * 0.7, mixBlendMode: "screen", filter: "saturate(3)", color: "#ff0033" }}>
        {children}
      </div>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${d}px)`, opacity: impact * 0.7, mixBlendMode: "screen", filter: "saturate(3)", color: "#00ffff" }}>
        {children}
      </div>
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Red accent line that wipes across the screen, then out.
// `localStart` = frame when wipe begins.
// ---------------------------------------------------------------------------
export const RedWipe: React.FC<{ localStart: number; thickness?: number }> = ({
  localStart,
  thickness = 18,
}) => {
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
          background: C.red,
          transform: `translateX(${enter + exit}%)`,
          boxShadow: `0 0 60px ${C.red}`,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// Odometer roll-up number. Renders a vertical strip 0..target and slides it.
// ---------------------------------------------------------------------------
export const Odometer: React.FC<{
  value: number;
  startFrame?: number;
  durationInFrames?: number;
  fontSize: number;
  color?: string;
  digits?: number;
}> = ({
  value,
  startFrame = 0,
  durationInFrames = 30,
  fontSize,
  color = C.white,
  digits,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const current = Math.round(value * p);
  const str = digits ? String(current).padStart(digits, "0") : String(current);
  return (
    <span
      style={{
        fontFamily: mono,
        fontWeight: 700,
        fontSize,
        color,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: -1,
      }}
    >
      {str}
    </span>
  );
};

// ---------------------------------------------------------------------------
// Single digit that flips up into place (odometer-style per digit).
// ---------------------------------------------------------------------------
export const FlipNumber: React.FC<{
  value: number;
  startFrame?: number;
  fontSize: number;
  color?: string;
}> = ({ value, startFrame = 0, fontSize, color = C.white }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 140, mass: 0.7 },
  });
  const rot = interpolate(s, [0, 1], [90, 0]);
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: mono,
        fontWeight: 700,
        fontSize,
        color,
        transform: `perspective(400px) rotateX(${rot}deg)`,
        opacity: s,
      }}
    >
      {value}
    </span>
  );
};

// ---------------------------------------------------------------------------
// Flash card — a text block that slams in (scale + opacity snap) and holds.
// ---------------------------------------------------------------------------
export const FlashIn: React.FC<{
  startFrame?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  from?: "scale" | "left" | "up";
}> = ({ startFrame = 0, children, style, from = "scale" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 13, stiffness: 200, mass: 0.6 },
  });
  let transform = "";
  if (from === "scale") transform = `scale(${interpolate(s, [0, 1], [0.7, 1])})`;
  if (from === "left") transform = `translateX(${interpolate(s, [0, 1], [-120, 0])}px)`;
  if (from === "up") transform = `translateY(${interpolate(s, [0, 1], [80, 0])}px)`;
  return (
    <div style={{ opacity: s, transform, ...style }}>{children}</div>
  );
};

// ---------------------------------------------------------------------------
// Bass-drop screen shake. Returns a translate transform string for `frame`.
// ---------------------------------------------------------------------------
export const useShake = (startFrame: number, magnitude = 22, decay = 16) => {
  const frame = useCurrentFrame() - startFrame;
  if (frame < 0 || frame > decay) return { x: 0, y: 0 };
  const damp = interpolate(frame, [0, decay], [1, 0], {
    extrapolateRight: "clamp",
  });
  const x = (random(`sx-${Math.floor(frame)}`) - 0.5) * 2 * magnitude * damp;
  const y = (random(`sy-${Math.floor(frame)}`) - 0.5) * 2 * magnitude * damp;
  return { x, y };
};

// Impact value (1→0) for chroma/flash on a cut, springs down quickly.
export const useImpact = (startFrame: number, frames = 12) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [startFrame, startFrame + frames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
};

// White flash overlay on impact.
export const FlashFrame: React.FC<{ startFrame: number; frames?: number }> = ({
  startFrame,
  frames = 6,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null; // stay invisible until it fires
  const o = interpolate(frame, [startFrame, startFrame + frames], [0.9, 0], {
    extrapolateRight: "clamp",
  });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: C.white, opacity: o }} />;
};
