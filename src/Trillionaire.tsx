/**
 * Trillionaire.tsx — Remotion video with a talking avatar
 * --------------------------------------------------------
 * A presenter avatar narrates the "world's first trillionaire" explainer.
 * The avatar's mouth lip-flaps to the amplitude of the narration audio,
 * captions + on-screen chips are timed to the script beats, and a counter
 * rolls up to one trillion in the hook.
 *
 * Registered in src/Root.tsx as <Composition id="Trillionaire" .../>.
 *
 * NARRATION
 * - Drop a voiceover at /public/narration.mp3 and set HAS_NARRATION = true.
 * - While there is no audio, HAS_NARRATION = false previews with a sine-wave
 *   "talking" fallback so the avatar still animates.
 *
 * SWAP IN A REAL TALKING-HEAD (Higgsfield / HeyGen / D-ID):
 *   Replace <ProceduralAvatar/> inside <AvatarStage/> with:
 *     <OffthreadVideo src={staticFile('avatar.mp4')} />
 *   (import OffthreadVideo from 'remotion'). Keep the same <Audio/> or use the
 *   avatar video's own audio.
 */

import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';

/* ----------------------------- CONFIG ----------------------------- */
export const TRILLIONAIRE_FPS = 30;
const HAS_NARRATION = true;
const NARRATION = 'narration.wav';
// Use the generated photoreal face + b-roll clips (public/clips/*.mp4).
// Set false to fall back to the procedural sine/audio avatar.
const USE_CLIPS = true;

// Measured length of public/narration.wav (Arjun TTS of the full script).
const SPEECH_SECONDS = 105.4;

export const TRILLIONAIRE_DURATION = Math.ceil((SPEECH_SECONDS + 0.8) * TRILLIONAIRE_FPS);

const RED = '#DC0000';
const BLACK = '#0A0A0A';
const WHITE = '#FFFFFF';
const SILVER = '#C8CCD0';

const f = (s: number) => Math.round(s * TRILLIONAIRE_FPS); // seconds -> frames

/* --------------------------- SCRIPT DATA --------------------------- */
type Cue = {from: number; to: number; text: string};

// Spoken script, in order. Caption timing is derived automatically by
// distributing the audio duration across lines weighted by word count, so
// captions stay roughly in sync with the VO without hand-timing each one.
// (For exact per-word sync, swap to @remotion/install-whisper-cpp.)
const LINES: string[] = [
  "For the first time in history, one human being is worth a trillion dollars.",
  "Here's what happened.",
  'Elon Musk just became the world’s first trillionaire.',
  'It happened the moment SpaceX went public on the stock market.',
  'The IPO raised a record $75 billion — valuing SpaceX at around $1.8 trillion.',
  'That pushed his net worth to about $1.1 trillion.',
  'More than the next five richest billionaires on earth — combined.',
  'Bigger than the entire GDP of countries like Ireland or Sweden.',
  "But here's the part nobody puts in the headline.",
  'SpaceX actually lost nearly $5 billion last year.',
  "And a trillionaire can't just spend it — sell big, and the stock could crash.",
  'He reportedly still lives in a tiny home in Texas.',
  'So why is it valued this high?',
  "One word — Starlink. It drives nearly 80% of SpaceX's revenue.",
  'Demand was insane — over $250 billion in orders.',
  'The IPO even minted thousands of new millionaires.',
  'And this might just be the start.',
  'AI giants like OpenAI and Anthropic could go public next.',
  'Reigniting the debate over extreme wealth and inequality.',
  'A historic win? Or proof the markets have lost the plot?',
  'Comment 🚀 with your take.',
  'Follow — the next trillionaire might already be loading.',
];

const wordCount = (t: string) => t.trim().split(/\s+/).length;
const TOTAL_WORDS = LINES.reduce((a, l) => a + wordCount(l), 0);

// Phrase-level captions with timings proportional to word count.
const CAPTIONS: Cue[] = (() => {
  let acc = 0;
  return LINES.map((text) => {
    const from = (acc / TOTAL_WORDS) * SPEECH_SECONDS;
    acc += wordCount(text);
    const to = (acc / TOTAL_WORDS) * SPEECH_SECONDS;
    return {from, to, text};
  });
})();

// On-screen chips, anchored to ranges of script lines (beats).
const CHIPS: Cue[] = [
  {fromLine: 0, toLine: 1, text: '$1,000,000,000,000 💰'},
  {fromLine: 3, toLine: 4, text: 'SpaceX IPO · Nasdaq: SPCX'},
  {fromLine: 5, toLine: 7, text: '> Top 5 billionaires COMBINED'},
  {fromLine: 8, toLine: 11, text: 'Paper wealth ≠ cash 🧾'},
  {fromLine: 13, toLine: 15, text: 'Starlink = 80% of revenue 🛰️'},
  {fromLine: 16, toLine: 18, text: 'The trillionaire era? 🌍'},
  {fromLine: 19, toLine: 21, text: 'FOLLOW 🚀'},
].map(({fromLine, toLine, text}) => ({
  from: CAPTIONS[fromLine].from,
  to: CAPTIONS[toLine].to,
  text,
}));

/* ---------------------- CLIP SEGMENTS (face + b-roll) ---------------------- */
// Each segment is a generated clip placed at the start frame of a script line.
// Face clips (fN) were lip-synced to that exact slice of the master narration,
// so they stay in sync with the single <Audio> track. B-roll clips (bN) are
// silent. All clips are muted; audio comes only from the master narration.
const SEG_DEFS: {startLine: number; src: string}[] = [
  {startLine: 0, src: 'clips/f1.mp4'}, // Hook (face)
  {startLine: 2, src: 'clips/b1.mp4'}, // Musk / SpaceX public (b-roll)
  {startLine: 4, src: 'clips/b2.mp4'}, // $75B IPO / $1.8T (b-roll)
  {startLine: 5, src: 'clips/f2.mp4'}, // $1.1T / top-5 combined (face)
  {startLine: 7, src: 'clips/b3.mp4'}, // GDP of countries (b-roll)
  {startLine: 8, src: 'clips/f3.mp4'}, // the catch / lost $5B (face)
  {startLine: 10, src: 'clips/b4.mp4'}, // can't spend it / tiny home (b-roll)
  {startLine: 12, src: 'clips/b5.mp4'}, // Starlink (b-roll)
  {startLine: 14, src: 'clips/b6.mp4'}, // $250B orders / millionaires (b-roll)
  {startLine: 16, src: 'clips/f4.mp4'}, // might be the start / AI giants (face)
  {startLine: 19, src: 'clips/f5.mp4'}, // close + CTA (face)
];

const SEGMENTS = SEG_DEFS.map((d, i) => {
  const from = f(CAPTIONS[d.startLine].from);
  const next =
    i + 1 < SEG_DEFS.length
      ? f(CAPTIONS[SEG_DEFS[i + 1].startLine].from)
      : TRILLIONAIRE_DURATION;
  return {from, durationInFrames: next - from, src: d.src};
});

const ClipStage: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: BLACK}}>
    {SEGMENTS.map((seg) => (
      <Sequence key={seg.src} from={seg.from} durationInFrames={seg.durationInFrames}>
        <OffthreadVideo
          src={staticFile(seg.src)}
          muted
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </Sequence>
    ))}
  </AbsoluteFill>
);

/* ----------------------- TALKING AVATAR ---------------------------- */

// Mouth openness from narration amplitude (only mounted when audio exists).
const AudioDrivenAvatar: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const audioData = useAudioData(staticFile(NARRATION));

  let openness = (Math.sin(frame / 3) * 0.5 + 0.5) * 0.55;
  if (audioData) {
    const samples = visualizeAudio({fps, frame, audioData, numberOfSamples: 16});
    const amp = samples.slice(0, 6).reduce((a, b) => a + b, 0) / 6;
    openness = Math.min(1, amp * 14);
  }
  return <ProceduralAvatar openness={openness} />;
};

// Sine-wave lip-flap fallback for previewing without narration.mp3.
const SineAvatar: React.FC = () => {
  const frame = useCurrentFrame();
  const openness = (Math.sin(frame / 3) * 0.5 + 0.5) * 0.55;
  return <ProceduralAvatar openness={openness} />;
};

const ProceduralAvatar: React.FC<{openness: number}> = ({openness}) => {
  const frame = useCurrentFrame();

  // Blink ~ every 2.5s
  const blink = frame % 75;
  const eyeScaleY = blink > 70 ? interpolate(blink, [70, 72, 75], [1, 0.08, 1]) : 1;

  const bob = Math.sin(frame / 8) * 4;
  const mouthH = interpolate(openness, [0, 1], [8, 46]);
  const mouthW = interpolate(openness, [0, 1], [70, 58]);

  return (
    <div style={{transform: `translateY(${bob}px)`, textAlign: 'center'}}>
      {/* shoulders / body */}
      <div
        style={{
          width: 320,
          height: 200,
          background: RED,
          borderRadius: '60% 60% 0 0',
          position: 'absolute',
          bottom: -40,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      />
      {/* head */}
      <div
        style={{
          width: 240,
          height: 260,
          background: '#F2C9A0',
          borderRadius: '46% 46% 44% 44%',
          position: 'relative',
          margin: '0 auto',
          boxShadow: '0 12px 40px rgba(0,0,0,0.45)',
        }}
      >
        {/* hair */}
        <div
          style={{
            position: 'absolute',
            top: -12,
            left: -8,
            width: 256,
            height: 120,
            background: '#2B2320',
            borderRadius: '50% 50% 30% 30%',
          }}
        />
        {/* eyes */}
        {[70, 150].map((x) => (
          <div
            key={x}
            style={{
              position: 'absolute',
              top: 120,
              left: x,
              width: 26,
              height: 30,
              background: '#1A1A1A',
              borderRadius: '50%',
              transform: `scaleY(${eyeScaleY})`,
            }}
          />
        ))}
        {/* mouth */}
        <div
          style={{
            position: 'absolute',
            bottom: 48,
            left: '50%',
            transform: 'translateX(-50%)',
            width: mouthW,
            height: mouthH,
            background: '#7A2B2B',
            borderRadius: '0 0 60px 60px',
          }}
        />
      </div>
    </div>
  );
};

const AvatarStage: React.FC = () => (
  <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 560}}>
    {/* ↓ To use a real talking-head, replace the avatar below with:
        <OffthreadVideo src={staticFile('avatar.mp4')} style={{width:520, borderRadius:32}} /> */}
    {HAS_NARRATION ? <AudioDrivenAvatar /> : <SineAvatar />}
  </AbsoluteFill>
);

/* ------------------------- TRILLION COUNTER ------------------------ */
const Counter: React.FC = () => {
  const frame = useCurrentFrame();
  const hookEnd = f(CAPTIONS[0].to); // counter lives during the hook line
  if (frame >= hookEnd) return null;
  const p = interpolate(frame, [0, hookEnd - 4], [0, 1_000_000_000_000], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div
        style={{
          fontFamily: 'Arial Black, sans-serif',
          fontSize: 78,
          fontWeight: 900,
          color: RED,
          textShadow: '0 0 40px rgba(220,0,0,0.6)',
          letterSpacing: -2,
        }}
      >
        ${Math.round(p).toLocaleString('en-US')}
      </div>
    </AbsoluteFill>
  );
};

/* ----------------------------- CAPTIONS ---------------------------- */
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const cue = CAPTIONS.find((c) => frame >= f(c.from) && frame < f(c.to));
  if (!cue) return null;
  const local = frame - f(cue.from);
  const enter = spring({frame: local, fps, config: {damping: 200}});
  const y = interpolate(enter, [0, 1], [30, 0]);

  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 360}}>
      <div
        style={{
          maxWidth: 920,
          textAlign: 'center',
          padding: '24px 36px',
          background: 'rgba(0,0,0,0.55)',
          borderRadius: 24,
          opacity: enter,
          transform: `translateY(${y}px)`,
          backdropFilter: 'blur(4px)',
        }}
      >
        <span
          style={{
            fontFamily: 'Arial, sans-serif',
            fontWeight: 800,
            fontSize: 52,
            lineHeight: 1.15,
            color: WHITE,
          }}
        >
          {cue.text}
        </span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------ CHIPS ------------------------------ */
const Chips: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const chip = CHIPS.find((c) => frame >= f(c.from) && frame < f(c.to));
  if (!chip) return null;
  const local = frame - f(chip.from);
  const pop = spring({frame: local, fps, config: {damping: 12, stiffness: 180}});

  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 220}}>
      <div
        style={{
          transform: `scale(${pop})`,
          background: RED,
          color: WHITE,
          fontFamily: 'Arial Black, sans-serif',
          fontWeight: 900,
          fontSize: 46,
          padding: '18px 34px',
          borderRadius: 16,
          boxShadow: '0 10px 30px rgba(220,0,0,0.45)',
          letterSpacing: 0.5,
        }}
      >
        {chip.text}
      </div>
    </AbsoluteFill>
  );
};

/* --------------------------- BACKGROUND ---------------------------- */
const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = interpolate(Math.sin(frame / 30), [-1, 1], [0.25, 0.5]);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(120% 80% at 50% 18%, rgba(220,0,0,${glow}) 0%, ${BLACK} 60%)`,
      }}
    />
  );
};

/* --------------------------- BRAND TAG ----------------------------- */
const BrandTag: React.FC = () => (
  <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 64}}>
    <span
      style={{
        fontFamily: 'Arial, sans-serif',
        fontWeight: 700,
        fontSize: 30,
        color: SILVER,
        opacity: 0.8,
        letterSpacing: 1,
      }}
    >
      We'll Xplain it Shortly
    </span>
  </AbsoluteFill>
);

/* ------------------------- MAIN COMPOSITION ------------------------ */
export const TrillionaireVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: BLACK}}>
      {USE_CLIPS ? <ClipStage /> : (<><Background /><AvatarStage /></>)}
      {HAS_NARRATION && <Audio src={staticFile(NARRATION)} />}
      <Counter />
      <Chips />
      <Captions />
      <BrandTag />
    </AbsoluteFill>
  );
};
