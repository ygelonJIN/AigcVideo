import React from "react";
import { Composition } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  TM31ChatHeadsChain,
  TM31ChatHeadsChainSchema,
  TM57ElasticBarComparison,
  TM57ElasticBarComparisonSchema,
} from "../components/transition_motion/TM_Approved_Batch1";

export const TransitionMotionApprovedItems: React.FC = () => (
  <>
    <SfxComposition id="A100-TMChatHeadsChain" component={TM31ChatHeadsChain} schema={TM31ChatHeadsChainSchema} defaultProps={TM31ChatHeadsChainSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A101-TMElasticBarComparison" component={TM57ElasticBarComparison} schema={TM57ElasticBarComparisonSchema} defaultProps={TM57ElasticBarComparisonSchema.parse({})} durationInFrames={100} fps={30} width={1080} height={1920} />
  </>
);

export const TransitionMotionFolder: React.FC = () => null;
