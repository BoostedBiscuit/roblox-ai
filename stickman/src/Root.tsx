import React from "react";
import { Composition } from "remotion";
import { Episode, ShotStill, totalFrames } from "./ep1/Episode";
import { LongEpisode, longFrames } from "./ep1/Long";
import { MascotSheet } from "./mascot/Sheet";
import { ProfilePic } from "./mascot/ProfilePic";
import { DiplomatEpisode, DiplomatShot, totalFrames as diplomatFrames } from "./diplomat/Episode";
import { DiplomatCover } from "./diplomat/Cover";
import { DiplomatCast } from "./diplomat/CastSheet";
import { BaleteCast } from "./balete/CastSheet";
import { BaleteEpisode, BaleteShot, totalFrames as baleteFrames } from "./balete/Episode";
import { BaleteCover } from "./balete/Cover";
import { BiringanEpisode, BiringanShot, totalFrames as biringanFrames } from "./biringan/Episode";
import { BiringanCover } from "./biringan/Cover";
import { JeepneyEpisode, JeepneyShot, totalFrames as jeepneyFrames } from "./jeepney/Episode";
import { JeepneyCover, JeepneyCover2 } from "./jeepney/Cover";
import { StyleDemo } from "./channel/StyleDemo";

export const Root: React.FC = () => (
  <>
    <Composition id="Short" component={Episode} width={1080} height={1920} fps={30} durationInFrames={totalFrames(30)} defaultProps={{ captions: true, music: true }} />
    <Composition id="Long" component={LongEpisode} width={1920} height={1080} fps={30} durationInFrames={longFrames(30)} />
    <Composition id="Short16x9" component={Episode} width={1920} height={1080} fps={30} durationInFrames={totalFrames(30)} defaultProps={{ captions: false, music: true }} />
    <Composition id="Diplomat" component={DiplomatEpisode} width={1080} height={1920} fps={30} durationInFrames={diplomatFrames(30)} defaultProps={{ captions: true }} />
    <Composition id="DiplomatShot" component={DiplomatShot} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={{ id: 1 }} />
    <Composition id="DiplomatCover" component={DiplomatCover} width={1080} height={1920} fps={30} durationInFrames={300} />
    <Composition id="ProfilePic" component={ProfilePic} width={1080} height={1080} fps={30} durationInFrames={1} />
    <Composition id="DiplomatCast" component={DiplomatCast} width={1920} height={1080} fps={30} durationInFrames={1} />
    <Composition id="Balete" component={BaleteEpisode} width={1080} height={1920} fps={30} durationInFrames={baleteFrames(30)} defaultProps={{ captions: true }} />
    <Composition id="BaleteShot" component={BaleteShot} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={{ id: 1 }} />
    <Composition id="BaleteCover" component={BaleteCover} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Biringan" component={BiringanEpisode} width={1080} height={1920} fps={30} durationInFrames={biringanFrames(30)} defaultProps={{ captions: true }} />
    <Composition id="BiringanShot" component={BiringanShot} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={{ id: 1 }} />
    <Composition id="BiringanCover" component={BiringanCover} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="Jeepney" component={JeepneyEpisode} width={1080} height={1920} fps={30} durationInFrames={jeepneyFrames(30)} defaultProps={{ captions: true }} />
    <Composition id="JeepneyCover" component={JeepneyCover} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="JeepneyCover2" component={JeepneyCover2} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="StyleDemo" component={StyleDemo} width={1920} height={640} fps={30} durationInFrames={60} />
    <Composition id="JeepneyShot" component={JeepneyShot} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={{ id: 1 }} />
    <Composition id="BaleteCast" component={BaleteCast} width={1920} height={1080} fps={30} durationInFrames={1} />
    <Composition id="MascotSheet" component={MascotSheet} width={1080} height={1920} fps={30} durationInFrames={30} />
    <Composition id="Shot" component={ShotStill} width={1080} height={1920} fps={30} durationInFrames={300} defaultProps={{ id: 1 }} />
  </>
);
