import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { theme } from "./theme";

export type Bar = { label: string; value: number };

export type DataExplainerProps = {
  title: string;
  bars: Bar[];
  bigNumber: number;
  bigNumberLabel: string;
};

export const DataExplainer: React.FC<DataExplainerProps> = ({
  title,
  bars,
  bigNumber,
  bigNumberLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProgress = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Count-up number that eases to its final value.
  const countProgress = interpolate(frame, [15, 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const displayNumber = Math.round(bigNumber * countProgress);

  const maxValue = Math.max(...bars.map((b) => b.value));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg,
        fontFamily: theme.font,
        padding: 100,
        flexDirection: "column",
        gap: 60,
      }}
    >
      {/* Title */}
      <h1
        style={{
          margin: 0,
          fontSize: 72,
          fontWeight: 800,
          color: theme.text,
          opacity: titleProgress,
          transform: `translateY(${(1 - titleProgress) * 20}px)`,
        }}
      >
        {title}
      </h1>

      <div style={{ display: "flex", gap: 80, flex: 1 }}>
        {/* Big counting number */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            minWidth: 480,
          }}
        >
          <span
            style={{
              fontSize: 200,
              fontWeight: 800,
              color: theme.accent,
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {displayNumber.toLocaleString()}
          </span>
          <span style={{ fontSize: 40, color: theme.textMuted, marginTop: 16 }}>
            {bigNumberLabel}
          </span>
        </div>

        {/* Animated bar chart */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 32,
          }}
        >
          {bars.map((bar, i) => {
            const delay = 25 + i * 8;
            const grow = spring({
              frame: frame - delay,
              fps,
              config: { damping: 18, stiffness: 90 },
            });
            const widthPct = (bar.value / maxValue) * 100 * grow;
            return (
              <div key={bar.label}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 10,
                    fontSize: 30,
                    color: theme.text,
                    fontWeight: 600,
                  }}
                >
                  <span>{bar.label}</span>
                  <span style={{ color: theme.textMuted }}>
                    {Math.min(bar.value, Math.round(bar.value * grow))}
                  </span>
                </div>
                <div
                  style={{
                    height: 36,
                    borderRadius: 18,
                    background: theme.bgAlt,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${widthPct}%`,
                      borderRadius: 18,
                      background: `linear-gradient(90deg, ${theme.accent}, ${theme.accent2})`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
