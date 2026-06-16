import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

// --- News-graphics palette ------------------------------------------------
const C = {
  bg: "#0A0E1A",
  bgAlt: "#121829",
  panel: "#1A2238",
  red: "#FF3B47",
  redDeep: "#C81E2A",
  amber: "#FFB020",
  green: "#2ECC71",
  text: "#FFFFFF",
  muted: "#8A96B4",
  font: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
};

// --- Reusable bits --------------------------------------------------------

// Eases a value in over [start,end] frames using a soft ease-out curve.
const useReveal = (start: number, end: number) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
};

// A small uppercase label that names each scene, news-ticker style.
const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = C.red,
}) => {
  const p = useReveal(2, 16);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        opacity: p,
        transform: `translateX(${(1 - p) * -30}px)`,
      }}
    >
      <div style={{ width: 56, height: 6, background: color, borderRadius: 3 }} />
      <span
        style={{
          fontSize: 26,
          fontWeight: 800,
          letterSpacing: 4,
          textTransform: "uppercase",
          color,
        }}
      >
        {children}
      </span>
    </div>
  );
};

// Fades a whole scene in at the start and out near the end.
const Scene: React.FC<{
  durationInFrames: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ durationInFrames, children, style }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [0, 12, durationInFrames - 12, durationInFrames],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  return (
    <AbsoluteFill
      style={{
        padding: 120,
        justifyContent: "center",
        opacity,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// Word-by-word headline that slides up.
const Headline: React.FC<{
  words: { text: string; color?: string }[];
  size?: number;
  delay?: number;
}> = ({ words, size = 96, delay = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <h1
      style={{
        margin: 0,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.05,
        letterSpacing: -2,
        color: C.text,
        display: "flex",
        flexWrap: "wrap",
        gap: "0 0.28em",
      }}
    >
      {words.map((w, i) => {
        const start = delay + i * 4;
        const p = interpolate(frame, [start, start + 16], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: p,
              transform: `translateY(${(1 - p) * 36}px)`,
              color: w.color ?? C.text,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </h1>
  );
};

// --- Scenes ---------------------------------------------------------------

// 1. HOOK
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const linePop = spring({ frame: frame - 8, fps, config: { damping: 14 } });
  return (
    <Scene durationInFrames={120} style={{ background: C.bg }}>
      <PulseGlow color={C.red} />
      <Kicker>Breaking · Policy</Kicker>
      <div style={{ height: 40 }} />
      <Headline
        words={[
          { text: "The" },
          { text: "UK" },
          { text: "may" },
          { text: "ban" },
          { text: "social" },
          { text: "media" },
        ]}
        delay={6}
      />
      <Headline
        words={[{ text: "for", color: C.muted }, { text: "under-16s.", color: C.red }]}
        size={120}
        delay={30}
      />
      <div
        style={{
          marginTop: 40,
          height: 8,
          width: 520,
          background: C.red,
          borderRadius: 4,
          transform: `scaleX(${linePop})`,
          transformOrigin: "left",
        }}
      />
    </Scene>
  );
};

// 2. THE PROPOSAL
const SceneProposal: React.FC = () => {
  const p1 = useReveal(20, 40);
  const p2 = useReveal(40, 60);
  return (
    <Scene durationInFrames={120} style={{ background: C.bgAlt }}>
      <Kicker color={C.amber}>What's on the table</Kicker>
      <div style={{ height: 48 }} />
      <Headline
        words={[
          { text: "A" },
          { text: "total" },
          { text: "ban", color: C.amber },
          { text: "for" },
          { text: "under-16s," },
        ]}
        size={84}
        delay={6}
      />
      <p
        style={{
          fontSize: 44,
          fontWeight: 600,
          color: C.text,
          margin: "32px 0 0",
          opacity: p1,
          transform: `translateY(${(1 - p1) * 24}px)`,
        }}
      >
        modeled on Australia's world-first restrictions.
      </p>
      <p
        style={{
          fontSize: 34,
          fontWeight: 500,
          color: C.muted,
          margin: "40px 0 0",
          maxWidth: 1200,
          opacity: p2,
          transform: `translateY(${(1 - p2) * 20}px)`,
        }}
      >
        Gaming apps would strip stranger-chat for young users — and under-18s
        would be blocked from romantic AI chatbots.
      </p>
    </Scene>
  );
};

// 3. AFFECTED PLATFORMS
const PLATFORMS = [
  "TikTok",
  "YouTube",
  "Instagram",
  "Snapchat",
  "Facebook",
  "X",
  "Reddit",
  "Threads",
  "Twitch",
  "Kick",
];
const ScenePlatforms: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Scene durationInFrames={150} style={{ background: C.bg }}>
      <Kicker>In scope</Kicker>
      <div style={{ height: 36 }} />
      <Headline
        words={[{ text: "10" }, { text: "platforms", color: C.red }, { text: "affected" }]}
        size={72}
        delay={6}
      />
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 24,
          marginTop: 56,
          maxWidth: 1400,
        }}
      >
        {PLATFORMS.map((name, i) => {
          const start = 24 + i * 6;
          const pop = spring({
            frame: frame - start,
            fps,
            config: { damping: 13, stiffness: 130 },
          });
          return (
            <div
              key={name}
              style={{
                padding: "22px 40px",
                borderRadius: 18,
                background: C.panel,
                border: `2px solid ${C.red}44`,
                fontSize: 40,
                fontWeight: 700,
                color: C.text,
                transform: `scale(${pop})`,
                opacity: pop,
              }}
            >
              {name}
            </div>
          );
        })}
      </div>
    </Scene>
  );
};

// 4. WHO & WHEN
const SceneWhen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const datePop = spring({ frame: frame - 30, fps, config: { damping: 16 } });
  const p = useReveal(50, 70);
  return (
    <Scene durationInFrames={150} style={{ background: C.bgAlt }}>
      <Kicker color={C.amber}>Who & when</Kicker>
      <div style={{ height: 48 }} />
      <Headline
        words={[{ text: "PM" }, { text: "Keir" }, { text: "Starmer" }]}
        size={88}
        delay={6}
      />
      <p
        style={{
          fontSize: 40,
          color: C.muted,
          margin: "20px 0 0",
          opacity: p,
        }}
      >
        is expected to announce the plan in a speech on
      </p>
      <div
        style={{
          marginTop: 44,
          display: "inline-flex",
          alignItems: "baseline",
          gap: 24,
          padding: "28px 56px",
          background: C.red,
          borderRadius: 24,
          alignSelf: "flex-start",
          transform: `scale(${datePop})`,
        }}
      >
        <span style={{ fontSize: 96, fontWeight: 800, color: C.text }}>
          Jun 17
        </span>
        <span style={{ fontSize: 52, fontWeight: 700, color: "#ffffffcc" }}>
          2026
        </span>
      </div>
    </Scene>
  );
};

// 5. THE WHY
const SceneWhy: React.FC = () => {
  const p1 = useReveal(20, 40);
  const p2 = useReveal(60, 90);
  return (
    <Scene durationInFrames={150} style={{ background: C.bg }}>
      <Kicker>Why now</Kicker>
      <div style={{ height: 40 }} />
      <Headline
        words={[
          { text: "Teen" },
          { text: "mental" },
          { text: "health", color: C.red },
        ]}
        size={84}
        delay={6}
      />
      <p
        style={{
          fontSize: 42,
          fontWeight: 600,
          color: C.text,
          margin: "28px 0 0",
          maxWidth: 1300,
          opacity: p1,
          transform: `translateY(${(1 - p1) * 20}px)`,
        }}
      >
        Concerns over self-harm and harmful content are driving the push.
      </p>
      <div
        style={{
          marginTop: 48,
          borderLeft: `8px solid ${C.red}`,
          paddingLeft: 40,
          maxWidth: 1300,
          opacity: p2,
          transform: `translateX(${(1 - p2) * 30}px)`,
        }}
      >
        <p
          style={{
            fontSize: 40,
            fontStyle: "italic",
            color: C.text,
            lineHeight: 1.4,
            margin: 0,
          }}
        >
          “Harmful content significantly exacerbated her self-harm.”
        </p>
        <p style={{ fontSize: 30, color: C.muted, margin: "20px 0 0" }}>
          — Mother of murdered teen Brianna Ghey
        </p>
      </div>
    </Scene>
  );
};

// 6. THE DEBATE
const SceneDebate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const forPop = spring({ frame: frame - 20, fps, config: { damping: 15 } });
  const againstPop = spring({ frame: frame - 32, fps, config: { damping: 15 } });

  const Col: React.FC<{
    title: string;
    color: string;
    items: string[];
    pop: number;
  }> = ({ title, color, items, pop }) => (
    <div
      style={{
        flex: 1,
        background: C.panel,
        borderRadius: 24,
        padding: 48,
        borderTop: `8px solid ${color}`,
        transform: `translateY(${(1 - pop) * 40}px)`,
        opacity: pop,
      }}
    >
      <div style={{ fontSize: 40, fontWeight: 800, color, marginBottom: 28 }}>
        {title}
      </div>
      {items.map((it) => (
        <div
          key={it}
          style={{
            fontSize: 32,
            color: C.text,
            marginBottom: 22,
            display: "flex",
            gap: 16,
          }}
        >
          <span style={{ color }}>•</span>
          <span>{it}</span>
        </div>
      ))}
    </div>
  );

  return (
    <Scene durationInFrames={150} style={{ background: C.bgAlt }}>
      <Kicker color={C.amber}>The debate</Kicker>
      <div style={{ height: 44 }} />
      <div style={{ display: "flex", gap: 48 }}>
        <Col
          title="For"
          color={C.green}
          pop={forPop}
          items={[
            "Shields kids from harm",
            "Tackles a mental-health crisis",
            "Backed by grieving families",
          ]}
        />
        <Col
          title="Against"
          color={C.red}
          pop={againstPop}
          items={[
            "Benefits unproven",
            "Privacy & isolation risks",
            "Age checks easily bypassed",
          ]}
        />
      </div>
    </Scene>
  );
};

// 7. OUTRO
const SceneOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: frame - 6, fps, config: { damping: 14 } });
  const p = useReveal(30, 50);
  return (
    <Scene
      durationInFrames={90}
      style={{ background: C.bg, alignItems: "center", textAlign: "center" }}
    >
      <PulseGlow color={C.red} />
      <h1
        style={{
          fontSize: 92,
          fontWeight: 800,
          color: C.text,
          margin: 0,
          transform: `scale(${pop})`,
          letterSpacing: -2,
        }}
      >
        A policy to watch.
      </h1>
      <p style={{ fontSize: 34, color: C.muted, marginTop: 28, opacity: p }}>
        Source: TechCrunch · June 2026
      </p>
    </Scene>
  );
};

// A soft pulsing radial glow used on hook/outro.
const PulseGlow: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pulse = 0.5 + 0.5 * Math.sin((frame / fps) * Math.PI);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 50%, ${color}22 0%, transparent 55%)`,
        opacity: 0.4 + pulse * 0.4,
      }}
    />
  );
};

// --- Bottom progress bar across the whole video ---------------------------
const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const w = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end" }}>
      <div style={{ height: 8, background: "#ffffff14" }}>
        <div
          style={{
            height: "100%",
            width: `${w}%`,
            background: `linear-gradient(90deg, ${C.red}, ${C.amber})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// --- Main composition -----------------------------------------------------
export const SocialMediaBan: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily: C.font }}>
      <Sequence durationInFrames={120}>
        <SceneHook />
      </Sequence>
      <Sequence from={120} durationInFrames={120}>
        <SceneProposal />
      </Sequence>
      <Sequence from={240} durationInFrames={150}>
        <ScenePlatforms />
      </Sequence>
      <Sequence from={390} durationInFrames={150}>
        <SceneWhen />
      </Sequence>
      <Sequence from={540} durationInFrames={150}>
        <SceneWhy />
      </Sequence>
      <Sequence from={690} durationInFrames={150}>
        <SceneDebate />
      </Sequence>
      <Sequence from={840} durationInFrames={90}>
        <SceneOutro />
      </Sequence>
      <ProgressBar />
    </AbsoluteFill>
  );
};
