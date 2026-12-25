import React from "react";
import { Folder } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  LS01_MosaicWallIntro,
  LS01_MosaicWallIntroSchema,
  LS02_TrioCutoutCollage,
  LS02_TrioCutoutCollageSchema,
  LS03_SankeyRevenueFlow,
  LS03_SankeyRevenueFlowSchema,
  LS04_HeroBadgeOrbitStage,
  LS04_HeroBadgeOrbitStageSchema,
  LS05_PhoneReelMockup,
  LS05_PhoneReelMockupSchema,
  LS06_GridUnlockWall,
  LS06_GridUnlockWallSchema,
  LS07_HeadlineQuestionCard,
  LS07_HeadlineQuestionCardSchema,
  LS08_ChapterFlagFrame,
  LS08_ChapterFlagFrameSchema,
} from "../components/linshow/LS_Batch1_OpenAndFlow";
import {
  LS09_AppFeedShowcase,
  LS09_AppFeedShowcaseSchema,
  LS10_ThreePillarBoard,
  LS10_ThreePillarBoardSchema,
  LS11_PillarSubExpand,
  LS11_PillarSubExpandSchema,
  LS12_BrandSlotFill,
  LS12_BrandSlotFillSchema,
  LS13_VerticalChainPipeline,
  LS13_VerticalChainPipelineSchema,
  LS14_AIPromptBarStage,
  LS14_AIPromptBarStageSchema,
  LS15_ScriptTeleprompterDoc,
  LS15_ScriptTeleprompterDocSchema,
} from "../components/linshow/LS_Batch2_EcosystemAndApps";
import {
  LS16_EditorialMultiHighlight,
  LS16_EditorialMultiHighlightSchema,
  LS18_FlywheelGrowthLoop,
  LS18_FlywheelGrowthLoopSchema,
  LS19_CostBreakdownStack,
  LS19_CostBreakdownStackSchema,
  LS20_SplitVsComparison,
  LS20_SplitVsComparisonSchema,
  LS21_FramedVideoSpotlight,
  LS21_FramedVideoSpotlightSchema,
  LS22_EndgameSummaryGrid,
  LS22_EndgameSummaryGridSchema,
} from "../components/linshow/LS_Batch3_DataAndEditorial";

/**
 * 待审新分类：提取自《全民红果时代，字节又在下一盘什么棋》的全屏动效组件（共 22 款）。
 * 100% 走 THEMES[theme] Token，支持 laochen（深钴蓝） / jack（白紫） 双皮肤即时切换审核。
 */
export const LinShowReviewFolder: React.FC = () => (
  <Folder name="09-LinShow-FullScreen-Review">
    {/* 开场 / 角色 / 钱流 / 剧场槽（8 款） */}
    <SfxComposition id="LS01-MosaicWallIntro" component={LS01_MosaicWallIntro} schema={LS01_MosaicWallIntroSchema} defaultProps={LS01_MosaicWallIntroSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS02-TrioCutoutCollage" component={LS02_TrioCutoutCollage} schema={LS02_TrioCutoutCollageSchema} defaultProps={LS02_TrioCutoutCollageSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS03-SankeyRevenueFlow" component={LS03_SankeyRevenueFlow} schema={LS03_SankeyRevenueFlowSchema} defaultProps={LS03_SankeyRevenueFlowSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS04-HeroBadgeOrbitStage" component={LS04_HeroBadgeOrbitStage} schema={LS04_HeroBadgeOrbitStageSchema} defaultProps={LS04_HeroBadgeOrbitStageSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS05-PhoneReelMockup" component={LS05_PhoneReelMockup} schema={LS05_PhoneReelMockupSchema} defaultProps={LS05_PhoneReelMockupSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS06-GridUnlockWall" component={LS06_GridUnlockWall} schema={LS06_GridUnlockWallSchema} defaultProps={LS06_GridUnlockWallSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS07-HeadlineQuestionCard" component={LS07_HeadlineQuestionCard} schema={LS07_HeadlineQuestionCardSchema} defaultProps={LS07_HeadlineQuestionCardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS08-ChapterFlagFrame" component={LS08_ChapterFlagFrame} schema={LS08_ChapterFlagFrameSchema} defaultProps={LS08_ChapterFlagFrameSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 生态大盘 / 链条 / 产品界面 / 剧本（7 款） */}
    <SfxComposition id="LS09-AppFeedShowcase" component={LS09_AppFeedShowcase} schema={LS09_AppFeedShowcaseSchema} defaultProps={LS09_AppFeedShowcaseSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS10-ThreePillarBoard" component={LS10_ThreePillarBoard} schema={LS10_ThreePillarBoardSchema} defaultProps={LS10_ThreePillarBoardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS11-PillarSubExpand" component={LS11_PillarSubExpand} schema={LS11_PillarSubExpandSchema} defaultProps={LS11_PillarSubExpandSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS12-BrandSlotFill" component={LS12_BrandSlotFill} schema={LS12_BrandSlotFillSchema} defaultProps={LS12_BrandSlotFillSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS13-VerticalChainPipeline" component={LS13_VerticalChainPipeline} schema={LS13_VerticalChainPipelineSchema} defaultProps={LS13_VerticalChainPipelineSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS14-AIPromptBarStage" component={LS14_AIPromptBarStage} schema={LS14_AIPromptBarStageSchema} defaultProps={LS14_AIPromptBarStageSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS15-ScriptTeleprompterDoc" component={LS15_ScriptTeleprompterDoc} schema={LS15_ScriptTeleprompterDocSchema} defaultProps={LS15_ScriptTeleprompterDocSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />

    {/* 报道高亮 / 数据 / 飞轮 / 对决 / 收官（7 款） */}
    <SfxComposition id="LS16-EditorialMultiHighlight" component={LS16_EditorialMultiHighlight} schema={LS16_EditorialMultiHighlightSchema} defaultProps={LS16_EditorialMultiHighlightSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS18-FlywheelGrowthLoop" component={LS18_FlywheelGrowthLoop} schema={LS18_FlywheelGrowthLoopSchema} defaultProps={LS18_FlywheelGrowthLoopSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS19-CostBreakdownStack" component={LS19_CostBreakdownStack} schema={LS19_CostBreakdownStackSchema} defaultProps={LS19_CostBreakdownStackSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS20-SplitVsComparison" component={LS20_SplitVsComparison} schema={LS20_SplitVsComparisonSchema} defaultProps={LS20_SplitVsComparisonSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS21-FramedVideoSpotlight" component={LS21_FramedVideoSpotlight} schema={LS21_FramedVideoSpotlightSchema} defaultProps={LS21_FramedVideoSpotlightSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="LS22-EndgameSummaryGrid" component={LS22_EndgameSummaryGrid} schema={LS22_EndgameSummaryGridSchema} defaultProps={LS22_EndgameSummaryGridSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
  </Folder>
);
