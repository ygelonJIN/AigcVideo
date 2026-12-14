import React from "react";
import { Folder } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import { AA52DocumentaryStatBar, AA52DocumentaryStatBarSchema, AA33ReceiptCostBreakdown, AA33ReceiptCostBreakdownSchema, AA86MultiScreenFlow, AA86MultiScreenFlowSchema } from "../components/ai_animation/AA_Approved_Batch2";
import { AA106InvoicePaymentPaid, AA106InvoicePaymentPaidSchema, AA115ChecklistComparePro, AA115ChecklistCompareProSchema, AA104PromptToOutputCard, AA104PromptToOutputCardSchema, AA119SecurityShieldCheck, AA119SecurityShieldCheckSchema, AA91ParallaxWindowStack, AA91ParallaxWindowStackSchema } from "../components/ai_animation/AA_Approved_Batch4";
import { AA121BankWireTransferCard, AA121BankWireTransferCardSchema, AA140PatentCertShowcase, AA140PatentCertShowcaseSchema, AA139EditorialPullQuoteGrid, AA139EditorialPullQuoteGridSchema, AA126IsometricStackCards, AA126IsometricStackCardsSchema, AA135KnowledgeGraphCluster, AA135KnowledgeGraphClusterSchema, AA164MindMapBranchGrow, AA164MindMapBranchGrowSchema, AA128PerspectiveCardFan, AA128PerspectiveCardFanSchema } from "../components/ai_animation/AA_Approved_Batch5";
import { AA01StackedDataDeck, AA01StackedDataDeckSchema } from "../components/ai_animation/AA01StackedDataDeck";
import { AA05Coverflow3DStage, AA05Coverflow3DStageSchema } from "../components/ai_animation/AA05Coverflow3DStage";
import { AA07ModeSwitchCardMorph, AA07ModeSwitchCardMorphSchema } from "../components/ai_animation/AA07ModeSwitchCardMorph";
import { AA12SwissNestedLayers, AA12SwissNestedLayersSchema } from "../components/ai_animation/AA12SwissNestedLayers";
import { AA14NewspaperHeadlineSlam, AA14NewspaperHeadlineSlamSchema } from "../components/ai_animation/AA14NewspaperHeadlineSlam";
import { AA16EvidenceCorkboard, AA16EvidenceCorkboardSchema } from "../components/ai_animation/AA16EvidenceCorkboard";
import { AA19PhoneLockNotifications, AA19PhoneLockNotificationsSchema } from "../components/ai_animation/AA19PhoneLockNotifications";
import { AA21PhoneChatStampDrama, AA21PhoneChatStampDramaSchema } from "../components/ai_animation/AA21PhoneChatStampDrama";
import { AA22PhoneLandscapeDash, AA22PhoneLandscapeDashSchema } from "../components/ai_animation/AA22PhoneLandscapeDash";
import { AA24SystemAlertCascade, AA24SystemAlertCascadeSchema } from "../components/ai_animation/AA24SystemAlertCascade";
import { AA28PacketLayerExplode, AA28PacketLayerExplodeSchema } from "../components/ai_animation/AA28PacketLayerExplode";
import { AA29ScholarNotebookCard, AA29ScholarNotebookCardSchema } from "../components/ai_animation/AA29ScholarNotebookCard";
import { DU31ChatConsultFlow, DU31ChatConsultFlowSchema, DU02TimelineDelivery, DU02TimelineDeliverySchema, DU03BreadcrumbsPath, DU03BreadcrumbsPathSchema, DU06NavbarCommandHeader, DU06NavbarCommandHeaderSchema, DU20ListDeliverables, DU20ListDeliverablesSchema } from "../components/daisyui/DU_Approved_Batch1";
import { GS26MagnifyChartPeak, GS26MagnifyChartPeakSchema, GS17EditorialAuditStamp, GS17EditorialAuditStampSchema } from "../components/gsap_svg/GS_Approved_Batch1";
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
import { ProOfficialInvoiceCard, ProOfficialInvoiceCardSchema, ProTaxCostCalculator, ProTaxCostCalculatorSchema, ProMilestoneGantt, ProMilestoneGanttSchema } from "../components/pro_commercial/ProFinanceOps";
import { ProChinaRouteMap, ProChinaRouteMapSchema, ProChinaRegionalHeat, ProChinaRegionalHeatSchema } from "../components/pro_commercial/ProMaps";
import { ProTaxSocialCompareUI, ProTaxSocialCompareUISchema, ProWeChatDealThread, ProWeChatDealThreadSchema, ProEquityPenetrationGraph, ProEquityPenetrationGraphSchema } from "../components/pro_commercial/ProSystemUI";
import { RB12BounceCards, RB12BounceCardsSchema, RB02SplitFlapText, RB02SplitFlapTextSchema } from "../components/react_bits/RB_Approved_Batch1";
import { RB53StaggeredMenu, RB53StaggeredMenuSchema } from "../components/react_bits/RB_Approved_Batch2";
import { RB67FerrofluidCore, RB67FerrofluidCoreSchema } from "../components/react_bits/RB_Approved_Batch3";
import { RB93SloshGauge, RB93SloshGaugeSchema, RB99CallChip, RB99CallChipSchema, RB115LatticeLoader, RB115LatticeLoaderSchema } from "../components/react_bits/RB_Approved_Batch4";
import { TM57ElasticBarComparison, TM57ElasticBarComparisonSchema, TM31ChatHeadsChain, TM31ChatHeadsChainSchema } from "../components/transition_motion/TM_Approved_Batch1";
import { GL11DeviceMacBookPro, GL11DeviceMacBookProSchema, GL12DeviceProDisplayXDR, GL12DeviceProDisplayXDRSchema, GL14DeviceIPhone14Pro, GL14DeviceIPhone14ProSchema, GL17DeviceEcosystemTrio, GL17DeviceEcosystemTrioSchema, GL26OglHelixChain, GL26OglHelixChainSchema, GL27OglFlowmapRibbon, GL27OglFlowmapRibbonSchema, GL03CardDealFan, GL03CardDealFanSchema, GL04AccordionFoldReveal, GL04AccordionFoldRevealSchema, GL06ComicPanelsGrid, GL06ComicPanelsGridSchema } from "../components/transitions_3d/GL_Approved_Batch1";
import { GL38PolaroidSnapshot, GL38PolaroidSnapshotSchema, GL58LaptopPhonePair, GL58LaptopPhonePairSchema, GL60NotificationStackPhone, GL60NotificationStackPhoneSchema, GL75OglShadowPillarStage, GL75OglShadowPillarStageSchema, GL83OglSceneGraphTree, GL83OglSceneGraphTreeSchema } from "../components/transitions_3d/GL_Approved_Batch2";
import { VG22NivoFunnelConvert, VG22NivoFunnelConvertSchema, VG31NivoGroupedBar, VG31NivoGroupedBarSchema, VG33NivoDivergingBar, VG33NivoDivergingBarSchema, VG04ImageLoupeZoom, VG04ImageLoupeZoomSchema, VG05ImageCropZoomIn, VG05ImageCropZoomInSchema, VG13ImageStatBadge, VG13ImageStatBadgeSchema, VG74PyramidLayers, VG74PyramidLayersSchema } from "../components/visual_charts/VG_Approved_Batch1";
import { VGBrollFullscreenDim, VGBrollFullscreenDimSchema, VGBrollRoundedCard, VGBrollRoundedCardSchema, VGBrollSplitCompare, VGBrollSplitCompareSchema, VGBrollMultiCutGrid, VGBrollMultiCutGridSchema, VGBrollFilmstripScroll, VGBrollFilmstripScrollSchema, VGBrollFocusWindow, VGBrollFocusWindowSchema } from "../components/visual_charts/VG_Broll_Batch2";
import { VGNonlinearCostCurve3D, VGNonlinearCostCurve3DSchema, VGOdometerZeroCounter, VGOdometerZeroCounterSchema, VGRankRaceBars, VGRankRaceBarsSchema, VGValueSplitBar100, VGValueSplitBar100Schema, VGAreaTrendPulse, VGAreaTrendPulseSchema, VGCeilingDualCurve, VGCeilingDualCurveSchema } from "../components/visual_charts/VG_Charts_Batch2";
import { VGPriceSlashTransform, VGPriceSlashTransformSchema, VGEntityRelationWeb, VGEntityRelationWebSchema, VGPipelineStepBar, VGPipelineStepBarSchema } from "../components/visual_charts/VG_Logic_Batch2";

export const ApprovedByCategory: React.FC = () => (
  <>
    <SfxComposition id="A01-MagicIPhoneShowcase" component={MagicIPhoneShowcase} schema={MagicIPhoneShowcaseSchema} defaultProps={MagicIPhoneShowcaseSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A03-MagicMarqueeWall" component={MagicMarqueeWall} schema={MagicMarqueeWallSchema} defaultProps={MagicMarqueeWallSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A04-MagicLensMagnifier" component={MagicLensMagnifier} schema={MagicLensMagnifierSchema} defaultProps={MagicLensMagnifierSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A06-MagicScrollVelocityBanner" component={M07ScrollVelocityBanner} schema={M07ScrollVelocityBannerSchema} defaultProps={M07ScrollVelocityBannerSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A15-AAStackedDataDeck" component={AA01StackedDataDeck} schema={AA01StackedDataDeckSchema} defaultProps={AA01StackedDataDeckSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A18-AACoverflow3DStage" component={AA05Coverflow3DStage} schema={AA05Coverflow3DStageSchema} defaultProps={AA05Coverflow3DStageSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A20-AAModeSwitchCardMorph" component={AA07ModeSwitchCardMorph} schema={AA07ModeSwitchCardMorphSchema} defaultProps={AA07ModeSwitchCardMorphSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A21-AASwissNestedLayers" component={AA12SwissNestedLayers} schema={AA12SwissNestedLayersSchema} defaultProps={AA12SwissNestedLayersSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A23-AANewspaperHeadlineSlam" component={AA14NewspaperHeadlineSlam} schema={AA14NewspaperHeadlineSlamSchema} defaultProps={AA14NewspaperHeadlineSlamSchema.parse({})} durationInFrames={96} fps={30} width={1080} height={1920} />
    <SfxComposition id="A24-AAEvidenceCorkboard" component={AA16EvidenceCorkboard} schema={AA16EvidenceCorkboardSchema} defaultProps={AA16EvidenceCorkboardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A25-AAPhoneLockNotifications" component={AA19PhoneLockNotifications} schema={AA19PhoneLockNotificationsSchema} defaultProps={AA19PhoneLockNotificationsSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A26-AAPhoneChatStampDrama" component={AA21PhoneChatStampDrama} schema={AA21PhoneChatStampDramaSchema} defaultProps={AA21PhoneChatStampDramaSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A27-AAPhoneLandscapeDash" component={AA22PhoneLandscapeDash} schema={AA22PhoneLandscapeDashSchema} defaultProps={AA22PhoneLandscapeDashSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A28-AASystemAlertCascade" component={AA24SystemAlertCascade} schema={AA24SystemAlertCascadeSchema} defaultProps={AA24SystemAlertCascadeSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A29-AAPacketLayerExplode" component={AA28PacketLayerExplode} schema={AA28PacketLayerExplodeSchema} defaultProps={AA28PacketLayerExplodeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A33-RBBounceCards" component={RB12BounceCards} schema={RB12BounceCardsSchema} defaultProps={RB12BounceCardsSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A35-AAReceiptCostBreakdown" component={AA33ReceiptCostBreakdown} schema={AA33ReceiptCostBreakdownSchema} defaultProps={AA33ReceiptCostBreakdownSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A37-AADocumentaryStatBar" component={AA52DocumentaryStatBar} schema={AA52DocumentaryStatBarSchema} defaultProps={AA52DocumentaryStatBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A39-RBStaggeredMenu" component={RB53StaggeredMenu} schema={RB53StaggeredMenuSchema} defaultProps={RB53StaggeredMenuSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A41-AAMultiScreenFlow" component={AA86MultiScreenFlow} schema={AA86MultiScreenFlowSchema} defaultProps={AA86MultiScreenFlowSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A43-AAParallaxWindowStack" component={AA91ParallaxWindowStack} schema={AA91ParallaxWindowStackSchema} defaultProps={AA91ParallaxWindowStackSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A44-AAPromptToOutputCard" component={AA104PromptToOutputCard} schema={AA104PromptToOutputCardSchema} defaultProps={AA104PromptToOutputCardSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A46-AAChecklistComparePro" component={AA115ChecklistComparePro} schema={AA115ChecklistCompareProSchema} defaultProps={AA115ChecklistCompareProSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A47-AASecurityShieldCheck" component={AA119SecurityShieldCheck} schema={AA119SecurityShieldCheckSchema} defaultProps={AA119SecurityShieldCheckSchema.parse({})} durationInFrames={100} fps={30} width={1080} height={1920} />
    <SfxComposition id="A52-AAIsometricStackCards" component={AA126IsometricStackCards} schema={AA126IsometricStackCardsSchema} defaultProps={AA126IsometricStackCardsSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A53-AAPerspectiveCardFan" component={AA128PerspectiveCardFan} schema={AA128PerspectiveCardFanSchema} defaultProps={AA128PerspectiveCardFanSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A54-AAKnowledgeGraphCluster" component={AA135KnowledgeGraphCluster} schema={AA135KnowledgeGraphClusterSchema} defaultProps={AA135KnowledgeGraphClusterSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A56-AAEditorialPullQuoteGrid" component={AA139EditorialPullQuoteGrid} schema={AA139EditorialPullQuoteGridSchema} defaultProps={AA139EditorialPullQuoteGridSchema.parse({})} durationInFrames={100} fps={30} width={1080} height={1920} />
    <SfxComposition id="A60-GSEditorialAuditStamp" component={GS17EditorialAuditStamp} schema={GS17EditorialAuditStampSchema} defaultProps={GS17EditorialAuditStampSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A61-GSMagnifyChartPeak" component={GS26MagnifyChartPeak} schema={GS26MagnifyChartPeakSchema} defaultProps={GS26MagnifyChartPeakSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A62-AAMindMapBranchGrow" component={AA164MindMapBranchGrow} schema={AA164MindMapBranchGrowSchema} defaultProps={AA164MindMapBranchGrowSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A69-GLCardDealFan" component={GL03CardDealFan} schema={GL03CardDealFanSchema} defaultProps={GL03CardDealFanSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A70-GLAccordionFoldReveal" component={GL04AccordionFoldReveal} schema={GL04AccordionFoldRevealSchema} defaultProps={GL04AccordionFoldRevealSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A72-GLComicPanelsGrid" component={GL06ComicPanelsGrid} schema={GL06ComicPanelsGridSchema} defaultProps={GL06ComicPanelsGridSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A74-GLDeviceMacBookPro" component={GL11DeviceMacBookPro} schema={GL11DeviceMacBookProSchema} defaultProps={GL11DeviceMacBookProSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A75-GLDeviceProDisplayXDR" component={GL12DeviceProDisplayXDR} schema={GL12DeviceProDisplayXDRSchema} defaultProps={GL12DeviceProDisplayXDRSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A76-GLDeviceIPhone14Pro" component={GL14DeviceIPhone14Pro} schema={GL14DeviceIPhone14ProSchema} defaultProps={GL14DeviceIPhone14ProSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A77-GLDeviceEcosystemTrio" component={GL17DeviceEcosystemTrio} schema={GL17DeviceEcosystemTrioSchema} defaultProps={GL17DeviceEcosystemTrioSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A80-GLOglHelixChain" component={GL26OglHelixChain} schema={GL26OglHelixChainSchema} defaultProps={GL26OglHelixChainSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A81-GLOglFlowmapRibbon" component={GL27OglFlowmapRibbon} schema={GL27OglFlowmapRibbonSchema} defaultProps={GL27OglFlowmapRibbonSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A85-GLLaptopPhonePair" component={GL58LaptopPhonePair} schema={GL58LaptopPhonePairSchema} defaultProps={GL58LaptopPhonePairSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A86-GLNotificationStackPhone" component={GL60NotificationStackPhone} schema={GL60NotificationStackPhoneSchema} defaultProps={GL60NotificationStackPhoneSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A88-GLOglShadowPillarStage" component={GL75OglShadowPillarStage} schema={GL75OglShadowPillarStageSchema} defaultProps={GL75OglShadowPillarStageSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A90-GLOglSceneGraphTree" component={GL83OglSceneGraphTree} schema={GL83OglSceneGraphTreeSchema} defaultProps={GL83OglSceneGraphTreeSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A93-DUTimelineDelivery" component={DU02TimelineDelivery} schema={DU02TimelineDeliverySchema} defaultProps={DU02TimelineDeliverySchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A94-DUBreadcrumbsPath" component={DU03BreadcrumbsPath} schema={DU03BreadcrumbsPathSchema} defaultProps={DU03BreadcrumbsPathSchema.parse({})} durationInFrames={95} fps={30} width={1080} height={1920} />
    <SfxComposition id="A95-DUNavbarCommandHeader" component={DU06NavbarCommandHeader} schema={DU06NavbarCommandHeaderSchema} defaultProps={DU06NavbarCommandHeaderSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A98-DUListDeliverables" component={DU20ListDeliverables} schema={DU20ListDeliverablesSchema} defaultProps={DU20ListDeliverablesSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A99-DUChatConsultFlow" component={DU31ChatConsultFlow} schema={DU31ChatConsultFlowSchema} defaultProps={DU31ChatConsultFlowSchema.parse({})} durationInFrames={115} fps={30} width={1080} height={1920} />
    <SfxComposition id="A100-TMChatHeadsChain" component={TM31ChatHeadsChain} schema={TM31ChatHeadsChainSchema} defaultProps={TM31ChatHeadsChainSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A101-TMElasticBarComparison" component={TM57ElasticBarComparison} schema={TM57ElasticBarComparisonSchema} defaultProps={TM57ElasticBarComparisonSchema.parse({})} durationInFrames={100} fps={30} width={1080} height={1920} />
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
    <SfxComposition id="A104-VGImageLoupeZoom" component={VG04ImageLoupeZoom} schema={VG04ImageLoupeZoomSchema} defaultProps={VG04ImageLoupeZoomSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A105-VGImageCropZoomIn" component={VG05ImageCropZoomIn} schema={VG05ImageCropZoomInSchema} defaultProps={VG05ImageCropZoomInSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A107-VGNivoFunnelConvert" component={VG22NivoFunnelConvert} schema={VG22NivoFunnelConvertSchema} defaultProps={VG22NivoFunnelConvertSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A108-VGNivoGroupedBar" component={VG31NivoGroupedBar} schema={VG31NivoGroupedBarSchema} defaultProps={VG31NivoGroupedBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A109-VGNivoDivergingBar" component={VG33NivoDivergingBar} schema={VG33NivoDivergingBarSchema} defaultProps={VG33NivoDivergingBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A111-VGBrollFullscreenDim" component={VGBrollFullscreenDim} schema={VGBrollFullscreenDimSchema} defaultProps={VGBrollFullscreenDimSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A113-VGBrollSplitCompare" component={VGBrollSplitCompare} schema={VGBrollSplitCompareSchema} defaultProps={VGBrollSplitCompareSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A114-VGBrollMultiCutGrid" component={VGBrollMultiCutGrid} schema={VGBrollMultiCutGridSchema} defaultProps={VGBrollMultiCutGridSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A115-VGBrollFilmstripScroll" component={VGBrollFilmstripScroll} schema={VGBrollFilmstripScrollSchema} defaultProps={VGBrollFilmstripScrollSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A117-VGCeilingDualCurve" component={VGCeilingDualCurve} schema={VGCeilingDualCurveSchema} defaultProps={VGCeilingDualCurveSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A118-VGNonlinearCostCurve3D" component={VGNonlinearCostCurve3D} schema={VGNonlinearCostCurve3DSchema} defaultProps={VGNonlinearCostCurve3DSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A120-VGRankRaceBars" component={VGRankRaceBars} schema={VGRankRaceBarsSchema} defaultProps={VGRankRaceBarsSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A121-VGValueSplitBar100" component={VGValueSplitBar100} schema={VGValueSplitBar100Schema} defaultProps={VGValueSplitBar100Schema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A122-VGAreaTrendPulse" component={VGAreaTrendPulse} schema={VGAreaTrendPulseSchema} defaultProps={VGAreaTrendPulseSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A126-VGEntityRelationWeb" component={VGEntityRelationWeb} schema={VGEntityRelationWebSchema} defaultProps={VGEntityRelationWebSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A128-VGPipelineStepBar" component={VGPipelineStepBar} schema={VGPipelineStepBarSchema} defaultProps={VGPipelineStepBarSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A130-ProChinaRouteMap" component={ProChinaRouteMap} schema={ProChinaRouteMapSchema} defaultProps={ProChinaRouteMapSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A131-ProChinaRegionalHeat" component={ProChinaRegionalHeat} schema={ProChinaRegionalHeatSchema} defaultProps={ProChinaRegionalHeatSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A132-ProDonutBreakdown" component={ProDonutBreakdown} schema={ProDonutBreakdownSchema} defaultProps={ProDonutBreakdownSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A133-ProStackedCostBar" component={ProStackedCostBar} schema={ProStackedCostBarSchema} defaultProps={ProStackedCostBarSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A134-ProTremorKpiGrid" component={ProTremorKpiGrid} schema={ProTremorKpiGridSchema} defaultProps={ProTremorKpiGridSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A135-ProOrderFunnelDashboard" component={ProOrderFunnelDashboard} schema={ProOrderFunnelDashboardSchema} defaultProps={ProOrderFunnelDashboardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A136-ProTaxSocialCompareUI" component={ProTaxSocialCompareUI} schema={ProTaxSocialCompareUISchema} defaultProps={ProTaxSocialCompareUISchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A137-ProEquityPenetrationGraph" component={ProEquityPenetrationGraph} schema={ProEquityPenetrationGraphSchema} defaultProps={ProEquityPenetrationGraphSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A138-ProTaxCostCalculator" component={ProTaxCostCalculator} schema={ProTaxCostCalculatorSchema} defaultProps={ProTaxCostCalculatorSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A139-ProOfficialInvoiceCard" component={ProOfficialInvoiceCard} schema={ProOfficialInvoiceCardSchema} defaultProps={ProOfficialInvoiceCardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A140-ProWeChatDealThread" component={ProWeChatDealThread} schema={ProWeChatDealThreadSchema} defaultProps={ProWeChatDealThreadSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A141-ProMilestoneGantt" component={ProMilestoneGantt} schema={ProMilestoneGanttSchema} defaultProps={ProMilestoneGanttSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A07-MagicTweetCardProof" component={MagicTweetCardProof} schema={MagicTweetCardProofSchema} defaultProps={MagicTweetCardProofSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A11-MagicHeroVideoDialog" component={MagicHeroVideoDialog} schema={MagicHeroVideoDialogSchema} defaultProps={MagicHeroVideoDialogSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A13-MagicPointerClickGuide" component={MagicPointerClickGuide} schema={MagicPointerClickGuideSchema} defaultProps={MagicPointerClickGuideSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A14-MagicPulsatingCTARing" component={MagicPulsatingCTARing} schema={MagicPulsatingCTARingSchema} defaultProps={MagicPulsatingCTARingSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A30-AAScholarNotebookCard" component={AA29ScholarNotebookCard} schema={AA29ScholarNotebookCardSchema} defaultProps={AA29ScholarNotebookCardSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A42-RBFerrofluidCore" component={RB67FerrofluidCore} schema={RB67FerrofluidCoreSchema} defaultProps={RB67FerrofluidCoreSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A45-AAInvoicePaymentPaid" component={AA106InvoicePaymentPaid} schema={AA106InvoicePaymentPaidSchema} defaultProps={AA106InvoicePaymentPaidSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A49-RBCallChip" component={RB99CallChip} schema={RB99CallChipSchema} defaultProps={RB99CallChipSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A50-RBLatticeLoader" component={RB115LatticeLoader} schema={RB115LatticeLoaderSchema} defaultProps={RB115LatticeLoaderSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A51-AABankWireTransferCard" component={AA121BankWireTransferCard} schema={AA121BankWireTransferCardSchema} defaultProps={AA121BankWireTransferCardSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A57-AAPatentCertShowcase" component={AA140PatentCertShowcase} schema={AA140PatentCertShowcaseSchema} defaultProps={AA140PatentCertShowcaseSchema.parse({})} durationInFrames={100} fps={30} width={1080} height={1920} />
    <SfxComposition id="A65-GSFloatSparklineRibbon" component={GS72FloatSparklineRibbon} schema={GS72FloatSparklineRibbonSchema} defaultProps={GS72FloatSparklineRibbonSchema.parse({})} durationInFrames={90} fps={30} width={1080} height={1920} />
    <SfxComposition id="A84-GLPolaroidSnapshot" component={GL38PolaroidSnapshot} schema={GL38PolaroidSnapshotSchema} defaultProps={GL38PolaroidSnapshotSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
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
    <SfxComposition id="A106-VGImageStatBadge" component={VG13ImageStatBadge} schema={VG13ImageStatBadgeSchema} defaultProps={VG13ImageStatBadgeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A110-VGPyramidLayers" component={VG74PyramidLayers} schema={VG74PyramidLayersSchema} defaultProps={VG74PyramidLayersSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A112-VGBrollRoundedCard" component={VGBrollRoundedCard} schema={VGBrollRoundedCardSchema} defaultProps={VGBrollRoundedCardSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A116-VGBrollFocusWindow" component={VGBrollFocusWindow} schema={VGBrollFocusWindowSchema} defaultProps={VGBrollFocusWindowSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A124-VGPriceSlashTransform" component={VGPriceSlashTransform} schema={VGPriceSlashTransformSchema} defaultProps={VGPriceSlashTransformSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
  </>
);
