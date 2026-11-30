import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { Stage, Whip } from "../engine/Stage";
import { Captions } from "../engine/Captions";
import { SHOTS } from "./shots";
import timing from "../../episodes/diplomat/timing.json";

export const TAIL = 0.7; // seconds after the last word
export const totalFrames = (fps: number) => Math.ceil((timing.total + TAIL) * fps);
// Transitions like the reference: each shot overlaps its neighbours by H frames; a whip pan (motion blur, blend in the middle),
// a short dissolve, or a cut. Whip directions alternate unless a shot sets its own `dir`.
const H = 5;
const DIRS: [number, number][] = [[1, 0], [-1, 0], [1, 0], [0, 1], [-1, 0], [0, -1]];
type Span = { id: number; from: number; dur: number; nominal: number; pre: number; tIn: "whip" | "dissolve" | "cut"; whip: Whip };
export const shotSpans = (fps: number): Span[] =>
  timing.shots.map((s, i) => {
    const a = i === 0 ? 0 : Math.round(s.start * fps);
    const next = timing.shots[i + 1];
    const b = next ? Math.round(next.start * fps) : totalFrames(fps);
    const tIn = i === 0 ? "cut" : SHOTS[s.id].tr ?? "whip";
    const tOut = next ? SHOTS[next.id].tr ?? "whip" : "cut";
    const pre = tIn === "cut" ? 0 : H, post = tOut === "cut" ? 0 : H;
    const dIn = SHOTS[s.id].dir ?? DIRS[i % DIRS.length], dOut = next ? SHOTS[next.id].dir ?? DIRS[(i + 1) % DIRS.length] : null;
    return { id: s.id, from: a - pre, dur: b - a + pre + post, nominal: b - a, pre, tIn, whip: { inDir: tIn === "whip" ? dIn : null, outDir: tOut === "whip" ? dOut : null, lead: pre, H } };
  });
const ShotView: React.FC<{ id: number; dur: number; whip?: Whip }> = ({ id, dur, whip }) => {
  const S = SHOTS[id];
  return <Stage look={S.look} cam={S.cam} dur={dur} focus={S.focus} whip={whip}><S.Body dur={dur} /></Stage>;
};
const Faded: React.FC<{ span: Span }> = ({ span }) => {
  const f = useCurrentFrame();
  const op = span.tIn === "whip" ? interpolate(f, [span.pre - 2, span.pre + 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : span.tIn === "dissolve" ? interpolate(f, [0, 2 * span.pre], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return <AbsoluteFill style={{ opacity: op }}><ShotView id={span.id} dur={span.nominal} whip={span.whip} /></AbsoluteFill>;
};
// captions at 70 % (this channel keeps the bottom 20 % clear for the app's buttons)
export const DiplomatEpisode: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {shotSpans(fps).map((s) => <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={"shot " + s.id}><Faded span={s} /></Sequence>)}
      {captions ? <Captions words={timing.shots.flatMap((s) => s.words)} y={0.7} /> : null}
      <Audio src={staticFile("diplomat/mix.wav")} />
    </AbsoluteFill>
  );
};
export const DiplomatShot: React.FC<{ id: number }> = ({ id }) => {
  const { fps } = useVideoConfig();
  const s = shotSpans(fps).find((x) => x.id === id)!;
  return <ShotView id={id} dur={s.nominal} />;
};
