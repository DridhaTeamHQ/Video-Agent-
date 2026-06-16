import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { theme } from "./theme";

export type TitleIntroProps = {
  title: string;
  subtitle: string;
};

export const TitleIntro: React.FC<TitleIntroProps> = ({ title, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Logo mark pops in with a spring (bouncy, physical motion).
  const logoScale = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 120, mass: 0.8 },
  });

  // Title fades + slides up.
  const titleProgress = interpolate(frame, [10, 35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Subtitle follows slightly later.
  const subtitleProgress = interpolate(frame, [25, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

  // Slow background drift for life.
  const glowShift = interpolate(frame, [0, 120], [0, 30], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        fontFamily: theme.font,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Radial glow background */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at ${50 + glowShift}% 40%, ${theme.bgAlt} 0%, ${theme.bg} 60%)`,
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
        }}
      >
        {/* Logo mark */}
        <div
          style={{
            width: 140,
            height: 140,
            borderRadius: 32,
            background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})`,
            transform: `scale(${logoScale})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 20px 80px ${theme.accent}55`,
          }}
        >
          <span style={{ fontSize: 80, fontWeight: 800, color: theme.text }}>
            {title.charAt(0)}
          </span>
        </div>

        {/* Title */}
        <h1
          style={{
            margin: 0,
            fontSize: 96,
            fontWeight: 800,
            color: theme.text,
            letterSpacing: -2,
            opacity: titleProgress,
            transform: `translateY(${(1 - titleProgress) * 30}px)`,
          }}
        >
          {title}
        </h1>

        {/* Subtitle */}
        <p
          style={{
            margin: 0,
            fontSize: 36,
            fontWeight: 500,
            color: theme.textMuted,
            opacity: subtitleProgress,
            transform: `translateY(${(1 - subtitleProgress) * 20}px)`,
          }}
        >
          {subtitle}
        </p>
      </div>
    </AbsoluteFill>
  );
};
