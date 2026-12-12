import React from "react";
import { Composition, Folder } from "remotion";
import {
  MagicIPhoneShowcase,
  MagicIPhoneShowcaseSchema,
} from "./components/magicui/MagicIPhoneShowcase";
import {
  MagicKineticTextSlam,
  MagicKineticTextSlamSchema,
} from "./components/magicui/MagicKineticTextSlam";
import {
  MagicMarqueeWall,
  MagicMarqueeWallSchema,
} from "./components/magicui/MagicMarqueeWall";
import {
  MagicLensMagnifier,
  MagicLensMagnifierSchema,
} from "./components/magicui/MagicLensMagnifier";
import {
  M03FileTreeSystem,
  M03FileTreeSystemSchema,
} from "./components/magicui/M03FileTreeSystem";
import {
  M07ScrollVelocityBanner,
  M07ScrollVelocityBannerSchema,
} from "./components/magicui/M07ScrollVelocityBanner";
import {
  MagicTweetCardProof,
  MagicTweetCardProofSchema,
  MagicCoolModeEmojiBurst,
  MagicCoolModeEmojiBurstSchema,
  MagicMacDockShowcase,
  MagicMacDockShowcaseSchema,
  MagicGlyphMatrixDecode,
  MagicGlyphMatrixDecodeSchema,
  MagicHeroVideoDialog,
  MagicHeroVideoDialogSchema,
  MagicIconCloudOrbit,
  MagicIconCloudOrbitSchema,
  MagicPointerClickGuide,
  MagicPointerClickGuideSchema,
  MagicPulsatingCTARing,
  MagicPulsatingCTARingSchema,
} from "./components/magicui/MagicApproved_07_14";
import { AiAnimationApprovedItems } from "./folders/AiAnimationFolder";
import { ReactBitsApprovedItems, ReactBitsFolder } from "./folders/ReactBitsFolder";
import { GsapSvgApprovedItems, GsapSvgFolder } from "./folders/GsapSvgFolder";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="00-Approved">
        <Composition id="A01-MagicIPhoneShowcase" component={MagicIPhoneShowcase} schema={MagicIPhoneShowcaseSchema} defaultProps={MagicIPhoneShowcaseSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
        <Composition id="A02-MagicKineticTextSlam" component={MagicKineticTextSlam} schema={MagicKineticTextSlamSchema} defaultProps={MagicKineticTextSlamSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <Composition id="A03-MagicMarqueeWall" component={MagicMarqueeWall} schema={MagicMarqueeWallSchema} defaultProps={MagicMarqueeWallSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
        <Composition id="A04-MagicLensMagnifier" component={MagicLensMagnifier} schema={MagicLensMagnifierSchema} defaultProps={MagicLensMagnifierSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
        <Composition id="A05-MagicFileTreeSystem" component={M03FileTreeSystem} schema={M03FileTreeSystemSchema} defaultProps={M03FileTreeSystemSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
        <Composition id="A06-MagicScrollVelocityBanner" component={M07ScrollVelocityBanner} schema={M07ScrollVelocityBannerSchema} defaultProps={M07ScrollVelocityBannerSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <Composition id="A07-MagicTweetCardProof" component={MagicTweetCardProof} schema={MagicTweetCardProofSchema} defaultProps={MagicTweetCardProofSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <Composition id="A08-MagicCoolModeEmojiBurst" component={MagicCoolModeEmojiBurst} schema={MagicCoolModeEmojiBurstSchema} defaultProps={MagicCoolModeEmojiBurstSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <Composition id="A09-MagicMacDockShowcase" component={MagicMacDockShowcase} schema={MagicMacDockShowcaseSchema} defaultProps={MagicMacDockShowcaseSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <Composition id="A10-MagicGlyphMatrixDecode" component={MagicGlyphMatrixDecode} schema={MagicGlyphMatrixDecodeSchema} defaultProps={MagicGlyphMatrixDecodeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <Composition id="A11-MagicHeroVideoDialog" component={MagicHeroVideoDialog} schema={MagicHeroVideoDialogSchema} defaultProps={MagicHeroVideoDialogSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <Composition id="A12-MagicIconCloudOrbit" component={MagicIconCloudOrbit} schema={MagicIconCloudOrbitSchema} defaultProps={MagicIconCloudOrbitSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <Composition id="A13-MagicPointerClickGuide" component={MagicPointerClickGuide} schema={MagicPointerClickGuideSchema} defaultProps={MagicPointerClickGuideSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <Composition id="A14-MagicPulsatingCTARing" component={MagicPulsatingCTARing} schema={MagicPulsatingCTARingSchema} defaultProps={MagicPulsatingCTARingSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <AiAnimationApprovedItems />
        <ReactBitsApprovedItems />
        <GsapSvgApprovedItems />
      </Folder>
      <ReactBitsFolder />
      <GsapSvgFolder />
    </>
  );
};
