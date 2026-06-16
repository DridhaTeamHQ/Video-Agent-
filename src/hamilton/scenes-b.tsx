import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { C, anton, bebas, mono } from "./style";
import { FlashFrame, FlashIn } from "./fx";

const useTail = (duration: number, tail = 8) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [duration - tail, duration], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

// A tiny stylised Union Jack (drawn, no emoji dependency).
const UKFlag: React.FC<{ w?: number }> = ({ w = 60 }) => {
  const h = w * 0.6;
  return (
    <div style={{ width: w, height: h, position: "relative", overflow: "hidden", borderRadius: 4, background: "#012169" }}>
      {/* white diagonals */}
      <div style={{ position: "absolute", top: "50%", left: "-20%", width: "140%", height: h * 0.34, background: "#fff", transform: "translateY(-50%) rotate(31deg)" }} />
      <div style={{ position: "absolute", top: "50%", left: "-20%", width: "140%", height: h * 0.34, background: "#fff", transform: "translateY(-50%) rotate(-31deg)" }} />
      {/* red diagonals */}
      <div style={{ position: "absolute", top: "50%", left: "-20%", width: "140%", height: h * 0.14, background: C.red, transform: "translateY(-50%) rotate(31deg)" }} />
      <div style={{ position: "absolute", top: "50%", left: "-20%", width: "140%", height: h * 0.14, background: C.red, transform: "translateY(-50%) rotate(-31deg)" }} />
      {/* white cross */}
      <div style={{ position: "absolute", top: "50%", left: 0, width: "100%", height: h * 0.34, background: "#fff", transform: "translateY(-50%)" }} />
      <div style={{ position: "absolute", left: "50%", top: 0, height: "100%", width: w * 0.2, background: "#fff", transform: "translateX(-50%)" }} />
      {/* red cross */}
      <div style={{ position: "absolute", top: "50%", left: 0, width: "100%", height: h * 0.18, background: C.red, transform: "translateY(-50%)" }} />
      <div style={{ position: "absolute", left: "50%", top: 0, height: "100%", width: w * 0.1, background: C.red, transform: "translateX(-50%)" }} />
    </div>
  );
};

// ===========================================================================
// 0:44–0:58  BEAT 4 — the record
// ===========================================================================
export const SceneRecord: React.FC = () => {
  const frame = useCurrentFrame();
  const out = useTail(420, 10);

  // Phase A: racing bars (0–165). Phase B: podium (170–420).
  const showBars = frame < 175;

  const schuGrow = interpolate(frame, [15, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const hamGrow = interpolate(frame, [40, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  // Gold glow spikes only at the overtake/lock moment (~frame 118), not before.
  const lockFlash = interpolate(frame, [108, 118, 134], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const Bar: React.FC<{ grow: number; value: number; label: string; color: string; gold?: boolean }> = ({ grow, value, label, color, gold }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: 760 }}>
      <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 96, color: gold ? C.gold : color }}>
        {Math.round(value * grow)}
      </span>
      <div
        style={{
          width: 200,
          height: grow * (value / 7) * 560,
          background: gold ? `linear-gradient(180deg, ${C.gold}, #c8950f)` : `linear-gradient(180deg, ${color}, #000)`,
          borderRadius: "14px 14px 0 0",
          boxShadow: gold ? `0 0 ${lockFlash * 80 + 20}px ${C.gold}` : "none",
        }}
      />
      <div style={{ fontFamily: bebas, fontSize: 46, letterSpacing: 3, color: C.white, marginTop: 16 }}>{label}</div>
    </div>
  );

  return (
    <AbsoluteFill style={{ background: C.black, opacity: out, justifyContent: "center", alignItems: "center" }}>
      {showBars ? (
        <>
          <FlashFrame startFrame={118} frames={10} />
          <FlashIn startFrame={0} from="up">
            <div style={{ fontFamily: anton, fontSize: 80, color: C.white, marginBottom: 40, textAlign: "center" }}>
              MOST WINS AT
              <br />
              <span style={{ color: C.red }}>BARCELONA</span>
            </div>
          </FlashIn>
          <div style={{ display: "flex", gap: 120, alignItems: "flex-end" }}>
            <Bar grow={schuGrow} value={6} label="SCHUMACHER" color={C.silver} />
            <Bar grow={hamGrow} value={7} label="HAMILTON" color={C.red} gold />
          </div>
        </>
      ) : (
        <Podium />
      )}
    </AbsoluteFill>
  );
};

const Podium: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - 175;

  const step = (i: number) => {
    const s = spring({ frame: local - i * 8, fps, config: { damping: 16, stiffness: 110 } });
    return s;
  };

  const Block: React.FC<{ pos: string; name: string; h: number; i: number; color: string }> = ({ pos, name, h, i, color }) => {
    const s = step(i);
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: s }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, transform: `translateY(${interpolate(s, [0, 1], [40, 0])}px)` }}>
          <UKFlag w={56} />
          <span style={{ fontFamily: anton, fontSize: 64, color: C.white }}>{name}</span>
        </div>
        <div
          style={{
            width: 220,
            height: s * h,
            background: `linear-gradient(180deg, ${color}, #0c0c0c)`,
            borderRadius: "10px 10px 0 0",
            border: `2px solid ${color}`,
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            paddingTop: 20,
          }}
        >
          <span style={{ fontFamily: anton, fontSize: 110, color: C.white }}>{pos}</span>
        </div>
      </div>
    );
  };

  const caption = interpolate(frame, [260, 290], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily: anton, fontSize: 76, color: C.white, marginBottom: 50 }}>THE PODIUM</div>
      <div style={{ display: "flex", gap: 24, alignItems: "flex-end" }}>
        <Block pos="2" name="RUSSELL" h={300} i={1} color={C.silver} />
        <Block pos="1" name="HAMILTON" h={420} i={0} color={C.red} />
        <Block pos="3" name="NORRIS" h={220} i={2} color="#FF8000" />
      </div>
      <div
        style={{
          marginTop: 60,
          fontFamily: bebas,
          fontSize: 56,
          letterSpacing: 4,
          color: C.gold,
          opacity: caption,
          textAlign: "center",
        }}
      >
        ALL-BRITISH PODIUM
        <div style={{ fontSize: 36, color: C.silver, letterSpacing: 6 }}>FIRST SINCE 1968</div>
      </div>
    </AbsoluteFill>
  );
};

// ===========================================================================
// 0:58–1:08  BEAT 5 — title fight
// ===========================================================================
export const SceneTitleFight: React.FC = () => {
  const frame = useCurrentFrame();
  const out = useTail(300, 8);

  // Antonelli lead shrinks, Hamilton grows (bars in points).
  const prog = interpolate(frame, [20, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const antoPts = Math.round(216 - 24 * prog);
  const hamPts = Math.round(150 + 39 * prog);
  const antoW = interpolate(antoPts, [120, 230], [40, 92]);
  const hamW = interpolate(hamPts, [120, 230], [40, 92]);

  // Checkered wipe out (frames 230–300).
  const checkerX = interpolate(frame, [230, 290], [-110, 110], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.7, 0, 0.3, 1) });

  const Row: React.FC<{ name: string; pts: number; w: number; color: string; delay: number }> = ({ name, pts, w, color, delay }) => {
    const show = interpolate(frame, [delay, delay + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div style={{ width: 920, opacity: show, marginBottom: 40 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
          <span style={{ fontFamily: bebas, fontSize: 58, letterSpacing: 4, color: C.white }}>{name}</span>
          <span style={{ fontFamily: mono, fontWeight: 700, fontSize: 58, color }}>{pts}</span>
        </div>
        <div style={{ height: 50, background: "#1a1a1a", borderRadius: 10, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${w}%`, background: `linear-gradient(90deg, ${color}, #000)`, transition: "none" }} />
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ background: C.black, opacity: out, justifyContent: "center", alignItems: "center" }}>
      <FlashIn startFrame={0} from="up">
        <div style={{ fontFamily: anton, fontSize: 90, color: C.white, marginBottom: 60 }}>
          TITLE FIGHT <span style={{ color: C.red }}>= ON</span>
        </div>
      </FlashIn>
      <Row name="ANTONELLI" pts={antoPts} w={antoW} color={C.silver} delay={10} />
      <Row name="HAMILTON" pts={hamPts} w={hamW} color={C.red} delay={24} />

      {/* Checkered flag wipe */}
      {frame > 225 && (
        <AbsoluteFill style={{ transform: `translateX(${checkerX}%)` }}>
          <Checker />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// Checkered-flag texture panel.
const Checker: React.FC = () => {
  const cols = 12;
  const rows = 21;
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cells.push(
        <div
          key={`${r}-${c}`}
          style={{ background: (r + c) % 2 === 0 ? "#fff" : "#0a0a0a" }}
        />,
      );
    }
  }
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, 1fr)`,
        gridTemplateRows: `repeat(${rows}, 1fr)`,
        width: "100%",
        height: "100%",
      }}
    >
      {cells}
    </div>
  );
};

// ===========================================================================
// 1:08–1:15  CLOSE / CTA
// ===========================================================================
export const SceneClose: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const title = spring({ frame: frame - 6, fps, config: { damping: 15 } });
  const ctaShow = spring({ frame: frame - 80, fps, config: { damping: 14 } });

  // Pulsing red outline on the CTA.
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.2);
  const glowSize = 12 + pulse * 26;

  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 80% at 50% 45%, ${C.red}22, ${C.black} 55%, #000)`,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          opacity: title,
          transform: `scale(${interpolate(title, [0, 1], [0.85, 1])})`,
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: anton, fontSize: 150, color: C.white, lineHeight: 0.92, letterSpacing: -2 }}>
          HAMILTON'S
          <br />
          <span style={{ color: C.red }}>FERRARI ERA?</span>
        </div>
      </div>

      <div
        style={{
          marginTop: 80,
          opacity: ctaShow,
          transform: `scale(${interpolate(ctaShow, [0, 1], [0.8, 1])})`,
          fontFamily: bebas,
          fontSize: 72,
          letterSpacing: 6,
          color: C.white,
          padding: "26px 70px",
          borderRadius: 999,
          border: `4px solid ${C.red}`,
          boxShadow: `0 0 ${glowSize}px ${C.red}, inset 0 0 ${glowSize}px ${C.red}55`,
        }}
      >
        COMMENT 🏎️ · FOLLOW
      </div>
    </AbsoluteFill>
  );
};
