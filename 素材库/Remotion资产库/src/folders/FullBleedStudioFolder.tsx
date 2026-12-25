import React from "react";
import { Folder } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  FB_A108_GroupedBar,
  FB_A108_GroupedBarSchema,
  FB_A122_AreaTrendPulse,
  FB_A122_AreaTrendPulseSchema,
} from "../components/full_bleed/FB_PrototypeBatch";
import {
  FB_A103_GrowthBars,
  FB_A103_GrowthBarsSchema,
  FB_A117_CeilingDualCurve,
  FB_A117_CeilingDualCurveSchema,
  FB_A118_NonlinearCostCurve,
  FB_A118_NonlinearCostCurveSchema,
  FB_A133_StackedCostBar,
  FB_A133_StackedCostBarSchema,
  FB_A160_GrowthBarTrend,
  FB_A160_GrowthBarTrendSchema,
  FB_A61_MagnifyChartPeak,
  FB_A61_MagnifyChartPeakSchema,
} from "../components/full_bleed/FB_Tier1_Charts";
import {
  FB_A107_FunnelConvert,
  FB_A107_FunnelConvertSchema,
  FB_A132_DonutBreakdown,
  FB_A132_DonutBreakdownSchema,
  FB_A134_TremorKpiGrid,
  FB_A134_TremorKpiGridSchema,
  FB_A135_OrderFunnelDashboard,
  FB_A135_OrderFunnelDashboardSchema,
  FB_A156_DualClassEquityPie,
  FB_A156_DualClassEquityPieSchema,
  FB_A159_MultiRowWaffleStack,
  FB_A159_MultiRowWaffleStackSchema,
  FB_A161_ThreeColWaffleBoard,
  FB_A161_ThreeColWaffleBoardSchema,
} from "../components/full_bleed/FB_Tier2_Data";
import {
  FB_A130_ChinaRouteMap,
  FB_A130_ChinaRouteMapSchema,
  FB_A131_ChinaRegionalHeat,
  FB_A131_ChinaRegionalHeatSchema,
  FB_A137_EquityPenetrationGraph,
  FB_A137_EquityPenetrationGraphSchema,
  FB_A141_MilestoneGantt,
  FB_A141_MilestoneGanttSchema,
  FB_A157_CapitalHubNetwork,
  FB_A157_CapitalHubNetworkSchema,
} from "../components/full_bleed/FB_Tier3_MapTopo";
import { makeFullBleedComponent } from "../components/full_bleed/FB_Adapter";

// Batch2 已过审（15 款）
import { AA01StackedDataDeck, AA01StackedDataDeckSchema } from "../components/ai_animation/AA01StackedDataDeck";
import { AA05Coverflow3DStage, AA05Coverflow3DStageSchema } from "../components/ai_animation/AA05Coverflow3DStage";
import { AA12SwissNestedLayers, AA12SwissNestedLayersSchema } from "../components/ai_animation/AA12SwissNestedLayers";
import { AA16EvidenceCorkboard, AA16EvidenceCorkboardSchema } from "../components/ai_animation/AA16EvidenceCorkboard";
import { AA19PhoneLockNotifications, AA19PhoneLockNotificationsSchema } from "../components/ai_animation/AA19PhoneLockNotifications";
import { AA91ParallaxWindowStack, AA91ParallaxWindowStackSchema } from "../components/ai_animation/AA_Approved_Batch4";
import {
  AA135KnowledgeGraphCluster,
  AA135KnowledgeGraphClusterSchema,
  AA164MindMapBranchGrow,
  AA164MindMapBranchGrowSchema,
} from "../components/ai_animation/AA_Approved_Batch5";
import { DU06NavbarCommandHeader, DU06NavbarCommandHeaderSchema } from "../components/daisyui/DU_Approved_Batch1";
import { GL03CardDealFan, GL03CardDealFanSchema } from "../components/transitions_3d/GL_Approved_Batch1";
import {
  FTP04_LineFocusArrow,
  FTP04_LineFocusArrowSchema,
  FTP16_CountToBranches,
  FTP16_CountToBranchesSchema,
} from "../components/fredtalk_pro/FTPro_Approved_Batch1";
import { VGDocHighlightZoom, VGDocHighlightZoomSchema } from "../components/visual_charts/VG_Pro_Upgrade_Batch";
import {
  WDNestedDealBubbles,
  WDNestedDealBubblesSchema,
  WDDebtEquitySplitMatrix,
  WDDebtEquitySplitMatrixSchema,
} from "../components/warner_deal/WD_Approved_Batch1";

// Batch3 已过审（10 款）
import { PX44LottieGearInterlock, PX44LottieGearInterlockSchema } from "../components/pixi_lottie/PX_Approved_Batch1";
import { ProOfficialInvoiceCard, ProOfficialInvoiceCardSchema } from "../components/pro_commercial/ProFinanceOps";
import {
  GL11DeviceMacBookPro,
  GL11DeviceMacBookProSchema,
  GL12DeviceProDisplayXDR,
  GL12DeviceProDisplayXDRSchema,
  GL14DeviceIPhone14Pro,
  GL14DeviceIPhone14ProSchema,
  GL17DeviceEcosystemTrio,
  GL17DeviceEcosystemTrioSchema,
  GL28OglHologramBarTower,
  GL28OglHologramBarTowerSchema,
} from "../components/transitions_3d/GL_Approved_Batch1";
import {
  GL58LaptopPhonePair,
  GL58LaptopPhonePairSchema,
  GL60NotificationStackPhone,
  GL60NotificationStackPhoneSchema,
} from "../components/transitions_3d/GL_Approved_Batch2";
import { VGValueSplitBar100, VGValueSplitBar100Schema } from "../components/visual_charts/VG_Charts_Batch2";
import { LS17_BrandGrowthBars, LS17_BrandGrowthBarsSchema } from "../components/linshow/LS_Batch3_DataAndEditorial";
import { NV01_StockEventChart3D, NV01_StockEventChart3DSchema } from "../components/nvidia_editorial/NvidiaEditorial";
import { NV04_PressReaderCallout, NV04_PressReaderCalloutSchema } from "../components/nvidia_editorial/NvidiaEditorialBatch2";
import {
  NV12_StockRangeDrawdown,
  NV12_StockRangeDrawdownSchema,
  NV14_StockMultiPinSequence,
  NV14_StockMultiPinSequenceSchema,
} from "../components/nvidia_editorial/NV3D_Part1_StockAndEvents";
import {
  NV19_PressHeroScroll,
  NV19_PressHeroScrollSchema,
} from "../components/nvidia_editorial/NV3D_Part2_DealsAndPress";
import {
  NV24_SplitSpeakerQuote,
  NV24_SplitSpeakerQuoteSchema,
} from "../components/nvidia_editorial/NV3D_Part3_MediaAndStatements";

// Batch2 适配器（15 款）
const FB_A18 = makeFullBleedComponent(AA05Coverflow3DStage, AA05Coverflow3DStageSchema, "yaw_swing_lr", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A21 = makeFullBleedComponent(AA12SwissNestedLayers, AA12SwissNestedLayersSchema, "top_pullback", { defaultTilt: 0.85, contentScale: 1.02 });
const FB_A24 = makeFullBleedComponent(AA16EvidenceCorkboard, AA16EvidenceCorkboardSchema, "diag_tl_drop", { defaultTilt: 0.78, contentScale: 1.0 });
const FB_A69 = makeFullBleedComponent(GL03CardDealFan, GL03CardDealFanSchema, "diag_br_sweep", { defaultTilt: 0.7, contentScale: 1.02 });
const FB_A95 = makeFullBleedComponent(DU06NavbarCommandHeader, DU06NavbarCommandHeaderSchema, "bottom_rise", { defaultTilt: 0.8, contentScale: 1.03 });
const FB_A142 = makeFullBleedComponent(FTP04_LineFocusArrow, FTP04_LineFocusArrowSchema, "left_dolly", { defaultTilt: 0.8, contentScale: 1.02 });
const FB_A143 = makeFullBleedComponent(FTP16_CountToBranches, FTP16_CountToBranchesSchema, "diag_tr_glide", { defaultTilt: 0.82, contentScale: 1.02 });
const FB_A155 = makeFullBleedComponent(WDNestedDealBubbles, WDNestedDealBubblesSchema, "diag_bl_push", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A158 = makeFullBleedComponent(WDDebtEquitySplitMatrix, WDDebtEquitySplitMatrixSchema, "diag_tl_drop", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A15 = makeFullBleedComponent(AA01StackedDataDeck, AA01StackedDataDeckSchema, "left_dolly", { defaultTilt: 0.85, contentScale: 1.02 });
const FB_A54 = makeFullBleedComponent(AA135KnowledgeGraphCluster, AA135KnowledgeGraphClusterSchema, "diag_tr_glide", { defaultTilt: 0.82, contentScale: 1.02 });
const FB_A62 = makeFullBleedComponent(AA164MindMapBranchGrow, AA164MindMapBranchGrowSchema, "diag_bl_push", { defaultTilt: 0.82, contentScale: 1.02 });
const FB_A25 = makeFullBleedComponent(AA19PhoneLockNotifications, AA19PhoneLockNotificationsSchema, "diag_br_sweep", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A43 = makeFullBleedComponent(AA91ParallaxWindowStack, AA91ParallaxWindowStackSchema, "yaw_swing_rl", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A151 = makeFullBleedComponent(VGDocHighlightZoom, VGDocHighlightZoomSchema, "diag_tl_drop", { defaultTilt: 0.72, contentScale: 1.0, defaultSource: "来源：公开政策 / 法规原文摘录" });

// Batch3 适配器（10 款）
const FB_A102 = makeFullBleedComponent(PX44LottieGearInterlock, PX44LottieGearInterlockSchema, "yaw_swing_rl", { defaultTilt: 0.7, contentScale: 1.02 });
const FB_A139 = makeFullBleedComponent(ProOfficialInvoiceCard, ProOfficialInvoiceCardSchema, "left_dolly", { defaultTilt: 0.72, contentScale: 1.02 });
const FB_A74 = makeFullBleedComponent(GL11DeviceMacBookPro, GL11DeviceMacBookProSchema, "left_dolly", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A75 = makeFullBleedComponent(GL12DeviceProDisplayXDR, GL12DeviceProDisplayXDRSchema, "right_dolly", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A76 = makeFullBleedComponent(GL14DeviceIPhone14Pro, GL14DeviceIPhone14ProSchema, "yaw_swing_rl", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A77 = makeFullBleedComponent(GL17DeviceEcosystemTrio, GL17DeviceEcosystemTrioSchema, "top_pullback", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A82 = makeFullBleedComponent(GL28OglHologramBarTower, GL28OglHologramBarTowerSchema, "diag_bl_push", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A85 = makeFullBleedComponent(GL58LaptopPhonePair, GL58LaptopPhonePairSchema, "yaw_swing_lr", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A86 = makeFullBleedComponent(GL60NotificationStackPhone, GL60NotificationStackPhoneSchema, "bottom_rise", { defaultTilt: 0.35, contentScale: 1.02 });
const FB_A121 = makeFullBleedComponent(VGValueSplitBar100, VGValueSplitBar100Schema, "diag_br_sweep", { defaultTilt: 0.78, contentScale: 1.02 });

/**
 * 全屏演播室大屏正式合集（full_bleed · 共 52 款）。
 * - 原有 45 款 + 新过审 7 款（FB-A162 ～ FB-A168），全部扁平排布在 00-FullBleed-Studio 下。
 */
export const FullBleedStudioFolder: React.FC = () => (
  <Folder name="00-FullBleed-Studio">
    {/* 一、折线 / 曲线 / 趋势（4 款） */}
    <SfxComposition id="FB-A122-AreaTrendPulse" component={FB_A122_AreaTrendPulse} schema={FB_A122_AreaTrendPulseSchema} defaultProps={FB_A122_AreaTrendPulseSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A117-CeilingDualCurve" component={FB_A117_CeilingDualCurve} schema={FB_A117_CeilingDualCurveSchema} defaultProps={FB_A117_CeilingDualCurveSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A118-NonlinearCostCurve" component={FB_A118_NonlinearCostCurve} schema={FB_A118_NonlinearCostCurveSchema} defaultProps={FB_A118_NonlinearCostCurveSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A61-MagnifyChartPeak" component={FB_A61_MagnifyChartPeak} schema={FB_A61_MagnifyChartPeakSchema} defaultProps={FB_A61_MagnifyChartPeakSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A163-StockEventChart3D" component={NV01_StockEventChart3D} schema={NV01_StockEventChart3DSchema} defaultProps={NV01_StockEventChart3DSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A165-StockRangeDrawdown3D" component={NV12_StockRangeDrawdown} schema={NV12_StockRangeDrawdownSchema} defaultProps={NV12_StockRangeDrawdownSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A166-StockMultiPin3D" component={NV14_StockMultiPinSequence} schema={NV14_StockMultiPinSequenceSchema} defaultProps={NV14_StockMultiPinSequenceSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 二、柱图 / 对比 / 结构（6 款） */}
    <SfxComposition id="FB-A108-GroupedBar" component={FB_A108_GroupedBar} schema={FB_A108_GroupedBarSchema} defaultProps={FB_A108_GroupedBarSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A133-StackedCostBar" component={FB_A133_StackedCostBar} schema={FB_A133_StackedCostBarSchema} defaultProps={FB_A133_StackedCostBarSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A103-GrowthBars" component={FB_A103_GrowthBars} schema={FB_A103_GrowthBarsSchema} defaultProps={FB_A103_GrowthBarsSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A160-GrowthBarTrend" component={FB_A160_GrowthBarTrend} schema={FB_A160_GrowthBarTrendSchema} defaultProps={FB_A160_GrowthBarTrendSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A121-VGValueSplitBar100" component={FB_A121.Comp} schema={FB_A121.Schema} defaultProps={FB_A121.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A82-GLOglHologramBarTower" component={FB_A82.Comp} schema={FB_A82.Schema} defaultProps={FB_A82.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A162-BrandGrowthBars" component={LS17_BrandGrowthBars} schema={LS17_BrandGrowthBarsSchema} defaultProps={LS17_BrandGrowthBarsSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 三、占比 / 漏斗 / 仪表盘 / 点阵（7 款） */}
    <SfxComposition id="FB-A132-DonutBreakdown" component={FB_A132_DonutBreakdown} schema={FB_A132_DonutBreakdownSchema} defaultProps={FB_A132_DonutBreakdownSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A107-FunnelConvert" component={FB_A107_FunnelConvert} schema={FB_A107_FunnelConvertSchema} defaultProps={FB_A107_FunnelConvertSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A134-TremorKpiGrid" component={FB_A134_TremorKpiGrid} schema={FB_A134_TremorKpiGridSchema} defaultProps={FB_A134_TremorKpiGridSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A135-OrderFunnelDashboard" component={FB_A135_OrderFunnelDashboard} schema={FB_A135_OrderFunnelDashboardSchema} defaultProps={FB_A135_OrderFunnelDashboardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A159-MultiRowWaffleStack" component={FB_A159_MultiRowWaffleStack} schema={FB_A159_MultiRowWaffleStackSchema} defaultProps={FB_A159_MultiRowWaffleStackSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A161-ThreeColWaffleBoard" component={FB_A161_ThreeColWaffleBoard} schema={FB_A161_ThreeColWaffleBoardSchema} defaultProps={FB_A161_ThreeColWaffleBoardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A156-DualClassEquityPie" component={FB_A156_DualClassEquityPie} schema={FB_A156_DualClassEquityPieSchema} defaultProps={FB_A156_DualClassEquityPieSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 四、地图 / 拓扑 / 甘特时间线（7 款） */}
    <SfxComposition id="FB-A130-ChinaRouteMap" component={FB_A130_ChinaRouteMap} schema={FB_A130_ChinaRouteMapSchema} defaultProps={FB_A130_ChinaRouteMapSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A131-ChinaRegionalHeat" component={FB_A131_ChinaRegionalHeat} schema={FB_A131_ChinaRegionalHeatSchema} defaultProps={FB_A131_ChinaRegionalHeatSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A137-EquityPenetrationGraph" component={FB_A137_EquityPenetrationGraph} schema={FB_A137_EquityPenetrationGraphSchema} defaultProps={FB_A137_EquityPenetrationGraphSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A141-MilestoneGantt" component={FB_A141_MilestoneGantt} schema={FB_A141_MilestoneGanttSchema} defaultProps={FB_A141_MilestoneGanttSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A157-CapitalHubNetwork" component={FB_A157_CapitalHubNetwork} schema={FB_A157_CapitalHubNetworkSchema} defaultProps={FB_A157_CapitalHubNetworkSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A54-AAKnowledgeGraphCluster" component={FB_A54.Comp} schema={FB_A54.Schema} defaultProps={FB_A54.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A62-AAMindMapBranchGrow" component={FB_A62.Comp} schema={FB_A62.Schema} defaultProps={FB_A62.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 五、解释 / 结构拆解 / 体量对比（12 款） */}
    <SfxComposition id="FB-A15-AAStackedDataDeck" component={FB_A15.Comp} schema={FB_A15.Schema} defaultProps={FB_A15.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A18-AACoverflow3DStage" component={FB_A18.Comp} schema={FB_A18.Schema} defaultProps={FB_A18.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A21-AASwissNestedLayers" component={FB_A21.Comp} schema={FB_A21.Schema} defaultProps={FB_A21.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A24-AAEvidenceCorkboard" component={FB_A24.Comp} schema={FB_A24.Schema} defaultProps={FB_A24.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A69-GLCardDealFan" component={FB_A69.Comp} schema={FB_A69.Schema} defaultProps={FB_A69.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A95-DUNavbarCommandHeader" component={FB_A95.Comp} schema={FB_A95.Schema} defaultProps={FB_A95.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A102-PXLottieGearInterlock" component={FB_A102.Comp} schema={FB_A102.Schema} defaultProps={FB_A102.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A142-FTLineFocusArrow" component={FB_A142.Comp} schema={FB_A142.Schema} defaultProps={FB_A142.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A143-FTCountToBranches" component={FB_A143.Comp} schema={FB_A143.Schema} defaultProps={FB_A143.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A155-WDNestedDealBubbles" component={FB_A155.Comp} schema={FB_A155.Schema} defaultProps={FB_A155.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A158-WDDebtEquitySplitMatrix" component={FB_A158.Comp} schema={FB_A158.Schema} defaultProps={FB_A158.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A139-ProOfficialInvoiceCard" component={FB_A139.Comp} schema={FB_A139.Schema} defaultProps={FB_A139.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 六、设备界面 / 窗口 / 原文证据（9 款） */}
    <SfxComposition id="FB-A25-AAPhoneLockNotifications" component={FB_A25.Comp} schema={FB_A25.Schema} defaultProps={FB_A25.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A43-AAParallaxWindowStack" component={FB_A43.Comp} schema={FB_A43.Schema} defaultProps={FB_A43.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A74-GLDeviceMacBookPro" component={FB_A74.Comp} schema={FB_A74.Schema} defaultProps={FB_A74.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A75-GLDeviceProDisplayXDR" component={FB_A75.Comp} schema={FB_A75.Schema} defaultProps={FB_A75.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A76-GLDeviceIPhone14Pro" component={FB_A76.Comp} schema={FB_A76.Schema} defaultProps={FB_A76.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A77-GLDeviceEcosystemTrio" component={FB_A77.Comp} schema={FB_A77.Schema} defaultProps={FB_A77.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A85-GLLaptopPhonePair" component={FB_A85.Comp} schema={FB_A85.Schema} defaultProps={FB_A85.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A86-GLNotificationStackPhone" component={FB_A86.Comp} schema={FB_A86.Schema} defaultProps={FB_A86.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A151-VGDocHighlightZoom" component={FB_A151.Comp} schema={FB_A151.Schema} defaultProps={FB_A151.Schema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A164-PressReaderCallout" component={NV04_PressReaderCallout} schema={NV04_PressReaderCalloutSchema} defaultProps={NV04_PressReaderCalloutSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A167-PressHeroScroll3D" component={NV19_PressHeroScroll} schema={NV19_PressHeroScrollSchema} defaultProps={NV19_PressHeroScrollSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A168-SpeakerQuote3D" component={NV24_SplitSpeakerQuote} schema={NV24_SplitSpeakerQuoteSchema} defaultProps={NV24_SplitSpeakerQuoteSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
  </Folder>
);
