import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Grain } from "../hamilton/fx";
import { Chroma, FlashFrame, useShake, useImpact } from "../hamilton/fx";
import { anton, bebas, mono, E, stageGlow } from "./style";
import { Words, Wipe, BigFigure } from "./fx";

// ===========================================================================
// ELON → TRILLIONAIRE — bold high-energy vertical kinetic-typography reel.
// 1080x1920 @ 30fps · 720 frames (24s)
//
// Beats:
//   HOOK     0–90    (3s)  "BREAKING" + ELON MUSK
//   REVEAL   90–270  (6s)  TRILLIONAIRE slams in
//   NUMBER   270–480 (7s)  $1,000,000,000,000 figure
//   SCALE    480–600 (4s)  punch-fact cuts
//   HOW      600–660 (2s)  TESLA · SPACEX · xAI
//   CLOSE    660–720 (2s)  "in our lifetime" + CTA
// ===========================================================================
export const ELON_DURATION = 720;
export const ELON_FPS = 30;

const Kicker: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = E.green,
}) => (
  <div
    style={{
      fontFamily: bebas,
      fontSize: 58,
      letterSpacing: 8,
      color,
      textTransform: "uppercase",
    }}
  >
    {children}
  </div>
);

// --- HOOK -----------------------------------------------------------------
const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const impact = useImpact(8, 12);
  const shake = useShake(8, 18, 14);
  const blink = frame % 30 < 18 ? 1 : 0.25; // pulsing "BREAKING"
  return (
    <AbsoluteFill style={{ ...stageGlow(1), justifyContent: "center", alignItems: "center" }}>
      <FlashFrame startFrame={8} frames={7} />
      <div
        style={{
          transform: `translate(${shake.x}px, ${shake.y}px)`,
          textAlign: "center",
          padding: "0 80px",
        }}
      >
        <div style={{ opacity: blink, marginBottom: 28 }}>
          <span
            style={{
              fontFamily: bebas,
              fontSize: 50,
              letterSpacing: 6,
              color: E.white,
              background: E.greenDeep,
              padding: "8px 26px",
              borderRadius: 6,
            }}
          >
            ● BREAKING
          </span>
        </div>
        <Chroma impact={impact}>
          <div
            style={{
              fontFamily: anton,
              fontSize: 230,
              lineHeight: 0.92,
              color: E.white,
              textTransform: "uppercase",
            }}
          >
            ELON
            <br />
            MUSK
          </div>
        </Chroma>
      </div>
      <div style={{ position: "absolute", bottom: 360 }}>
        <Words
          text="is on track to become the"
          startFrame={26}
          style={{
            maxWidth: 820,
            fontFamily: bebas,
            fontSize: 56,
            letterSpacing: 2,
            color: E.smoke,
            textTransform: "uppercase",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// --- REVEAL ---------------------------------------------------------------
const SceneReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const impact = useImpact(2, 14);
  const shake = useShake(2, 30, 18);
  const s = spring({ frame: frame - 2, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  const scale = interpolate(s, [0, 1], [0.55, 1]);
  // slow breathing zoom after the slam
  const drift = interpolate(frame, [14, 180], [1, 1.06], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ ...stageGlow(1.4), justifyContent: "center", alignItems: "center" }}>
      <FlashFrame startFrame={2} frames={8} />
      <Wipe localStart={6} thickness={20} color={E.green} />
      <div style={{ transform: `translate(${shake.x}px, ${shake.y}px) scale(${scale * drift})` }}>
        <Chroma impact={impact}>
          <div
            style={{
              fontFamily: anton,
              fontSize: 196,
              lineHeight: 0.9,
              letterSpacing: -2,
              textAlign: "center",
              color: E.green,
              textShadow: `0 0 70px ${E.green}88`,
              textTransform: "uppercase",
            }}
          >
            TRILLION
            <br />
            AIRE
          </div>
        </Chroma>
      </div>
      <div style={{ position: "absolute", bottom: 340, opacity: s }}>
        <Kicker color={E.gold}>The first human ever</Kicker>
      </div>
    </AbsoluteFill>
  );
};

// --- NUMBER ---------------------------------------------------------------
const SceneNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = useShake(2, 16, 12);
  return (
    <AbsoluteFill
      style={{
        ...stageGlow(1),
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 40,
      }}
    >
      <FlashFrame startFrame={2} frames={6} />
      <div style={{ transform: `translate(${shake.x}px, ${shake.y}px)`, textAlign: "center" }}>
        <Kicker color={E.smoke}>That is</Kicker>
        <div style={{ height: 28 }} />
        <BigFigure text="$1,000,000,000,000" startFrame={6} fontSize={78} color={E.green} />
      </div>
      <div style={{ marginTop: 20 }}>
        <Words
          text="ONE followed by TWELVE zeros"
          startFrame={42}
          stagger={4}
          style={{
            fontFamily: bebas,
            fontSize: 62,
            letterSpacing: 3,
            color: E.gold,
            textTransform: "uppercase",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// --- SCALE (rapid punch-fact cuts) ----------------------------------------
const PunchFact: React.FC<{ small: string; big: string }> = ({ small, big }) => {
  const shake = useShake(1, 14, 10);
  return (
    <AbsoluteFill style={{ ...stageGlow(0.8), justifyContent: "center", alignItems: "center" }}>
      <FlashFrame startFrame={1} frames={5} />
      <Wipe localStart={2} thickness={12} color={E.gold} />
      <div style={{ transform: `translate(${shake.x}px, ${shake.y}px)`, textAlign: "center", padding: "0 70px" }}>
        <div
          style={{
            fontFamily: bebas,
            fontSize: 54,
            letterSpacing: 4,
            color: E.smoke,
            textTransform: "uppercase",
            marginBottom: 18,
          }}
        >
          {small}
        </div>
        <Words
          text={big}
          startFrame={4}
          stagger={3}
          style={{
            maxWidth: 900,
            fontFamily: anton,
            fontSize: 120,
            lineHeight: 0.95,
            color: E.white,
            textTransform: "uppercase",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// --- HOW ------------------------------------------------------------------
const SceneHow: React.FC = () => {
  const items = ["TESLA", "SPACEX", "xAI"];
  return (
    <AbsoluteFill
      style={{
        ...stageGlow(1),
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 26,
      }}
    >
      <Kicker color={E.green}>Built on</Kicker>
      <div style={{ height: 18 }} />
      {items.map((it, i) => (
        <div key={it}>
          <Words
            text={it}
            startFrame={6 + i * 10}
            style={{
              fontFamily: anton,
              fontSize: 132,
              lineHeight: 0.9,
              color: i === 1 ? E.green : E.white,
              textTransform: "uppercase",
            }}
          />
        </div>
      ))}
    </AbsoluteFill>
  );
};

// --- CLOSE ----------------------------------------------------------------
const SceneClose: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ ...stageGlow(1.2), justifyContent: "center", alignItems: "center" }}>
      <FlashFrame startFrame={2} frames={7} />
      <div style={{ textAlign: "center", transform: `scale(${interpolate(s, [0, 1], [0.85, 1])})`, opacity: s }}>
        <div
          style={{
            fontFamily: anton,
            fontSize: 150,
            lineHeight: 0.92,
            color: E.green,
            textTransform: "uppercase",
            textShadow: `0 0 60px ${E.green}66`,
          }}
        >
          THE FIRST
          <br />
          TRILLIONAIRE
        </div>
        <div style={{ height: 26 }} />
        <Kicker color={E.gold}>In our lifetime.</Kicker>
      </div>
      <div style={{ position: "absolute", bottom: 220, opacity: interpolate(frame, [30, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        <span
          style={{
            fontFamily: mono,
            fontSize: 40,
            letterSpacing: 2,
            color: E.white,
            border: `2px solid ${E.green}`,
            padding: "12px 28px",
            borderRadius: 999,
          }}
        >
          ▶ FOLLOW FOR MORE
        </span>
      </div>
    </AbsoluteFill>
  );
};

// --- MAIN -----------------------------------------------------------------
export const ElonTrillionaire: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: E.black }}>
      <Sequence durationInFrames={90}>
        <SceneHook />
      </Sequence>
      <Sequence from={90} durationInFrames={180}>
        <SceneReveal />
      </Sequence>
      <Sequence from={270} durationInFrames={210}>
        <SceneNumber />
      </Sequence>
      <Sequence from={480} durationInFrames={60}>
        <PunchFact small="That's" big="1,000 BILLION" />
      </Sequence>
      <Sequence from={540} durationInFrames={60}>
        <PunchFact small="Bigger than the GDP of" big="MOST COUNTRIES" />
      </Sequence>
      <Sequence from={600} durationInFrames={60}>
        <SceneHow />
      </Sequence>
      <Sequence from={660} durationInFrames={60}>
        <SceneClose />
      </Sequence>

      {/* Global overlays: vignette + film grain */}
      <AbsoluteFill style={{ boxShadow: "inset 0 0 320px 90px #000", pointerEvents: "none" }} />
      <Grain opacity={0.06} />
    </AbsoluteFill>
  );
};
