import React from "react";
import { Folder } from "remotion";
import { Review25DFolder } from "./folders/Review25DFolder";
import { FullBleedStudioFolder } from "./folders/FullBleedStudioFolder";
import { ReactBitsFolder } from "./folders/ReactBitsFolder";
import { GsapSvgFolder } from "./folders/GsapSvgFolder";
import { Transitions3dFolder } from "./folders/Transitions3dFolder";
import { DaisyuiFolder } from "./folders/DaisyuiFolder";
import { TransitionMotionFolder } from "./folders/TransitionMotionFolder";
import { PixiLottieFolder } from "./folders/PixiLottieFolder";
import { OverlayStudioFolder } from "./folders/OverlayStudioFolder";
import { VisualChartsFolder } from "./folders/VisualChartsFolder";
import { ProCommercialFolder } from "./folders/ProCommercialFolder";
import { FullTransitionsFolder } from "./folders/FullTransitionsFolder";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <FullBleedStudioFolder />
      <Folder name="00-25D-Review">
        <Review25DFolder />
      </Folder>
      <FullTransitionsFolder />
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
