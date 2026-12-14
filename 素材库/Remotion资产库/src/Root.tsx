import React from "react";
import { Composition, Folder } from "remotion";
import { SfxComposition } from "./utils/SfxComposition";
import {
  MagicIPhoneShowcase,
  MagicIPhoneShowcaseSchema,
} from "./components/magicui/MagicIPhoneShowcase";
import {
  MagicMarqueeWall,
  MagicMarqueeWallSchema,
} from "./components/magicui/MagicMarqueeWall";
import {
  MagicLensMagnifier,
  MagicLensMagnifierSchema,
} from "./components/magicui/MagicLensMagnifier";
import {
  M07ScrollVelocityBanner,
  M07ScrollVelocityBannerSchema,
} from "./components/magicui/M07ScrollVelocityBanner";
import {
  MagicTweetCardProof,
  MagicTweetCardProofSchema,
  MagicCoolModeEmojiBurst,
  MagicCoolModeEmojiBurstSchema,
  MagicHeroVideoDialog,
  MagicHeroVideoDialogSchema,
  MagicPointerClickGuide,
  MagicPointerClickGuideSchema,
  MagicPulsatingCTARing,
  MagicPulsatingCTARingSchema,
} from "./components/magicui/MagicApproved_07_14";
import { AiAnimationApprovedItems } from "./folders/AiAnimationFolder";
import { ReactBitsApprovedItems, ReactBitsFolder } from "./folders/ReactBitsFolder";
import { GsapSvgApprovedItems, GsapSvgFolder } from "./folders/GsapSvgFolder";
import { Transitions3dApprovedItems, Transitions3dFolder } from "./folders/Transitions3dFolder";
import { DaisyuiApprovedItems, DaisyuiFolder } from "./folders/DaisyuiFolder";
import { TransitionMotionApprovedItems, TransitionMotionFolder } from "./folders/TransitionMotionFolder";
import { PixiLottieApprovedItems, PixiLottieFolder } from "./folders/PixiLottieFolder";
import { OverlayStudioApprovedItems, OverlayStudioFolder } from "./folders/OverlayStudioFolder";
import { VisualChartsApprovedItems, VisualChartsFolder } from "./folders/VisualChartsFolder";
import { ProCommercialApprovedItems, ProCommercialFolder } from "./folders/ProCommercialFolder";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="00-Approved">
        <SfxComposition id="A01-MagicIPhoneShowcase" component={MagicIPhoneShowcase} schema={MagicIPhoneShowcaseSchema} defaultProps={MagicIPhoneShowcaseSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
        <SfxComposition id="A03-MagicMarqueeWall" component={MagicMarqueeWall} schema={MagicMarqueeWallSchema} defaultProps={MagicMarqueeWallSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
        <SfxComposition id="A04-MagicLensMagnifier" component={MagicLensMagnifier} schema={MagicLensMagnifierSchema} defaultProps={MagicLensMagnifierSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
        <SfxComposition id="A06-MagicScrollVelocityBanner" component={M07ScrollVelocityBanner} schema={M07ScrollVelocityBannerSchema} defaultProps={M07ScrollVelocityBannerSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <SfxComposition id="A07-MagicTweetCardProof" component={MagicTweetCardProof} schema={MagicTweetCardProofSchema} defaultProps={MagicTweetCardProofSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <SfxComposition id="A08-MagicCoolModeEmojiBurst" component={MagicCoolModeEmojiBurst} schema={MagicCoolModeEmojiBurstSchema} defaultProps={MagicCoolModeEmojiBurstSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <SfxComposition id="A11-MagicHeroVideoDialog" component={MagicHeroVideoDialog} schema={MagicHeroVideoDialogSchema} defaultProps={MagicHeroVideoDialogSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <SfxComposition id="A13-MagicPointerClickGuide" component={MagicPointerClickGuide} schema={MagicPointerClickGuideSchema} defaultProps={MagicPointerClickGuideSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <SfxComposition id="A14-MagicPulsatingCTARing" component={MagicPulsatingCTARing} schema={MagicPulsatingCTARingSchema} defaultProps={MagicPulsatingCTARingSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
        <AiAnimationApprovedItems />
        <ReactBitsApprovedItems />
        <GsapSvgApprovedItems />
        <Transitions3dApprovedItems />
        <DaisyuiApprovedItems />
        <TransitionMotionApprovedItems />
        <PixiLottieApprovedItems />
        <OverlayStudioApprovedItems />
        <VisualChartsApprovedItems />
        <ProCommercialApprovedItems />
      </Folder>
      <ReactBitsFolder />
      <GsapSvgFolder />
      <Transitions3dFolder />
      <DaisyuiFolder />
      <TransitionMotionFolder />
      <PixiLottieFolder />
      <OverlayStudioFolder />
      <VisualChartsFolder />
      <ProCommercialFolder />
    </>
  );
};
