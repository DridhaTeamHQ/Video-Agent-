import { AbsoluteFill, Sequence } from "remotion";
import { Grain } from "./fx";
import {
  SceneHook,
  SceneComeback,
  SceneStreak,
  SceneStrategy,
} from "./scenes-a";
import { SceneRecord, SceneTitleFight, SceneClose } from "./scenes-b";

// Beat timing @ 30fps (frames):
//   HOOK 0-90 · COMEBACK 90-480 · STREAK 480-900 · STRATEGY 900-1320
//   RECORD 1320-1740 · TITLE FIGHT 1740-2040 · CLOSE 2040-2250
export const HAMILTON_DURATION = 2250;

export const HamiltonReel: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence durationInFrames={90}>
        <SceneHook />
      </Sequence>
      <Sequence from={95} durationInFrames={390}>
        <SceneComeback />
      </Sequence>
      <Sequence from={480} durationInFrames={420}>
        <SceneStreak />
      </Sequence>
      <Sequence from={900} durationInFrames={420}>
        <SceneStrategy />
      </Sequence>
      <Sequence from={1320} durationInFrames={420}>
        <SceneRecord />
      </Sequence>
      <Sequence from={1740} durationInFrames={300}>
        <SceneTitleFight />
      </Sequence>
      <Sequence from={2040} durationInFrames={210}>
        <SceneClose />
      </Sequence>
      {/* Global overlays: vignette + film grain */}
      <AbsoluteFill
        style={{
          boxShadow: "inset 0 0 300px 80px #000",
          pointerEvents: "none",
        }}
      />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};
