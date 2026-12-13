import React from "react";
import { Composition } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  GL03CardDealFan, GL03CardDealFanSchema,
  GL04AccordionFoldReveal, GL04AccordionFoldRevealSchema,
  GL06ComicPanelsGrid, GL06ComicPanelsGridSchema,
  GL11DeviceMacBookPro, GL11DeviceMacBookProSchema,
  GL12DeviceProDisplayXDR, GL12DeviceProDisplayXDRSchema,
  GL14DeviceIPhone14Pro, GL14DeviceIPhone14ProSchema,
  GL17DeviceEcosystemTrio, GL17DeviceEcosystemTrioSchema,
  GL23OglParticleWaveGrid, GL23OglParticleWaveGridSchema,
  GL26OglHelixChain, GL26OglHelixChainSchema,
  GL27OglFlowmapRibbon, GL27OglFlowmapRibbonSchema,
  GL28OglHologramBarTower, GL28OglHologramBarTowerSchema,
} from "../components/transitions_3d/GL_Approved_Batch1";
import {
  GL38PolaroidSnapshot, GL38PolaroidSnapshotSchema,
  GL58LaptopPhonePair, GL58LaptopPhonePairSchema,
  GL60NotificationStackPhone, GL60NotificationStackPhoneSchema,
  GL75OglShadowPillarStage, GL75OglShadowPillarStageSchema,
  GL80OglPostBloomCounter, GL80OglPostBloomCounterSchema,
  GL83OglSceneGraphTree, GL83OglSceneGraphTreeSchema,
} from "../components/transitions_3d/GL_Approved_Batch2";
import {
  GL114LiquidFillLevel, GL114LiquidFillLevelSchema,
} from "../components/transitions_3d/GL_Approved_Batch3";

export const Transitions3dApprovedItems: React.FC = () => (
  <>
    <SfxComposition id="A69-GLCardDealFan" component={GL03CardDealFan} schema={GL03CardDealFanSchema} defaultProps={GL03CardDealFanSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A70-GLAccordionFoldReveal" component={GL04AccordionFoldReveal} schema={GL04AccordionFoldRevealSchema} defaultProps={GL04AccordionFoldRevealSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A72-GLComicPanelsGrid" component={GL06ComicPanelsGrid} schema={GL06ComicPanelsGridSchema} defaultProps={GL06ComicPanelsGridSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A74-GLDeviceMacBookPro" component={GL11DeviceMacBookPro} schema={GL11DeviceMacBookProSchema} defaultProps={GL11DeviceMacBookProSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A75-GLDeviceProDisplayXDR" component={GL12DeviceProDisplayXDR} schema={GL12DeviceProDisplayXDRSchema} defaultProps={GL12DeviceProDisplayXDRSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A76-GLDeviceIPhone14Pro" component={GL14DeviceIPhone14Pro} schema={GL14DeviceIPhone14ProSchema} defaultProps={GL14DeviceIPhone14ProSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A77-GLDeviceEcosystemTrio" component={GL17DeviceEcosystemTrio} schema={GL17DeviceEcosystemTrioSchema} defaultProps={GL17DeviceEcosystemTrioSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A78-GLOglParticleWaveGrid" component={GL23OglParticleWaveGrid} schema={GL23OglParticleWaveGridSchema} defaultProps={GL23OglParticleWaveGridSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A80-GLOglHelixChain" component={GL26OglHelixChain} schema={GL26OglHelixChainSchema} defaultProps={GL26OglHelixChainSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A81-GLOglFlowmapRibbon" component={GL27OglFlowmapRibbon} schema={GL27OglFlowmapRibbonSchema} defaultProps={GL27OglFlowmapRibbonSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A82-GLOglHologramBarTower" component={GL28OglHologramBarTower} schema={GL28OglHologramBarTowerSchema} defaultProps={GL28OglHologramBarTowerSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A84-GLPolaroidSnapshot" component={GL38PolaroidSnapshot} schema={GL38PolaroidSnapshotSchema} defaultProps={GL38PolaroidSnapshotSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
    <SfxComposition id="A85-GLLaptopPhonePair" component={GL58LaptopPhonePair} schema={GL58LaptopPhonePairSchema} defaultProps={GL58LaptopPhonePairSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A86-GLNotificationStackPhone" component={GL60NotificationStackPhone} schema={GL60NotificationStackPhoneSchema} defaultProps={GL60NotificationStackPhoneSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A88-GLOglShadowPillarStage" component={GL75OglShadowPillarStage} schema={GL75OglShadowPillarStageSchema} defaultProps={GL75OglShadowPillarStageSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A89-GLOglPostBloomCounter" component={GL80OglPostBloomCounter} schema={GL80OglPostBloomCounterSchema} defaultProps={GL80OglPostBloomCounterSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A90-GLOglSceneGraphTree" component={GL83OglSceneGraphTree} schema={GL83OglSceneGraphTreeSchema} defaultProps={GL83OglSceneGraphTreeSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="A92-GLLiquidFillLevel" component={GL114LiquidFillLevel} schema={GL114LiquidFillLevelSchema} defaultProps={GL114LiquidFillLevelSchema.parse({})} durationInFrames={105} fps={30} width={1080} height={1920} />
  </>
);

export const Transitions3dFolder: React.FC = () => null;
