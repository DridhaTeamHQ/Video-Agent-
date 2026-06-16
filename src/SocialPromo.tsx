import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { theme } from "./theme";

export type SocialPromoProps = {
  headline: string;
  features: string[];
  cta: string;
};

// A single word/line that slides up and fades in.
const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  return (
    <div
      style={{
        opacity: progress,
        transform: `translateY(${(1 - progress) * 40}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const SocialPromo: React.FC<SocialPromoProps> = ({
  headline,
  features,
  cta,
}) => {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(160deg, ${theme.bgAlt}, ${theme.bg})`,
        fontFamily: theme.font,
        padding: 80,
      }}
    >
      {/* Scene 1: Headline */}
      <Sequence durationInFrames={2.5 * fps} layout="none">
        <AbsoluteFill
          style={{ alignItems: "center", justifyContent: "center" }}
        >
          <Reveal>
            <h1
              style={{
                fontSize: 110,
                fontWeight: 800,
                color: theme.text,
                textAlign: "center",
                lineHeight: 1.05,
                letterSpacing: -2,
                margin: 0,
              }}
            >
              {headline}
            </h1>
          </Reveal>
        </AbsoluteFill>
      </Sequence>

      {/* Scene 2: Feature list */}
      <Sequence from={2.5 * fps} durationInFrames={3 * fps} layout="none">
        <AbsoluteFill
          style={{
            justifyContent: "center",
            gap: 40,
            paddingLeft: 40,
          }}
        >
          {features.map((feature, i) => (
            <Reveal key={feature} delay={i * 12}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 28,
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    flexShrink: 0,
                    borderRadius: 16,
                    background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                    fontWeight: 800,
                    color: theme.text,
                  }}
                >
                  ✓
                </div>
                <span
                  style={{ fontSize: 52, fontWeight: 600, color: theme.text }}
                >
                  {feature}
                </span>
              </div>
            </Reveal>
          ))}
        </AbsoluteFill>
      </Sequence>

      {/* Scene 3: CTA button */}
      <Sequence from={5.5 * fps} layout="none">
        <CtaScene cta={cta} />
      </Sequence>
    </AbsoluteFill>
  );
};

const CtaScene: React.FC<{ cta: string }> = ({ cta }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 10, stiffness: 100 } });
  // Gentle pulsing to draw the eye.
  const pulse = 1 + 0.04 * Math.sin((frame / fps) * Math.PI * 2);

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          transform: `scale(${pop * pulse})`,
          padding: "40px 80px",
          borderRadius: 999,
          background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent2})`,
          fontSize: 60,
          fontWeight: 800,
          color: theme.text,
          boxShadow: `0 24px 80px ${theme.accent}66`,
        }}
      >
        {cta}
      </div>
    </AbsoluteFill>
  );
};
