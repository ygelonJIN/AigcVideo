import React from "react";
import { Composition } from "remotion";
import {
  GS15RoughBoxCallout,
  GS15RoughBoxCalloutSchema,
  GS16RoughArrowDiagram,
  GS16RoughArrowDiagramSchema,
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
    <Composition id="A58-GSRoughBoxCallout" component={GS15RoughBoxCallout} schema={GS15RoughBoxCalloutSchema} defaultProps={GS15RoughBoxCalloutSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A59-GSRoughArrowDiagram" component={GS16RoughArrowDiagram} schema={GS16RoughArrowDiagramSchema} defaultProps={GS16RoughArrowDiagramSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A60-GSEditorialAuditStamp" component={GS17EditorialAuditStamp} schema={GS17EditorialAuditStampSchema} defaultProps={GS17EditorialAuditStampSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A61-GSMagnifyChartPeak" component={GS26MagnifyChartPeak} schema={GS26MagnifyChartPeakSchema} defaultProps={GS26MagnifyChartPeakSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A65-GSFloatSparklineRibbon" component={GS72FloatSparklineRibbon} schema={GS72FloatSparklineRibbonSchema} defaultProps={GS72FloatSparklineRibbonSchema.parse({})} durationInFrames={90} fps={30} width={1080} height={1920} />
  </>
);

export const GsapSvgFolder: React.FC = () => null;
