import React from "react";
import { Composition } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  GS26MagnifyChartPeak,
  GS26MagnifyChartPeakSchema,
} from "../components/gsap_svg/GS_Approved_Batch1";
import {
  GS72FloatSparklineRibbon,
  GS72FloatSparklineRibbonSchema,
} from "../components/gsap_svg/GS_Approved_Batch2";

export const GsapSvgApprovedItems: React.FC = () => (
  <>
    <SfxComposition id="A65-GSFloatSparklineRibbon" component={GS72FloatSparklineRibbon} schema={GS72FloatSparklineRibbonSchema} defaultProps={GS72FloatSparklineRibbonSchema.parse({})} durationInFrames={90} fps={30} width={1080} height={1920} />
  </>
);

export const GsapSvgFolder: React.FC = () => null;
