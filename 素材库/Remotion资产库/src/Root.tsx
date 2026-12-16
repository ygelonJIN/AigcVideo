import React from "react";
import { Folder } from "remotion";
import { ApprovedByCategory } from "./folders/ApprovedByCategory";
import { ReactBitsFolder } from "./folders/ReactBitsFolder";
import { GsapSvgFolder } from "./folders/GsapSvgFolder";
import { Transitions3dFolder } from "./folders/Transitions3dFolder";
import { DaisyuiFolder } from "./folders/DaisyuiFolder";
import { TransitionMotionFolder } from "./folders/TransitionMotionFolder";
import { PixiLottieFolder } from "./folders/PixiLottieFolder";
import { OverlayStudioFolder } from "./folders/OverlayStudioFolder";
import { VisualChartsFolder } from "./folders/VisualChartsFolder";
import { ProCommercialFolder } from "./folders/ProCommercialFolder";
import { FredTalkProFolder } from "./folders/FredTalkProFolder";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="00-Approved">
        <ApprovedByCategory />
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
      <FredTalkProFolder />
    </>
  );
};
