import "./index.css";
import { Composition, Folder } from "remotion";
import { TitleIntro } from "./TitleIntro";
import { SocialPromo } from "./SocialPromo";
import { DataExplainer } from "./DataExplainer";
import { SocialMediaBan } from "./SocialMediaBan";
import { HamiltonReel, HAMILTON_DURATION } from "./hamilton/HamiltonReel";
import { TrillionaireVideo, TRILLIONAIRE_DURATION, TRILLIONAIRE_FPS } from "./Trillionaire";
import { ElonTrillionaire, ELON_DURATION, ELON_FPS } from "./elon/ElonTrillionaire";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* Kinetic-typography reel — Elon on track to become first trillionaire (vertical) */}
      <Composition
        id="ElonTrillionaire"
        component={ElonTrillionaire}
        durationInFrames={ELON_DURATION}
        fps={ELON_FPS}
        width={1080}
        height={1920}
      />

      {/* Talking-avatar explainer — "world's first trillionaire" (vertical) */}
      <Composition
        id="Trillionaire"
        component={TrillionaireVideo}
        durationInFrames={TRILLIONAIRE_DURATION}
        fps={TRILLIONAIRE_FPS}
        width={1080}
        height={1920}
      />

      {/* Instagram Reel — Hamilton Wins Barcelona */}
      <Composition
        id="HamiltonReel"
        component={HamiltonReel}
        durationInFrames={HAMILTON_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />

      {/* News motion-graphics explainer */}
      <Composition
        id="SocialMediaBan"
        component={SocialMediaBan}
        durationInFrames={930}
        fps={30}
        width={1920}
        height={1080}
      />

      <Folder name="Examples">
      {/* 1. Landscape title card — 5s */}
      <Composition
        id="TitleIntro"
        component={TitleIntro}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "Remotion",
          subtitle: "Videos, built with React",
        }}
      />

      {/* 2. Vertical social promo — 8s */}
      <Composition
        id="SocialPromo"
        component={SocialPromo}
        durationInFrames={240}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{
          headline: "Ship videos in code.",
          features: ["Fully programmatic", "Reusable components", "Render at scale"],
          cta: "Get started →",
        }}
      />

      {/* 3. Landscape data explainer — 5s */}
      <Composition
        id="DataExplainer"
        component={DataExplainer}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          title: "2025 in numbers",
          bigNumber: 48000,
          bigNumberLabel: "videos rendered",
          bars: [
            { label: "Q1", value: 6200 },
            { label: "Q2", value: 9800 },
            { label: "Q3", value: 14500 },
            { label: "Q4", value: 17500 },
          ],
        }}
      />
      </Folder>
    </>
  );
};
