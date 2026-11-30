import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import { Stage } from "../engine/Stage";
import { Captions } from "../engine/Captions";
import { SHOTS } from "./shots";
import timing from "../../episodes/diplomat/timing.json";

export const TAIL = 0.7; // seconds after the last word
export const totalFrames = (fps: number) => Math.ceil((timing.total + TAIL) * fps);
export const shotSpans = (fps: number) =>
  timing.shots.map((s, i) => {
    const a = i === 0 ? 0 : Math.round(s.start * fps);
    const b = i + 1 < timing.shots.length ? Math.round(timing.shots[i + 1].start * fps) : totalFrames(fps);
    return { id: s.id, from: a, dur: b - a };
  });
const ShotView: React.FC<{ id: number; dur: number }> = ({ id, dur }) => {
  const S = SHOTS[id];
  return <Stage look={S.look} cam={S.cam} dur={dur} focus={S.focus}><S.Body dur={dur} /></Stage>;
};
// captions at 70 % (this channel keeps the bottom 20 % clear for the app's buttons)
export const DiplomatEpisode: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {shotSpans(fps).map((s) => <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={"shot " + s.id}><ShotView id={s.id} dur={s.dur} /></Sequence>)}
      {captions ? <Captions words={timing.shots.flatMap((s) => s.words)} y={0.7} /> : null}
      <Audio src={staticFile("diplomat/mix.wav")} />
    </AbsoluteFill>
  );
};
export const DiplomatShot: React.FC<{ id: number }> = ({ id }) => {
  const { fps } = useVideoConfig();
  const s = shotSpans(fps).find((x) => x.id === id)!;
  return <ShotView id={id} dur={s.dur} />;
};
