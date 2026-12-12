import React from "react";
import { Composition } from "remotion";
import {
  RB02SplitFlapText,
  RB02SplitFlapTextSchema,
  RB12BounceCards,
  RB12BounceCardsSchema,
  RB17MechanicalCounter,
  RB17MechanicalCounterSchema,
} from "../components/react_bits/RB_Approved_Batch1";
import {
  RB39TextPressure,
  RB39TextPressureSchema,
  RB53StaggeredMenu,
  RB53StaggeredMenuSchema,
  RB54ClickSparkBurst,
  RB54ClickSparkBurstSchema,
} from "../components/react_bits/RB_Approved_Batch2";
import {
  RB67FerrofluidCore,
  RB67FerrofluidCoreSchema,
} from "../components/react_bits/RB_Approved_Batch3";
import {
  RB93SloshGauge,
  RB93SloshGaugeSchema,
  RB99CallChip,
  RB99CallChipSchema,
  RB115LatticeLoader,
  RB115LatticeLoaderSchema,
} from "../components/react_bits/RB_Approved_Batch4";

export const ReactBitsApprovedItems: React.FC = () => (
  <>
    <Composition id="A32-RBSplitFlapText" component={RB02SplitFlapText} schema={RB02SplitFlapTextSchema} defaultProps={RB02SplitFlapTextSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A33-RBBounceCards" component={RB12BounceCards} schema={RB12BounceCardsSchema} defaultProps={RB12BounceCardsSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A34-RBMechanicalCounter" component={RB17MechanicalCounter} schema={RB17MechanicalCounterSchema} defaultProps={RB17MechanicalCounterSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A38-RBTextPressure" component={RB39TextPressure} schema={RB39TextPressureSchema} defaultProps={RB39TextPressureSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A39-RBStaggeredMenu" component={RB53StaggeredMenu} schema={RB53StaggeredMenuSchema} defaultProps={RB53StaggeredMenuSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A40-RBClickSparkBurst" component={RB54ClickSparkBurst} schema={RB54ClickSparkBurstSchema} defaultProps={RB54ClickSparkBurstSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A42-RBFerrofluidCore" component={RB67FerrofluidCore} schema={RB67FerrofluidCoreSchema} defaultProps={RB67FerrofluidCoreSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A48-RBSloshGauge" component={RB93SloshGauge} schema={RB93SloshGaugeSchema} defaultProps={RB93SloshGaugeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A49-RBCallChip" component={RB99CallChip} schema={RB99CallChipSchema} defaultProps={RB99CallChipSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <Composition id="A50-RBLatticeLoader" component={RB115LatticeLoader} schema={RB115LatticeLoaderSchema} defaultProps={RB115LatticeLoaderSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
  </>
);

export const ReactBitsFolder: React.FC = () => null;
