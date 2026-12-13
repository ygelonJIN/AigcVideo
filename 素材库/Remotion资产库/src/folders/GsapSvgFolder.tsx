import React from "react";
import { Composition } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  GS17EditorialAuditStamp,
  GS17EditorialAuditStampSchema,
  GS26MagnifyChartPeak,
  GS26MagnifyChartPeakSchema,
} from "../components/gsap_svg/GS_Approved_Batch1";
import {
  GS72FloatSparklineRibbon,
  GS72FloatSparklineRibbonSchema,
} from "../components/gsap_svg/GS_Approved_Batch2";

export const GsapSvgApprovedItems: React.FC = () => (
  <>
    <SfxComposition id="A60-GSEditorialAuditStamp" component={GS17EditorialAuditStamp} schema={GS17EditorialAuditStampSchema} defaultProps={GS17EditorialAuditStampSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A61-GSMagnifyChartPeak" component={GS26MagnifyChartPeak} schema={GS26MagnifyChartPeakSchema} defaultProps={GS26MagnifyChartPeakSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A65-GSFloatSparklineRibbon" component={GS72FloatSparklineRibbon} schema={GS72FloatSparklineRibbonSchema} defaultProps={GS72FloatSparklineRibbonSchema.parse({})} durationInFrames={90} fps={30} width={1080} height={1920} />
  </>
);

export const GsapSvgFolder: React.FC = () => null;
