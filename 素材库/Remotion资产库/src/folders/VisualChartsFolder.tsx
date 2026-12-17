import React from "react";
import { SfxComposition } from "../utils/SfxComposition";
import {
  VG04ImageLoupeZoom, VG04ImageLoupeZoomSchema,
  VG05ImageCropZoomIn, VG05ImageCropZoomInSchema,
  VG13ImageStatBadge, VG13ImageStatBadgeSchema,
  VG22NivoFunnelConvert, VG22NivoFunnelConvertSchema,
  VG31NivoGroupedBar, VG31NivoGroupedBarSchema,
  VG33NivoDivergingBar, VG33NivoDivergingBarSchema,
  VG74PyramidLayers, VG74PyramidLayersSchema,
} from "../components/visual_charts/VG_Approved_Batch1";
import {
  VGBrollFullscreenDim, VGBrollFullscreenDimSchema,
  VGBrollRoundedCard, VGBrollRoundedCardSchema,
  VGBrollSplitCompare, VGBrollSplitCompareSchema,
  VGBrollMultiCutGrid, VGBrollMultiCutGridSchema,
  VGBrollFilmstripScroll, VGBrollFilmstripScrollSchema,
  VGBrollFocusWindow, VGBrollFocusWindowSchema,
} from "../components/visual_charts/VG_Broll_Batch2";
import {
  VGCeilingDualCurve, VGCeilingDualCurveSchema,
  VGNonlinearCostCurve3D, VGNonlinearCostCurve3DSchema,
  VGOdometerZeroCounter, VGOdometerZeroCounterSchema,
  VGRankRaceBars, VGRankRaceBarsSchema,
  VGValueSplitBar100, VGValueSplitBar100Schema,
  VGAreaTrendPulse, VGAreaTrendPulseSchema,
  VGMetricDeltaPair, VGMetricDeltaPairSchema,
} from "../components/visual_charts/VG_Charts_Batch2";
import {
  VGBrollCenteredStage, VGBrollCenteredStageSchema,
  VGTopEyebrowHeadline, VGTopEyebrowHeadlineSchema,
  VGTopQuestionBanner, VGTopQuestionBannerSchema,
  VGBottomCalloutBar, VGBottomCalloutBarSchema,
  VGBottomMetricPill, VGBottomMetricPillSchema,
  VGImpactHeadline, VGImpactHeadlineSchema,
  VGBubbleCompare, VGBubbleCompareSchema,
  VGDocHighlightZoom, VGDocHighlightZoomSchema,
} from "../components/visual_charts/VG_Pro_Upgrade_Batch";
import {
  VGPriceSlashTransform, VGPriceSlashTransformSchema,
  VGEntityRelationWeb, VGEntityRelationWebSchema,
  VGPipelineStepBar, VGPipelineStepBarSchema,
  VGIconMatrixCheck, VGIconMatrixCheckSchema,
} from "../components/visual_charts/VG_Logic_Batch2";

export const VisualChartsApprovedItems: React.FC = () => (
  <>
    <SfxComposition id="A104-VGImageLoupeZoom" component={VG04ImageLoupeZoom} schema={VG04ImageLoupeZoomSchema} defaultProps={VG04ImageLoupeZoomSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A105-VGImageCropZoomIn" component={VG05ImageCropZoomIn} schema={VG05ImageCropZoomInSchema} defaultProps={VG05ImageCropZoomInSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A106-VGImageStatBadge" component={VG13ImageStatBadge} schema={VG13ImageStatBadgeSchema} defaultProps={VG13ImageStatBadgeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A107-VGNivoFunnelConvert" component={VG22NivoFunnelConvert} schema={VG22NivoFunnelConvertSchema} defaultProps={VG22NivoFunnelConvertSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A108-VGNivoGroupedBar" component={VG31NivoGroupedBar} schema={VG31NivoGroupedBarSchema} defaultProps={VG31NivoGroupedBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A109-VGNivoDivergingBar" component={VG33NivoDivergingBar} schema={VG33NivoDivergingBarSchema} defaultProps={VG33NivoDivergingBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A110-VGPyramidLayers" component={VG74PyramidLayers} schema={VG74PyramidLayersSchema} defaultProps={VG74PyramidLayersSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A111-VGBrollFullscreenDim" component={VGBrollFullscreenDim} schema={VGBrollFullscreenDimSchema} defaultProps={VGBrollFullscreenDimSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A112-VGBrollRoundedCard" component={VGBrollRoundedCard} schema={VGBrollRoundedCardSchema} defaultProps={VGBrollRoundedCardSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A113-VGBrollSplitCompare" component={VGBrollSplitCompare} schema={VGBrollSplitCompareSchema} defaultProps={VGBrollSplitCompareSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A114-VGBrollMultiCutGrid" component={VGBrollMultiCutGrid} schema={VGBrollMultiCutGridSchema} defaultProps={VGBrollMultiCutGridSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A115-VGBrollFilmstripScroll" component={VGBrollFilmstripScroll} schema={VGBrollFilmstripScrollSchema} defaultProps={VGBrollFilmstripScrollSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A116-VGBrollFocusWindow" component={VGBrollFocusWindow} schema={VGBrollFocusWindowSchema} defaultProps={VGBrollFocusWindowSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A117-VGCeilingDualCurve" component={VGCeilingDualCurve} schema={VGCeilingDualCurveSchema} defaultProps={VGCeilingDualCurveSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A118-VGNonlinearCostCurve3D" component={VGNonlinearCostCurve3D} schema={VGNonlinearCostCurve3DSchema} defaultProps={VGNonlinearCostCurve3DSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A119-VGOdometerZeroCounter" component={VGOdometerZeroCounter} schema={VGOdometerZeroCounterSchema} defaultProps={VGOdometerZeroCounterSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A120-VGRankRaceBars" component={VGRankRaceBars} schema={VGRankRaceBarsSchema} defaultProps={VGRankRaceBarsSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A121-VGValueSplitBar100" component={VGValueSplitBar100} schema={VGValueSplitBar100Schema} defaultProps={VGValueSplitBar100Schema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A122-VGAreaTrendPulse" component={VGAreaTrendPulse} schema={VGAreaTrendPulseSchema} defaultProps={VGAreaTrendPulseSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A123-VGMetricDeltaPair" component={VGMetricDeltaPair} schema={VGMetricDeltaPairSchema} defaultProps={VGMetricDeltaPairSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A124-VGPriceSlashTransform" component={VGPriceSlashTransform} schema={VGPriceSlashTransformSchema} defaultProps={VGPriceSlashTransformSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A126-VGEntityRelationWeb" component={VGEntityRelationWeb} schema={VGEntityRelationWebSchema} defaultProps={VGEntityRelationWebSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A128-VGPipelineStepBar" component={VGPipelineStepBar} schema={VGPipelineStepBarSchema} defaultProps={VGPipelineStepBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A129-VGIconMatrixCheck" component={VGIconMatrixCheck} schema={VGIconMatrixCheckSchema} defaultProps={VGIconMatrixCheckSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A147-VGBrollCenteredStage" component={VGBrollCenteredStage} schema={VGBrollCenteredStageSchema} defaultProps={VGBrollCenteredStageSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A148-VGTopEyebrowHeadline" component={VGTopEyebrowHeadline} schema={VGTopEyebrowHeadlineSchema} defaultProps={VGTopEyebrowHeadlineSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A149-VGImpactHeadline" component={VGImpactHeadline} schema={VGImpactHeadlineSchema} defaultProps={VGImpactHeadlineSchema.parse({})} durationInFrames={75} fps={30} width={1080} height={1920} />
    <SfxComposition id="A150-VGBubbleCompare" component={VGBubbleCompare} schema={VGBubbleCompareSchema} defaultProps={VGBubbleCompareSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A151-VGDocHighlightZoom" component={VGDocHighlightZoom} schema={VGDocHighlightZoomSchema} defaultProps={VGDocHighlightZoomSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A152-VGTopQuestionBanner" component={VGTopQuestionBanner} schema={VGTopQuestionBannerSchema} defaultProps={VGTopQuestionBannerSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A153-VGBottomCalloutBar" component={VGBottomCalloutBar} schema={VGBottomCalloutBarSchema} defaultProps={VGBottomCalloutBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A154-VGBottomMetricPill" component={VGBottomMetricPill} schema={VGBottomMetricPillSchema} defaultProps={VGBottomMetricPillSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
  </>
);

export const VisualChartsFolder: React.FC = () => null;
