import React from "react";
import { Composition } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  PX44LottieGearInterlock,
  PX44LottieGearInterlockSchema,
} from "../components/pixi_lottie/PX_Approved_Batch1";

export const PixiLottieApprovedItems: React.FC = () => (
  <>
    <SfxComposition
      id="A102-PXLottieGearInterlock"
      component={PX44LottieGearInterlock}
      schema={PX44LottieGearInterlockSchema}
      defaultProps={PX44LottieGearInterlockSchema.parse({})}
      durationInFrames={120}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);

export const PixiLottieFolder: React.FC = () => null;
