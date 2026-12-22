import React from "react";
import { Folder } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import { AA86MultiScreenFlow, AA86MultiScreenFlowSchema } from "../components/ai_animation/AA_Approved_Batch2";
import { AA106InvoicePaymentPaid, AA106InvoicePaymentPaidSchema, AA119SecurityShieldCheck, AA119SecurityShieldCheckSchema, AA91ParallaxWindowStack, AA91ParallaxWindowStackSchema } from "../components/ai_animation/AA_Approved_Batch4";
import { AA121BankWireTransferCard, AA121BankWireTransferCardSchema, AA140PatentCertShowcase, AA140PatentCertShowcaseSchema, AA139EditorialPullQuoteGrid, AA139EditorialPullQuoteGridSchema, AA126IsometricStackCards, AA126IsometricStackCardsSchema, AA135KnowledgeGraphCluster, AA135KnowledgeGraphClusterSchema, AA164MindMapBranchGrow, AA164MindMapBranchGrowSchema, AA128PerspectiveCardFan, AA128PerspectiveCardFanSchema } from "../components/ai_animation/AA_Approved_Batch5";
import { AA01StackedDataDeck, AA01StackedDataDeckSchema } from "../components/ai_animation/AA01StackedDataDeck";
import { AA05Coverflow3DStage, AA05Coverflow3DStageSchema } from "../components/ai_animation/AA05Coverflow3DStage";
import { AA07ModeSwitchCardMorph, AA07ModeSwitchCardMorphSchema } from "../components/ai_animation/AA07ModeSwitchCardMorph";
import { AA12SwissNestedLayers, AA12SwissNestedLayersSchema } from "../components/ai_animation/AA12SwissNestedLayers";
import { AA14NewspaperHeadlineSlam, AA14NewspaperHeadlineSlamSchema } from "../components/ai_animation/AA14NewspaperHeadlineSlam";
import { AA16EvidenceCorkboard, AA16EvidenceCorkboardSchema } from "../components/ai_animation/AA16EvidenceCorkboard";
import { AA19PhoneLockNotifications, AA19PhoneLockNotificationsSchema } from "../components/ai_animation/AA19PhoneLockNotifications";
import { AA22PhoneLandscapeDash, AA22PhoneLandscapeDashSchema } from "../components/ai_animation/AA22PhoneLandscapeDash";
import { AA28PacketLayerExplode, AA28PacketLayerExplodeSchema } from "../components/ai_animation/AA28PacketLayerExplode";
import { DU02TimelineDelivery, DU02TimelineDeliverySchema, DU03BreadcrumbsPath, DU03BreadcrumbsPathSchema, DU06NavbarCommandHeader, DU06NavbarCommandHeaderSchema } from "../components/daisyui/DU_Approved_Batch1";
import { GS26MagnifyChartPeak, GS26MagnifyChartPeakSchema } from "../components/gsap_svg/GS_Approved_Batch1";
import { GS72FloatSparklineRibbon, GS72FloatSparklineRibbonSchema } from "../components/gsap_svg/GS_Approved_Batch2";
import { M07ScrollVelocityBanner, M07ScrollVelocityBannerSchema } from "../components/magicui/M07ScrollVelocityBanner";
import { MagicHeroVideoDialog, MagicHeroVideoDialogSchema, MagicTweetCardProof, MagicTweetCardProofSchema, MagicPointerClickGuide, MagicPointerClickGuideSchema, MagicPulsatingCTARing, MagicPulsatingCTARingSchema } from "../components/magicui/MagicApproved_07_14";
import { MagicIPhoneShowcase, MagicIPhoneShowcaseSchema } from "../components/magicui/MagicIPhoneShowcase";
import { MagicLensMagnifier, MagicLensMagnifierSchema } from "../components/magicui/MagicLensMagnifier";
import { MagicMarqueeWall, MagicMarqueeWallSchema } from "../components/magicui/MagicMarqueeWall";
import { OV07GrowthBars, OV07GrowthBarsSchema } from "../components/overlay_studio/OV_Approved_Batch1";
import { PX44LottieGearInterlock, PX44LottieGearInterlockSchema } from "../components/pixi_lottie/PX_Approved_Batch1";
import { ProDonutBreakdown, ProDonutBreakdownSchema, ProStackedCostBar, ProStackedCostBarSchema } from "../components/pro_commercial/ProBizCharts";
import { ProTremorKpiGrid, ProTremorKpiGridSchema, ProOrderFunnelDashboard, ProOrderFunnelDashboardSchema } from "../components/pro_commercial/ProDashboards";
import {
  VGTopEyebrowHeadline,
  VGTopEyebrowHeadlineSchema,
  VGTopQuestionBanner,
  VGTopQuestionBannerSchema,
  VGBottomCalloutBar,
  VGBottomCalloutBarSchema,
  VGBottomMetricPill,
  VGBottomMetricPillSchema,
  VGImpactHeadline,
  VGImpactHeadlineSchema,
  VGDocHighlightZoom,
  VGDocHighlightZoomSchema,
} from "../components/visual_charts/VG_Pro_Upgrade_Batch";
import { ProOfficialInvoiceCard, ProOfficialInvoiceCardSchema, ProMilestoneGantt, ProMilestoneGanttSchema } from "../components/pro_commercial/ProFinanceOps";
import { ProChinaRouteMap, ProChinaRouteMapSchema, ProChinaRegionalHeat, ProChinaRegionalHeatSchema } from "../components/pro_commercial/ProMaps";
import { ProEquityPenetrationGraph, ProEquityPenetrationGraphSchema } from "../components/pro_commercial/ProSystemUI";
import { RB02SplitFlapText, RB02SplitFlapTextSchema } from "../components/react_bits/RB_Approved_Batch1";
import { RB53StaggeredMenu, RB53StaggeredMenuSchema } from "../components/react_bits/RB_Approved_Batch2";
import { RB67FerrofluidCore, RB67FerrofluidCoreSchema } from "../components/react_bits/RB_Approved_Batch3";
import { RB93SloshGauge, RB93SloshGaugeSchema, RB99CallChip, RB99CallChipSchema, RB115LatticeLoader, RB115LatticeLoaderSchema } from "../components/react_bits/RB_Approved_Batch4";
import { TM31ChatHeadsChain, TM31ChatHeadsChainSchema } from "../components/transition_motion/TM_Approved_Batch1";
import { GL11DeviceMacBookPro, GL11DeviceMacBookProSchema, GL12DeviceProDisplayXDR, GL12DeviceProDisplayXDRSchema, GL14DeviceIPhone14Pro, GL14DeviceIPhone14ProSchema, GL17DeviceEcosystemTrio, GL17DeviceEcosystemTrioSchema, GL26OglHelixChain, GL26OglHelixChainSchema, GL27OglFlowmapRibbon, GL27OglFlowmapRibbonSchema, GL03CardDealFan, GL03CardDealFanSchema, GL06ComicPanelsGrid, GL06ComicPanelsGridSchema } from "../components/transitions_3d/GL_Approved_Batch1";
import { GL38PolaroidSnapshot, GL38PolaroidSnapshotSchema, GL58LaptopPhonePair, GL58LaptopPhonePairSchema, GL60NotificationStackPhone, GL60NotificationStackPhoneSchema, GL75OglShadowPillarStage, GL75OglShadowPillarStageSchema, GL83OglSceneGraphTree, GL83OglSceneGraphTreeSchema } from "../components/transitions_3d/GL_Approved_Batch2";
import { VG22NivoFunnelConvert, VG22NivoFunnelConvertSchema, VG31NivoGroupedBar, VG31NivoGroupedBarSchema, VG33NivoDivergingBar, VG33NivoDivergingBarSchema, VG04ImageLoupeZoom, VG04ImageLoupeZoomSchema, VG05ImageCropZoomIn, VG05ImageCropZoomInSchema, VG13ImageStatBadge, VG13ImageStatBadgeSchema, VG74PyramidLayers, VG74PyramidLayersSchema } from "../components/visual_charts/VG_Approved_Batch1";
import { VGBrollFullscreenDim, VGBrollFullscreenDimSchema, VGBrollRoundedCard, VGBrollRoundedCardSchema, VGBrollSplitCompare, VGBrollSplitCompareSchema, VGBrollMultiCutGrid, VGBrollMultiCutGridSchema, VGBrollFilmstripScroll, VGBrollFilmstripScrollSchema, VGBrollFocusWindow, VGBrollFocusWindowSchema } from "../components/visual_charts/VG_Broll_Batch2";
import { VGNonlinearCostCurve3D, VGNonlinearCostCurve3DSchema, VGOdometerZeroCounter, VGOdometerZeroCounterSchema, VGValueSplitBar100, VGValueSplitBar100Schema, VGAreaTrendPulse, VGAreaTrendPulseSchema, VGCeilingDualCurve, VGCeilingDualCurveSchema } from "../components/visual_charts/VG_Charts_Batch2";
import { VGPriceSlashTransform, VGPriceSlashTransformSchema, VGEntityRelationWeb, VGEntityRelationWebSchema, VGPipelineStepBar, VGPipelineStepBarSchema } from "../components/visual_charts/VG_Logic_Batch2";
import {
  FTP04_LineFocusArrow,
  FTP04_LineFocusArrowSchema,
  FTP16_CountToBranches,
  FTP16_CountToBranchesSchema,
  FTP34_CamFocusFloatInput,
  FTP34_CamFocusFloatInputSchema,
  FTP35_CamWorkToBrushGroup,
  FTP35_CamWorkToBrushGroupSchema,
} from "../components/fredtalk_pro/FTPro_Approved_Batch1";
import {
  FTP130_ChapterToRecording,
  FTP130_ChapterToRecordingSchema,
} from "../components/fredtalk_pro/FTPro_Approved_Batch3";
import {
  WDNestedDealBubbles,
  WDNestedDealBubblesSchema,
  WDDualClassEquityPie,
  WDDualClassEquityPieSchema,
  WDCapitalHubNetwork,
  WDCapitalHubNetworkSchema,
  WDDebtEquitySplitMatrix,
  WDDebtEquitySplitMatrixSchema,
} from "../components/warner_deal/WD_Approved_Batch1";
import {
  MDMultiRowWaffleStack3D,
  MDMultiRowWaffleStack3DSchema,
  MDGrowthBarTrend3D,
  MDGrowthBarTrend3DSchema,
  MDThreeColWaffleBoard,
  MDThreeColWaffleBoardSchema,
} from "../components/medtech/MD_Approved_Batch1";
import {
  EDPaperTwoColFill,
  EDPaperTwoColFillSchema,
  EDScaleConvertCard,
  EDScaleConvertCardSchema,
  EDCalendarFlipTimeline,
  EDCalendarFlipTimelineSchema,
} from "../components/editorial_paper/ED_EditorialBatch1";

/**
 * 2.5D 与镜头分类审核目录（供 Remotion Studio localhost:3300 手动全量审核）。
 * ID 统一加 -25D 后缀，不改动 00-Approved 正式 ID 与现有渲染配置。
 */
export const Review25DFolder: React.FC = () => (
  <>
    <Folder name="01-Native-3D">
      <SfxComposition id="A18-AACoverflow3DStage" component={AA05Coverflow3DStage} schema={AA05Coverflow3DStageSchema} defaultProps={AA05Coverflow3DStageSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A20-AAModeSwitchCardMorph" component={AA07ModeSwitchCardMorph} schema={AA07ModeSwitchCardMorphSchema} defaultProps={AA07ModeSwitchCardMorphSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A25-AAPhoneLockNotifications" component={AA19PhoneLockNotifications} schema={AA19PhoneLockNotificationsSchema} defaultProps={AA19PhoneLockNotificationsSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A29-AAPacketLayerExplode" component={AA28PacketLayerExplode} schema={AA28PacketLayerExplodeSchema} defaultProps={AA28PacketLayerExplodeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A43-AAParallaxWindowStack" component={AA91ParallaxWindowStack} schema={AA91ParallaxWindowStackSchema} defaultProps={AA91ParallaxWindowStackSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A52-AAIsometricStackCards" component={AA126IsometricStackCards} schema={AA126IsometricStackCardsSchema} defaultProps={AA126IsometricStackCardsSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A118-VGNonlinearCostCurve3D" component={VGNonlinearCostCurve3D} schema={VGNonlinearCostCurve3DSchema} defaultProps={VGNonlinearCostCurve3DSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A144-FTCamFocusFloatInput" component={FTP34_CamFocusFloatInput} schema={FTP34_CamFocusFloatInputSchema} defaultProps={FTP34_CamFocusFloatInputSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A145-FTCamWorkToBrushGroup" component={FTP35_CamWorkToBrushGroup} schema={FTP35_CamWorkToBrushGroupSchema} defaultProps={FTP35_CamWorkToBrushGroupSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A155-WDNestedDealBubbles" component={WDNestedDealBubbles} schema={WDNestedDealBubblesSchema} defaultProps={WDNestedDealBubblesSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A156-WDDualClassEquityPie" component={WDDualClassEquityPie} schema={WDDualClassEquityPieSchema} defaultProps={WDDualClassEquityPieSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A157-WDCapitalHubNetwork" component={WDCapitalHubNetwork} schema={WDCapitalHubNetworkSchema} defaultProps={WDCapitalHubNetworkSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A158-WDDebtEquitySplitMatrix" component={WDDebtEquitySplitMatrix} schema={WDDebtEquitySplitMatrixSchema} defaultProps={WDDebtEquitySplitMatrixSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A159-MDMultiRowWaffleStack3D" component={MDMultiRowWaffleStack3D} schema={MDMultiRowWaffleStack3DSchema} defaultProps={MDMultiRowWaffleStack3DSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A160-MDGrowthBarTrend3D" component={MDGrowthBarTrend3D} schema={MDGrowthBarTrend3DSchema} defaultProps={MDGrowthBarTrend3DSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A161-MDThreeColWaffleBoard" component={MDThreeColWaffleBoard} schema={MDThreeColWaffleBoardSchema} defaultProps={MDThreeColWaffleBoardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    </Folder>
    <Folder name="02-Preset-TiltReveal">
      <SfxComposition id="A61-GSMagnifyChartPeak" component={GS26MagnifyChartPeak} schema={GS26MagnifyChartPeakSchema} defaultProps={{ ...GS26MagnifyChartPeakSchema.parse({}), camera: {"motion": "tilt_reveal", "focus": {"x": 120, "y": -80, "scale": 1.35}} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A117-VGCeilingDualCurve" component={VGCeilingDualCurve} schema={VGCeilingDualCurveSchema} defaultProps={{ ...VGCeilingDualCurveSchema.parse({}), camera: {"motion": "tilt_reveal", "focus": {"x": 100, "y": -60, "scale": 1.3}} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A122-VGAreaTrendPulse" component={VGAreaTrendPulse} schema={VGAreaTrendPulseSchema} defaultProps={{ ...VGAreaTrendPulseSchema.parse({}), camera: {"motion": "tilt_reveal", "focus": {"x": 120, "y": -60, "scale": 1.3}} }} durationInFrames={105} fps={30} width={1080} height={1920} />
    </Folder>
    <Folder name="03-Preset-World-Orbit-Paper">
      <SfxComposition id="A21-AASwissNestedLayers" component={AA12SwissNestedLayers} schema={AA12SwissNestedLayersSchema} defaultProps={{ ...AA12SwissNestedLayersSchema.parse({}), camera: {"motion": "dolly_in"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A24-AAEvidenceCorkboard" component={AA16EvidenceCorkboard} schema={AA16EvidenceCorkboardSchema} defaultProps={{ ...AA16EvidenceCorkboardSchema.parse({}), camera: {"motion": "tilt_hold"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A54-AAKnowledgeGraphCluster" component={AA135KnowledgeGraphCluster} schema={AA135KnowledgeGraphClusterSchema} defaultProps={{ ...AA135KnowledgeGraphClusterSchema.parse({}), camera: {"motion": "pull_back"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A62-AAMindMapBranchGrow" component={AA164MindMapBranchGrow} schema={AA164MindMapBranchGrowSchema} defaultProps={{ ...AA164MindMapBranchGrowSchema.parse({}), camera: {"motion": "pull_back"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A80-GLOglHelixChain" component={GL26OglHelixChain} schema={GL26OglHelixChainSchema} defaultProps={{ ...GL26OglHelixChainSchema.parse({}), camera: {"motion": "orbit_left"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A81-GLOglFlowmapRibbon" component={GL27OglFlowmapRibbon} schema={GL27OglFlowmapRibbonSchema} defaultProps={{ ...GL27OglFlowmapRibbonSchema.parse({}), camera: {"motion": "dolly_in"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A90-GLOglSceneGraphTree" component={GL83OglSceneGraphTree} schema={GL83OglSceneGraphTreeSchema} defaultProps={{ ...GL83OglSceneGraphTreeSchema.parse({}), camera: {"motion": "pull_back"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A93-DUTimelineDelivery" component={DU02TimelineDelivery} schema={DU02TimelineDeliverySchema} defaultProps={{ ...DU02TimelineDeliverySchema.parse({}), camera: {"motion": "dolly_in"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A130-ProChinaRouteMap" component={ProChinaRouteMap} schema={ProChinaRouteMapSchema} defaultProps={{ ...ProChinaRouteMapSchema.parse({}), camera: {"motion": "tilt_hold"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A131-ProChinaRegionalHeat" component={ProChinaRegionalHeat} schema={ProChinaRegionalHeatSchema} defaultProps={{ ...ProChinaRegionalHeatSchema.parse({}), camera: {"motion": "tilt_hold"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A137-ProEquityPenetrationGraph" component={ProEquityPenetrationGraph} schema={ProEquityPenetrationGraphSchema} defaultProps={{ ...ProEquityPenetrationGraphSchema.parse({}), camera: {"motion": "pull_back"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A143-FTCountToBranches" component={FTP16_CountToBranches} schema={FTP16_CountToBranchesSchema} defaultProps={{ ...FTP16_CountToBranchesSchema.parse({}), camera: {"motion": "dolly_in"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A23-AANewspaperHeadlineSlam" component={AA14NewspaperHeadlineSlam} schema={AA14NewspaperHeadlineSlamSchema} defaultProps={{ ...AA14NewspaperHeadlineSlamSchema.parse({}), camera: {"motion": "tilt_settle"} }} durationInFrames={96} fps={30} width={1080} height={1920} />
      <SfxComposition id="A151-VGDocHighlightZoom" component={VGDocHighlightZoom} schema={VGDocHighlightZoomSchema} defaultProps={{ ...VGDocHighlightZoomSchema.parse({}), camera: {"motion": "tilt_hold"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A27-AAPhoneLandscapeDash" component={AA22PhoneLandscapeDash} schema={AA22PhoneLandscapeDashSchema} defaultProps={{ ...AA22PhoneLandscapeDashSchema.parse({}), camera: {"motion": "orbit_left"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A41-AAMultiScreenFlow" component={AA86MultiScreenFlow} schema={AA86MultiScreenFlowSchema} defaultProps={{ ...AA86MultiScreenFlowSchema.parse({}), camera: {"motion": "orbit_right"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A69-GLCardDealFan" component={GL03CardDealFan} schema={GL03CardDealFanSchema} defaultProps={{ ...GL03CardDealFanSchema.parse({}), camera: {"motion": "tilt_settle"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A88-GLOglShadowPillarStage" component={GL75OglShadowPillarStage} schema={GL75OglShadowPillarStageSchema} defaultProps={{ ...GL75OglShadowPillarStageSchema.parse({}), camera: {"motion": "orbit_left"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
    </Folder>
    <Folder name="04-2D-PushOnly">
      <SfxComposition id="A15-AAStackedDataDeck" component={AA01StackedDataDeck} schema={AA01StackedDataDeckSchema} defaultProps={{ ...AA01StackedDataDeckSchema.parse({}), camera: {"motion": "slow_push"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A95-DUNavbarCommandHeader" component={DU06NavbarCommandHeader} schema={DU06NavbarCommandHeaderSchema} defaultProps={{ ...DU06NavbarCommandHeaderSchema.parse({}), camera: {"motion": "slow_push"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A103-OVGrowthBars" component={OV07GrowthBars} schema={OV07GrowthBarsSchema} defaultProps={OV07GrowthBarsSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A107-VGNivoFunnelConvert" component={VG22NivoFunnelConvert} schema={VG22NivoFunnelConvertSchema} defaultProps={{ ...VG22NivoFunnelConvertSchema.parse({}), camera: {"motion": "slow_push"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A108-VGNivoGroupedBar" component={VG31NivoGroupedBar} schema={VG31NivoGroupedBarSchema} defaultProps={VG31NivoGroupedBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A109-VGNivoDivergingBar" component={VG33NivoDivergingBar} schema={VG33NivoDivergingBarSchema} defaultProps={VG33NivoDivergingBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A110-VGPyramidLayers" component={VG74PyramidLayers} schema={VG74PyramidLayersSchema} defaultProps={{ ...VG74PyramidLayersSchema.parse({}), camera: {"motion": "slow_push"} }} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A132-ProDonutBreakdown" component={ProDonutBreakdown} schema={ProDonutBreakdownSchema} defaultProps={ProDonutBreakdownSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A133-ProStackedCostBar" component={ProStackedCostBar} schema={ProStackedCostBarSchema} defaultProps={ProStackedCostBarSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A134-ProTremorKpiGrid" component={ProTremorKpiGrid} schema={ProTremorKpiGridSchema} defaultProps={{ ...ProTremorKpiGridSchema.parse({}), camera: {"motion": "slow_push"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A135-ProOrderFunnelDashboard" component={ProOrderFunnelDashboard} schema={ProOrderFunnelDashboardSchema} defaultProps={{ ...ProOrderFunnelDashboardSchema.parse({}), camera: {"motion": "slow_push"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A141-ProMilestoneGantt" component={ProMilestoneGantt} schema={ProMilestoneGanttSchema} defaultProps={{ ...ProMilestoneGanttSchema.parse({}), camera: {"motion": "pan_sweep"} }} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A142-FTLineFocusArrow" component={FTP04_LineFocusArrow} schema={FTP04_LineFocusArrowSchema} defaultProps={FTP04_LineFocusArrowSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A146-FTChapterToRecording" component={FTP130_ChapterToRecording} schema={FTP130_ChapterToRecordingSchema} defaultProps={FTP130_ChapterToRecordingSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    </Folder>
    <Folder name="05-Static-None">
      <SfxComposition id="A14-MagicPulsatingCTARing" component={MagicPulsatingCTARing} schema={MagicPulsatingCTARingSchema} defaultProps={MagicPulsatingCTARingSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A50-RBLatticeLoader" component={RB115LatticeLoader} schema={RB115LatticeLoaderSchema} defaultProps={RB115LatticeLoaderSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A148-VGTopEyebrowHeadline" component={VGTopEyebrowHeadline} schema={VGTopEyebrowHeadlineSchema} defaultProps={VGTopEyebrowHeadlineSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A149-VGImpactHeadline" component={VGImpactHeadline} schema={VGImpactHeadlineSchema} defaultProps={VGImpactHeadlineSchema.parse({})} durationInFrames={75} fps={30} width={1080} height={1920} />
      <SfxComposition id="A152-VGTopQuestionBanner" component={VGTopQuestionBanner} schema={VGTopQuestionBannerSchema} defaultProps={VGTopQuestionBannerSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A153-VGBottomCalloutBar" component={VGBottomCalloutBar} schema={VGBottomCalloutBarSchema} defaultProps={VGBottomCalloutBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A154-VGBottomMetricPill" component={VGBottomMetricPill} schema={VGBottomMetricPillSchema} defaultProps={VGBottomMetricPillSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A162-EDPaperTwoColFill" component={EDPaperTwoColFill} schema={EDPaperTwoColFillSchema} defaultProps={EDPaperTwoColFillSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A163-EDScaleConvertCard" component={EDScaleConvertCard} schema={EDScaleConvertCardSchema} defaultProps={EDScaleConvertCardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
      <SfxComposition id="A164-EDCalendarFlipTimeline" component={EDCalendarFlipTimeline} schema={EDCalendarFlipTimelineSchema} defaultProps={EDCalendarFlipTimelineSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    </Folder>
    <Folder name="06-Broll-And-Image">
      <SfxComposition id="A104-VGImageLoupeZoom" component={VG04ImageLoupeZoom} schema={VG04ImageLoupeZoomSchema} defaultProps={VG04ImageLoupeZoomSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A105-VGImageCropZoomIn" component={VG05ImageCropZoomIn} schema={VG05ImageCropZoomInSchema} defaultProps={VG05ImageCropZoomInSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A106-VGImageStatBadge" component={VG13ImageStatBadge} schema={VG13ImageStatBadgeSchema} defaultProps={VG13ImageStatBadgeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A111-VGBrollFullscreenDim" component={VGBrollFullscreenDim} schema={VGBrollFullscreenDimSchema} defaultProps={VGBrollFullscreenDimSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
      <SfxComposition id="A112-VGBrollRoundedCard" component={VGBrollRoundedCard} schema={VGBrollRoundedCardSchema} defaultProps={VGBrollRoundedCardSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    </Folder>
  </>
);
