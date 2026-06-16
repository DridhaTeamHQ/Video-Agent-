import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { C, anton, bebas, mono } from "./style";
import {
  Chroma,
  FlashFrame,
  FlashIn,
  FlipNumber,
  Odometer,
  RedWipe,
  useImpact,
  useShake,
} from "./fx";

// Fades a scene out in its final `tail` frames (hard cuts in, soft tail).
const useTail = (duration: number, tail = 6) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [duration - tail, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

// ===========================================================================
// 0:00–0:03  HOOK
// ===========================================================================
export const SceneHook: React.FC = () => {
  const frame = useCurrentFrame();
  const shake = useShake(4, 26, 18);
  const impact = useImpact(4, 14);
  const out = useTail(90, 8);

  // Speed-ramp out: scale up + fade at the end.
  const rampScale = interpolate(frame, [78, 90], [1, 1.5], {
    extrapolateLeft: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{ background: "#000", opacity: out, justifyContent: "center", alignItems: "center" }}
    >
      <FlashFrame startFrame={4} frames={8} />
      <div
        style={{
          transform: `translate(${shake.x}px, ${shake.y}px) scale(${rampScale})`,
          textAlign: "center",
        }}
      >
        <Chroma impact={impact}>
          <div
            style={{
              fontFamily: anton,
              fontSize: 460,
              lineHeight: 0.8,
              color: C.red,
              letterSpacing: -6,
              textShadow: `0 0 80px ${C.red}aa`,
            }}
          >
            P1
          </div>
        </Chroma>
        <FlashIn startFrame={12} from="up">
          <div
            style={{
              fontFamily: bebas,
              fontSize: 150,
              letterSpacing: 14,
              color: C.white,
              marginTop: 10,
            }}
          >
            FERRARI
          </div>
        </FlashIn>
        <FlashIn startFrame={20} from="scale">
          <div
            style={{
              fontFamily: bebas,
              fontSize: 60,
              letterSpacing: 20,
              color: C.silver,
              marginTop: 18,
            }}
          >
            BARCELONA GP
          </div>
        </FlashIn>
      </div>
    </AbsoluteFill>
  );
};

// A stacked stat card: a big flipped/rolled number with a label underneath.
const StatCard: React.FC<{
  startFrame: number;
  big: React.ReactNode;
  label: string;
}> = ({ startFrame, big, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  return (
    <div
      style={{
        opacity: s,
        transform: `translateY(${interpolate(s, [0, 1], [70, 0])}px)`,
        background: "linear-gradient(180deg, #161616, #0b0b0b)",
        border: `2px solid ${C.red}55`,
        borderLeft: `12px solid ${C.red}`,
        borderRadius: 20,
        padding: "34px 44px",
        width: 880,
        boxShadow: `0 24px 60px #000a`,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 6 }}>
        {big}
      </div>
      <div
        style={{
          fontFamily: bebas,
          fontSize: 58,
          letterSpacing: 4,
          color: C.white,
          lineHeight: 1,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// ===========================================================================
// 0:03–0:16  BEAT 1 — the comeback
// ===========================================================================
export const SceneComeback: React.FC = () => {
  const out = useTail(390, 10);
  return (
    <AbsoluteFill
      style={{
        ...{ background: `radial-gradient(120% 80% at 50% 30%, ${C.red}18, ${C.black} 60%, #000)` },
        opacity: out,
        justifyContent: "center",
        alignItems: "center",
        gap: 30,
      }}
    >
      <FlashIn startFrame={0} from="left" style={{ marginBottom: 8 }}>
        <div style={{ fontFamily: anton, fontSize: 92, color: C.white, letterSpacing: -1 }}>
          THE COMEBACK
        </div>
      </FlashIn>

      <StatCard
        startFrame={14}
        label="WIN IN FERRARI RED"
        big={
          <>
            <FlipNumber value={1} startFrame={20} fontSize={120} color={C.red} />
            <span style={{ fontFamily: mono, fontSize: 64, color: C.red, fontWeight: 700 }}>ST</span>
          </>
        }
      />

      <RedWipe localStart={70} />
      <StatCard
        startFrame={80}
        label="WIN SINCE BELGIUM 2024"
        big={
          <>
            <FlipNumber value={1} startFrame={86} fontSize={120} color={C.white} />
            <span style={{ fontFamily: mono, fontSize: 64, color: C.white, fontWeight: 700 }}>ST</span>
          </>
        }
      />

      <RedWipe localStart={140} />
      <StatCard
        startFrame={150}
        label="CAREER WINS"
        big={
          <>
            <span style={{ fontFamily: mono, fontSize: 96, color: C.gold, fontWeight: 700 }}>#</span>
            <Odometer value={105} startFrame={156} durationInFrames={40} fontSize={120} color={C.gold} />
          </>
        }
      />
    </AbsoluteFill>
  );
};

// ===========================================================================
// 0:16–0:30  BEAT 2 — streak broken
// ===========================================================================
export const SceneStreak: React.FC = () => {
  const frame = useCurrentFrame();
  const out = useTail(420, 10);

  // Silver bar fills across (frames 8–60).
  const fill = interpolate(frame, [8, 60], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Red X smashes in at 78.
  const smash = useShake(78, 30, 20);
  const xImpact = useImpact(78, 16);

  // Glitch slices for Antonelli retirement (after ~150).
  const glitch = frame > 150 && frame < 300;
  const slice = (seed: number) =>
    glitch ? Math.sin((frame + seed) * 1.7) * (interpolate(frame, [150, 300], [16, 2])) : 0;

  return (
    <AbsoluteFill
      style={{ background: C.black, opacity: out, justifyContent: "center", alignItems: "center" }}
    >
      <FlashFrame startFrame={78} frames={8} />

      {/* Silver "WON EVERY RACE" bar */}
      <div style={{ transform: `translate(${smash.x}px, ${smash.y}px)`, width: 920 }}>
        <div style={{ fontFamily: bebas, fontSize: 64, letterSpacing: 8, color: C.silver, marginBottom: 18 }}>
          ANTONELLI · WON EVERY RACE
        </div>
        <div
          style={{
            height: 70,
            borderRadius: 12,
            background: "#1c1c1c",
            overflow: "hidden",
            border: `2px solid ${C.silver}44`,
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${fill}%`,
              background: `linear-gradient(90deg, ${C.silver}, #fff)`,
            }}
          />
        </div>
      </div>

      {/* Red X smashing through */}
      {frame >= 78 && (
        <div
          style={{
            position: "absolute",
            transform: `scale(${interpolate(xImpact, [0, 1], [1, 2.4])})`,
            opacity: interpolate(frame, [78, 90], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          <XMark size={360} />
        </div>
      )}

      {/* STREAK: OVER */}
      {frame > 110 && (
        <div
          style={{
            position: "absolute",
            top: "62%",
            transform: `translateX(${slice(0)}px)`,
          }}
        >
          <Chroma impact={glitch ? 0.6 : 0}>
            <div style={{ fontFamily: anton, fontSize: 170, color: C.red, letterSpacing: -2 }}>
              STREAK: OVER
            </div>
          </Chroma>
        </div>
      )}

      {/* Antonelli retirement note */}
      {frame > 165 && (
        <div style={{ position: "absolute", bottom: 220, transform: `translateX(${slice(40)}px)` }}>
          <div style={{ fontFamily: bebas, fontSize: 70, letterSpacing: 6, color: C.silver }}>
            ANTONELLI — DNF · RETIRED
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// A bold X drawn from two bars (more reliable than an emoji).
const XMark: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, position: "relative" }}>
    {[45, -45].map((deg) => (
      <div
        key={deg}
        style={{
          position: "absolute",
          top: "50%",
          left: 0,
          width: size,
          height: size * 0.2,
          marginTop: -(size * 0.1),
          borderRadius: size * 0.1,
          background: C.red,
          transform: `rotate(${deg}deg)`,
          boxShadow: `0 0 50px ${C.red}cc`,
        }}
      />
    ))}
  </div>
);

// ===========================================================================
// 0:30–0:44  BEAT 3 — the strategy (calmer)
// ===========================================================================
const Tyre: React.FC<{ startFrame: number; label: string }> = ({ startFrame, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - startFrame, fps, config: { damping: 18 } });
  const spin = interpolate(frame, [startFrame, startFrame + 60], [0, 180], {
    extrapolateLeft: "clamp",
  });
  return (
    <div style={{ opacity: s, transform: `scale(${s})`, textAlign: "center" }}>
      <div
        style={{
          width: 150,
          height: 150,
          borderRadius: "50%",
          background: "#111",
          border: `14px solid ${C.ink}`,
          boxShadow: `inset 0 0 0 6px #2a2a2a, 0 0 40px #000`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `rotate(${spin}deg)`,
        }}
      >
        {/* hub spokes */}
        <div style={{ width: 56, height: 56, borderRadius: "50%", background: C.red }} />
        <div style={{ position: "absolute", width: 150, height: 8, background: "#333" }} />
        <div style={{ position: "absolute", width: 8, height: 150, background: "#333" }} />
      </div>
      <div style={{ fontFamily: bebas, fontSize: 40, color: C.silver, marginTop: 14, letterSpacing: 3 }}>
        {label}
      </div>
    </div>
  );
};

export const SceneStrategy: React.FC = () => {
  const frame = useCurrentFrame();
  const out = useTail(420, 12);

  // VSC badge blink (only in first half).
  const blink = frame < 230 ? 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.25)) : 0;

  // Quote card slow zoom (from ~250).
  const qShow = interpolate(frame, [250, 280], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const qZoom = interpolate(frame, [250, 420], [1, 1.12], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(100% 70% at 50% 40%, #141414, ${C.black})`, opacity: out, justifyContent: "center", alignItems: "center" }}
    >
      {frame < 250 && (
        <>
          <FlashIn startFrame={0} from="up">
            <div style={{ fontFamily: anton, fontSize: 84, color: C.white, marginBottom: 50 }}>
              THE STRATEGY
            </div>
          </FlashIn>

          <div style={{ display: "flex", gap: 70, marginBottom: 50 }}>
            <Tyre startFrame={20} label="STOP 1" />
            <Tyre startFrame={50} label="STOP 2" />
            <Tyre startFrame={80} label="STOP 3" />
          </div>

          <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
            <div
              style={{
                fontFamily: anton,
                fontSize: 56,
                color: C.gold,
                padding: "10px 30px",
                border: `4px solid ${C.gold}`,
                borderRadius: 14,
                opacity: blink,
              }}
            >
              VSC
            </div>
            <FlashIn startFrame={120} from="left">
              <div
                style={{
                  fontFamily: bebas,
                  fontSize: 56,
                  letterSpacing: 4,
                  color: C.white,
                  background: C.red,
                  padding: "12px 34px",
                  borderRadius: 14,
                }}
              >
                FREE PIT STOP →
              </div>
            </FlashIn>
          </div>
        </>
      )}

      {/* Quote card */}
      {frame >= 245 && (
        <div style={{ opacity: qShow, transform: `scale(${qZoom})`, textAlign: "center" }}>
          <div style={{ fontFamily: anton, fontSize: 120, color: C.red, lineHeight: 0.7 }}>“</div>
          <div style={{ fontFamily: anton, fontSize: 150, color: C.white, letterSpacing: -2, lineHeight: 0.95 }}>
            VINTAGE
            <br />
            HAMILTON
          </div>
          <div style={{ fontFamily: anton, fontSize: 120, color: C.red, lineHeight: 0.4 }}>”</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
