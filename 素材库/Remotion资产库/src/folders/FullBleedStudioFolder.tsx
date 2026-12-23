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

/**
 * 全屏演播室大屏分类（full_bleed · 共 20 款）。
 * - 完全独立于现有正式组件与 registry.json，零侵入、零命名冲突。
 * - 所有 21 款直接扁平排布在 00-FullBleed-Studio 下，无需子目录切换。
 */
export const FullBleedStudioFolder: React.FC = () => (
  <Folder name="00-FullBleed-Studio">
    {/* 折线 / 曲线 / 趋势 */}
    <SfxComposition id="FB-A122-AreaTrendPulse" component={FB_A122_AreaTrendPulse} schema={FB_A122_AreaTrendPulseSchema} defaultProps={FB_A122_AreaTrendPulseSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A117-CeilingDualCurve" component={FB_A117_CeilingDualCurve} schema={FB_A117_CeilingDualCurveSchema} defaultProps={FB_A117_CeilingDualCurveSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A118-NonlinearCostCurve" component={FB_A118_NonlinearCostCurve} schema={FB_A118_NonlinearCostCurveSchema} defaultProps={FB_A118_NonlinearCostCurveSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A61-MagnifyChartPeak" component={FB_A61_MagnifyChartPeak} schema={FB_A61_MagnifyChartPeakSchema} defaultProps={FB_A61_MagnifyChartPeakSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 柱图 / 对比 / 结构 */}
    <SfxComposition id="FB-A108-GroupedBar" component={FB_A108_GroupedBar} schema={FB_A108_GroupedBarSchema} defaultProps={FB_A108_GroupedBarSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A133-StackedCostBar" component={FB_A133_StackedCostBar} schema={FB_A133_StackedCostBarSchema} defaultProps={FB_A133_StackedCostBarSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A103-GrowthBars" component={FB_A103_GrowthBars} schema={FB_A103_GrowthBarsSchema} defaultProps={FB_A103_GrowthBarsSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A160-GrowthBarTrend" component={FB_A160_GrowthBarTrend} schema={FB_A160_GrowthBarTrendSchema} defaultProps={FB_A160_GrowthBarTrendSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 占比 / 漏斗 / 仪表盘 / 点阵 */}
    <SfxComposition id="FB-A132-DonutBreakdown" component={FB_A132_DonutBreakdown} schema={FB_A132_DonutBreakdownSchema} defaultProps={FB_A132_DonutBreakdownSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A107-FunnelConvert" component={FB_A107_FunnelConvert} schema={FB_A107_FunnelConvertSchema} defaultProps={FB_A107_FunnelConvertSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A134-TremorKpiGrid" component={FB_A134_TremorKpiGrid} schema={FB_A134_TremorKpiGridSchema} defaultProps={FB_A134_TremorKpiGridSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A135-OrderFunnelDashboard" component={FB_A135_OrderFunnelDashboard} schema={FB_A135_OrderFunnelDashboardSchema} defaultProps={FB_A135_OrderFunnelDashboardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A159-MultiRowWaffleStack" component={FB_A159_MultiRowWaffleStack} schema={FB_A159_MultiRowWaffleStackSchema} defaultProps={FB_A159_MultiRowWaffleStackSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A161-ThreeColWaffleBoard" component={FB_A161_ThreeColWaffleBoard} schema={FB_A161_ThreeColWaffleBoardSchema} defaultProps={FB_A161_ThreeColWaffleBoardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A156-DualClassEquityPie" component={FB_A156_DualClassEquityPie} schema={FB_A156_DualClassEquityPieSchema} defaultProps={FB_A156_DualClassEquityPieSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 地图 / 拓扑 / 甘特时间线 */}
    <SfxComposition id="FB-A130-ChinaRouteMap" component={FB_A130_ChinaRouteMap} schema={FB_A130_ChinaRouteMapSchema} defaultProps={FB_A130_ChinaRouteMapSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A131-ChinaRegionalHeat" component={FB_A131_ChinaRegionalHeat} schema={FB_A131_ChinaRegionalHeatSchema} defaultProps={FB_A131_ChinaRegionalHeatSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A137-EquityPenetrationGraph" component={FB_A137_EquityPenetrationGraph} schema={FB_A137_EquityPenetrationGraphSchema} defaultProps={FB_A137_EquityPenetrationGraphSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A141-MilestoneGantt" component={FB_A141_MilestoneGantt} schema={FB_A141_MilestoneGanttSchema} defaultProps={FB_A141_MilestoneGanttSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="FB-A157-CapitalHubNetwork" component={FB_A157_CapitalHubNetwork} schema={FB_A157_CapitalHubNetworkSchema} defaultProps={FB_A157_CapitalHubNetworkSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
  </Folder>
);
