// Jeepney Short (Lolo Berting): shots overlap with whip / dissolve / cut transitions (the owner's reference style), the hook text for the
// first 2 s, captions (spoken words only: audio tags never shown), then the end card and a fade back into the first shot (clean loop).
import React from "react";
import { AbsoluteFill, Audio, Freeze, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { Stage, Whip } from "../engine/Stage";
import { Captions } from "../engine/Captions";
import { SHOTS } from "./shots";
import timing from "../../episodes/jeepney/timing.json";

export const TAIL = 0.6, CARD = 2.6, LOOP = 0.9;
const endOf = (fps: number) => Math.ceil((timing.total + TAIL) * fps);
export const totalFrames = (fps: number) => endOf(fps) + Math.round((CARD + LOOP) * fps);
const H = 5;
const DIRS: [number, number][] = [[1, 0], [-1, 0], [1, 0], [0, 1], [-1, 0], [0, -1]];
type Span = { id: number; from: number; dur: number; nominal: number; pre: number; tIn: "whip" | "dissolve" | "cut"; whip: Whip };
export const shotSpans = (fps: number): Span[] =>
  timing.shots.map((s, i) => {
    const a = i === 0 ? 0 : Math.round(s.start * fps);
    const next = timing.shots[i + 1];
    const b = next ? Math.round(next.start * fps) : endOf(fps);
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
const stroke = (u: number) => ({ WebkitTextStroke: `${u}px #0c0a10`, paintOrder: "stroke fill" as const, textShadow: `0 ${u * 0.7}px ${u * 1.2}px rgba(0,0,0,0.6)` });
// "GALING 'YAN SA GIYERA!" for 2 s when the story starts (shot 8, "Hoy, guys!", right after the apo's intro): pops in, inside the safe zone (left 8 %, right 15 %, upper third)
const Hook: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const k = interpolate(t, [0, 0.12, 0.22], [0.6, 1.1, 1], { extrapolateRight: "clamp" }), op = interpolate(t, [0, 0.06, 1.8, 2.0], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "24%", left: "8%", right: "15%", textAlign: "center", opacity: op, transform: `scale(${k})`, fontFamily: "Montserrat", fontWeight: 900, lineHeight: 1.02 }}>
        <div style={{ fontSize: 96, color: "#ffffff", ...stroke(14) }}>GALING 'YAN</div>
        <div style={{ fontSize: 98, color: "#ffc93c", ...stroke(15) }}>SA GIYERA!</div>
      </div>
    </AbsoluteFill>
  );
};
// end card: black, small centred line, then the first shot fades back in (frozen on its first frame, so the replay is seamless)
const EndCard: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const op = interpolate(t, [0.25, 0.6, CARD - 0.45, CARD - 0.1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: op, width: "70%", marginRight: "7%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 700, fontSize: 44, lineHeight: 1.35, color: "#e9e4d8" }}>Batay sa kasaysayan ng jeepney at ng Sarao Motors.</div>
    </AbsoluteFill>
  );
};
const LoopIn: React.FC<{ nominal: number }> = ({ nominal }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig();
  const black = interpolate(f, [0, LOOP * fps - 1], [1, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Freeze frame={0}><ShotView id={timing.shots[0].id} dur={nominal} /></Freeze>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: black }} />
    </AbsoluteFill>
  );
};
export const JeepneyEpisode: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  const { fps } = useVideoConfig();
  const spans = shotSpans(fps), end = endOf(fps);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {spans.map((s) => <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={"shot " + s.id}><Faded span={s} /></Sequence>)}
      {captions ? <Captions words={timing.shots.flatMap((s) => s.words)} y={0.7} /> : null}
      <Sequence from={Math.round((timing.shots.find((x) => x.id === 8)?.start ?? 0) * fps)} durationInFrames={Math.round(2 * fps)} name="hook"><Hook /></Sequence>
      <Sequence from={end} durationInFrames={Math.round(CARD * fps)} name="end card"><EndCard /></Sequence>
      <Sequence from={end + Math.round(CARD * fps)} durationInFrames={Math.round(LOOP * fps)} name="loop"><LoopIn nominal={spans[0].nominal} /></Sequence>
      <Audio src={staticFile("jeepney/mix.wav")} />
    </AbsoluteFill>
  );
};
export const JeepneyShot: React.FC<{ id: number }> = ({ id }) => {
  const { fps } = useVideoConfig();
  const s = shotSpans(fps).find((x) => x.id === id)!;
  return <ShotView id={id} dur={s.nominal} />;
};
