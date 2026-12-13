import React from "react";
import { Composition } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  OV07GrowthBars,
  OV07GrowthBarsSchema,
} from "../components/overlay_studio/OV_Approved_Batch1";

export const OverlayStudioApprovedItems: React.FC = () => (
  <>
    <SfxComposition
      id="A103-OVGrowthBars"
      component={OV07GrowthBars}
      schema={OV07GrowthBarsSchema}
      defaultProps={OV07GrowthBarsSchema.parse({})}
      durationInFrames={105}
      fps={30}
      width={1080}
      height={1920}
    />
  </>
);

export const OverlayStudioFolder: React.FC = () => null;
