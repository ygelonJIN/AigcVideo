import React from "react";
import { Folder } from "remotion";
import { SfxComposition } from "../utils/SfxComposition";
import {
  NV12_StockRangeDrawdown,
  NV12_StockRangeDrawdownSchema,
  NV13_StockEventTooltipCard,
  NV13_StockEventTooltipCardSchema,
  NV14_StockMultiPinSequence,
  NV14_StockMultiPinSequenceSchema,
  NV15_RevolvingHaloChapter,
  NV15_RevolvingHaloChapterSchema,
  NV16_TopologyFocusZoom,
  NV16_TopologyFocusZoomSchema,
} from "../components/nvidia_editorial/NV3D_Part1_StockAndEvents";
import {
  NV17_DealPairEdgeCard,
  NV17_DealPairEdgeCardSchema,
  NV18_GuaranteeRiskBridge,
  NV18_GuaranteeRiskBridgeSchema,
  NV19_PressHeroScroll,
  NV19_PressHeroScrollSchema,
  NV20_PressQuoteZoom,
  NV20_PressQuoteZoomSchema,
  NV21_FilingNoticeStamp,
  NV21_FilingNoticeStampSchema,
} from "../components/nvidia_editorial/NV3D_Part2_DealsAndPress";
import {
  NV22_DualHeadlineCompare,
  NV22_DualHeadlineCompareSchema,
  NV23_DotMatteMediaFrame,
  NV23_DotMatteMediaFrameSchema,
  NV24_SplitSpeakerQuote,
  NV24_SplitSpeakerQuoteSchema,
  NV25_EventBadgeSpotlight,
  NV25_EventBadgeSpotlightSchema,
  NV26_CinemaBigStatement,
  NV26_CinemaBigStatementSchema,
} from "../components/nvidia_editorial/NV3D_Part3_MediaAndStatements";
import {
  NV27_ThreeForcesBoard,
  NV27_ThreeForcesBoardSchema,
  NV28_KeyNumberHero,
  NV28_KeyNumberHeroSchema,
  NV29_ChecklistAuditCard,
  NV29_ChecklistAuditCardSchema,
  NV30_QuestionPauseCard,
  NV30_QuestionPauseCardSchema,
  NV31_EndgameDualColumn,
  NV31_EndgameDualColumnSchema,
} from "../components/nvidia_editorial/NV3D_Part4_NarrativeAndEndgame";

/**
 * 20 款全 3D 精工版待审分类（全部对齐 FB-A163 / FB-A164 标准）。
 * 每款均配备：Editorial3DCanvas 真实 3D 透视推进机位 + ZFloat translateZ 分层纵深 + 双皮肤 Token。
 */
export const NvidiaReviewFolder: React.FC = () => (
  <Folder name="09-Nvidia-Editorial-Review">
    <SfxComposition id="NV13-StockEventTooltip3D" component={NV13_StockEventTooltipCard} schema={NV13_StockEventTooltipCardSchema} defaultProps={NV13_StockEventTooltipCardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV15-RevolvingHalo3D" component={NV15_RevolvingHaloChapter} schema={NV15_RevolvingHaloChapterSchema} defaultProps={NV15_RevolvingHaloChapterSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV16-TopologyFocusZoom3D" component={NV16_TopologyFocusZoom} schema={NV16_TopologyFocusZoomSchema} defaultProps={NV16_TopologyFocusZoomSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV17-DealPairEdge3D" component={NV17_DealPairEdgeCard} schema={NV17_DealPairEdgeCardSchema} defaultProps={NV17_DealPairEdgeCardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV18-GuaranteeBridge3D" component={NV18_GuaranteeRiskBridge} schema={NV18_GuaranteeRiskBridgeSchema} defaultProps={NV18_GuaranteeRiskBridgeSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV20-PressQuoteZoom3D" component={NV20_PressQuoteZoom} schema={NV20_PressQuoteZoomSchema} defaultProps={NV20_PressQuoteZoomSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV21-FilingNoticeStamp3D" component={NV21_FilingNoticeStamp} schema={NV21_FilingNoticeStampSchema} defaultProps={NV21_FilingNoticeStampSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV22-DualHeadline3D" component={NV22_DualHeadlineCompare} schema={NV22_DualHeadlineCompareSchema} defaultProps={NV22_DualHeadlineCompareSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV23-DotMatteMedia3D" component={NV23_DotMatteMediaFrame} schema={NV23_DotMatteMediaFrameSchema} defaultProps={NV23_DotMatteMediaFrameSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV25-EventBadge3D" component={NV25_EventBadgeSpotlight} schema={NV25_EventBadgeSpotlightSchema} defaultProps={NV25_EventBadgeSpotlightSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV26-CinemaStatement3D" component={NV26_CinemaBigStatement} schema={NV26_CinemaBigStatementSchema} defaultProps={NV26_CinemaBigStatementSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV27-ThreeForcesBoard3D" component={NV27_ThreeForcesBoard} schema={NV27_ThreeForcesBoardSchema} defaultProps={NV27_ThreeForcesBoardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV28-KeyNumberHero3D" component={NV28_KeyNumberHero} schema={NV28_KeyNumberHeroSchema} defaultProps={NV28_KeyNumberHeroSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV29-ChecklistAudit3D" component={NV29_ChecklistAuditCard} schema={NV29_ChecklistAuditCardSchema} defaultProps={NV29_ChecklistAuditCardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV30-QuestionPause3D" component={NV30_QuestionPauseCard} schema={NV30_QuestionPauseCardSchema} defaultProps={NV30_QuestionPauseCardSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
    <SfxComposition id="NV31-EndgameDualColumn3D" component={NV31_EndgameDualColumn} schema={NV31_EndgameDualColumnSchema} defaultProps={NV31_EndgameDualColumnSchema.parse({})} durationInFrames={120} fps={30} width={1080} height={1920} />
  </Folder>
);
