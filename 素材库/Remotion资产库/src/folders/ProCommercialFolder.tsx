import React from "react";
import { SfxComposition } from "../utils/SfxComposition";
import {
  ProChinaRouteMap,
  ProChinaRouteMapSchema,
  ProChinaRegionalHeat,
  ProChinaRegionalHeatSchema,
} from "../components/pro_commercial/ProMaps";
import {
  ProDonutBreakdown,
  ProDonutBreakdownSchema,
  ProStackedCostBar,
  ProStackedCostBarSchema,
} from "../components/pro_commercial/ProBizCharts";
import {
  ProTremorKpiGrid,
  ProTremorKpiGridSchema,
  ProOrderFunnelDashboard,
  ProOrderFunnelDashboardSchema,
} from "../components/pro_commercial/ProDashboards";
import {
  ProTaxSocialCompareUI,
  ProTaxSocialCompareUISchema,
  ProEquityPenetrationGraph,
  ProEquityPenetrationGraphSchema,
  ProWeChatDealThread,
  ProWeChatDealThreadSchema,
} from "../components/pro_commercial/ProSystemUI";
import {
  ProTaxCostCalculator,
  ProTaxCostCalculatorSchema,
  ProOfficialInvoiceCard,
  ProOfficialInvoiceCardSchema,
  ProMilestoneGantt,
  ProMilestoneGanttSchema,
} from "../components/pro_commercial/ProFinanceOps";

export const ProCommercialApprovedItems: React.FC = () => (
  <>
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
  </>
);

export const ProCommercialFolder: React.FC = () => null;
