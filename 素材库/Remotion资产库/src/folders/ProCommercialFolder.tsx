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
  ProEquityPenetrationGraph,
  ProEquityPenetrationGraphSchema,
} from "../components/pro_commercial/ProSystemUI";
import {
  ProOfficialInvoiceCard,
  ProOfficialInvoiceCardSchema,
  ProMilestoneGantt,
  ProMilestoneGanttSchema,
} from "../components/pro_commercial/ProFinanceOps";

export const ProCommercialApprovedItems: React.FC = () => (
  <>
    <SfxComposition id="A139-ProOfficialInvoiceCard" component={ProOfficialInvoiceCard} schema={ProOfficialInvoiceCardSchema} defaultProps={ProOfficialInvoiceCardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
  </>
);

export const ProCommercialFolder: React.FC = () => null;
