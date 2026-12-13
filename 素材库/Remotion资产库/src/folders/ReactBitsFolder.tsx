import React from "react";
import { Composition } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  RB02SplitFlapText,
  RB02SplitFlapTextSchema,
  RB12BounceCards,
  RB12BounceCardsSchema,
} from "../components/react_bits/RB_Approved_Batch1";
import {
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
    <SfxComposition id="A32-RBSplitFlapText" component={RB02SplitFlapText} schema={RB02SplitFlapTextSchema} defaultProps={RB02SplitFlapTextSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A33-RBBounceCards" component={RB12BounceCards} schema={RB12BounceCardsSchema} defaultProps={RB12BounceCardsSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A39-RBStaggeredMenu" component={RB53StaggeredMenu} schema={RB53StaggeredMenuSchema} defaultProps={RB53StaggeredMenuSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A40-RBClickSparkBurst" component={RB54ClickSparkBurst} schema={RB54ClickSparkBurstSchema} defaultProps={RB54ClickSparkBurstSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A42-RBFerrofluidCore" component={RB67FerrofluidCore} schema={RB67FerrofluidCoreSchema} defaultProps={RB67FerrofluidCoreSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A48-RBSloshGauge" component={RB93SloshGauge} schema={RB93SloshGaugeSchema} defaultProps={RB93SloshGaugeSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A49-RBCallChip" component={RB99CallChip} schema={RB99CallChipSchema} defaultProps={RB99CallChipSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A50-RBLatticeLoader" component={RB115LatticeLoader} schema={RB115LatticeLoaderSchema} defaultProps={RB115LatticeLoaderSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
  </>
);

export const ReactBitsFolder: React.FC = () => null;
