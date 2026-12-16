import React from "react";
import { Composition, Folder } from "remotion";
import * as HM from "./components/fredtalk_port/FT_Batch1_HandoffMedia";
import * as EA from "./components/fredtalk_port/FT_Batch1_ExplainA";
import * as EB from "./components/fredtalk_port/FT_Batch1_ExplainB";
import { FT022Pro, FT022ProSchema } from "./components/fredtalk_port/FT022_ScatterQuestion";
import { FT045Pro, FT045ProSchema } from "./components/fredtalk_port/FT045_ShrinkAttachInput";
import { FT047Pro, FT047ProSchema } from "./components/fredtalk_port/FT047_PhoneZoomUnlock";

const C = (id: string, comp: React.FC<any>, schema: any, dur = 105) => (
  <Composition key={id} id={id} component={comp} schema={schema} defaultProps={schema.parse({})} durationInFrames={dur} fps={30} width={1080} height={1920} />
);

export const FredTalkReviewRoot: React.FC = () => (
  <>
    <Folder name="00-Pro-Refined">
      {C("FT022-Pro-103-01-ScatterFocus", FT022Pro, FT022ProSchema, 120)}
      {C("FT045-Pro-N044-ShrinkAttachInput", FT045Pro, FT045ProSchema, 120)}
      {C("FT047-Pro-N047-PhoneZoomUnlock", FT047Pro, FT047ProSchema, 120)}
    </Folder>
    <Folder name="Batch1-01-Handoff">
      {C("FT001-HD02-OldToNewClip", HM.FT001, HM.FT001Schema)}
      {C("FT002-INT03-CodexFlowMedia", HM.FT002, HM.FT002Schema)}
      {C("FT003-INT04-WeChatForward", HM.FT003, HM.FT003Schema)}
    </Folder>
    <Folder name="Batch1-02-VideoEnter">
      {C("FT004-HD03-WallPopVideo", HM.FT004, HM.FT004Schema)}
      {C("FT005-OP02-SplitDoorReveal", HM.FT005, HM.FT005Schema)}
      {C("FT006-OP03-CircleToWindow", HM.FT006, HM.FT006Schema)}
      {C("FT007-OP05-FlipQuestionResult", HM.FT007, HM.FT007Schema)}
      {C("FT008-OP09-FourMergeMain", HM.FT008, HM.FT008Schema)}
      {C("FT009-OP10-WipeRevealVideo", HM.FT009, HM.FT009Schema)}
    </Folder>
    <Folder name="Batch1-03-ScreenFocus">
      {C("FT010-CAM01-InputBrushList", HM.FT010, HM.FT010Schema)}
      {C("FT011-CAM02-WorkToBrush", HM.FT011, HM.FT011Schema)}
      {C("FT012-CAM03-DualBoxFocus", HM.FT012, HM.FT012Schema)}
      {C("FT013-CAM04-CmdCloseupReply", HM.FT013, HM.FT013Schema)}
      {C("FT014-CAM05-TiltBottomUp", HM.FT014, HM.FT014Schema)}
      {C("FT015-INT01-BrushZoomIn", HM.FT015, HM.FT015Schema)}
      {C("FT016-INT02-MaskFocusPush", HM.FT016, HM.FT016Schema)}
      {C("FT017-RC01-ExpandDetailDoc", HM.FT017, HM.FT017Schema)}
      {C("FT018-RC02-PageZoomAndBack", HM.FT018, HM.FT018Schema)}
      {C("FT019-RC03-ActionToPill", HM.FT019, HM.FT019Schema)}
      {C("FT020-RC04-LiftClauseFocus", HM.FT020, HM.FT020Schema)}
      {C("FT021-RC05-ScrollReader", HM.FT021, HM.FT021Schema)}
    </Folder>
    <Folder name="Batch1-04-Explain">
      {C("FT022-103-01-ScatterFocus", EA.FT022, EA.FT022Schema)}
      {C("FT023-103-03-CoachAddDoc", EA.FT023, EA.FT023Schema)}
      {C("FT024-107-01-DocYieldWindow", EA.FT024, EA.FT024Schema)}
      {C("FT025-109-05-ThreeLineArrow", EA.FT025, EA.FT025Schema)}
      {C("FT026-E14-SplitCompareZoom", EA.FT026, EA.FT026Schema)}
      {C("FT027-EX05-ReorderSteps", EA.FT027, EA.FT027Schema)}
      {C("FT028-EX08-TwoGroupsCheck", EA.FT028, EA.FT028Schema)}
      {C("FT029-B009-PromptParamFocus", EA.FT029, EA.FT029Schema)}
      {C("FT030-B014-BubbleToChapter", EA.FT030, EA.FT030Schema)}
      {C("FT031-B018-CapsuleChecklist", EA.FT031, EA.FT031Schema)}
      {C("FT032-B020-SingleToGridWall", EA.FT032, EA.FT032Schema)}
      {C("FT033-B035-FourPhonesRow", EA.FT033, EA.FT033Schema)}
      {C("FT034-B042-StaggeredWords", EA.FT034, EA.FT034Schema)}
      {C("FT035-B066-VerticalHighlight", EA.FT035, EA.FT035Schema)}
      {C("FT036-B074-ThreeFailStates", EA.FT036, EA.FT036Schema)}
      {C("FT037-C002-RootToMatrix", EB.FT037, EB.FT037Schema)}
      {C("FT038-R001-TitleToCalendar", EB.FT038, EB.FT038Schema)}
      {C("FT039-R005-NumberToBranches", EB.FT039, EB.FT039Schema)}
      {C("FT040-R006-InputsMergeHub", EB.FT040, EB.FT040Schema)}
      {C("FT041-R028-RefsFoldResult", EB.FT041, EB.FT041Schema)}
      {C("FT042-R033-SixGridToPair", EB.FT042, EB.FT042Schema)}
      {C("FT043-N006-ChapterInvert", EB.FT043, EB.FT043Schema)}
      {C("FT044-N008-QuestionsToRoles", EB.FT044, EB.FT044Schema)}
      {C("FT045-N044-ShrinkToInput", EB.FT045, EB.FT045Schema)}
      {C("FT046-N045-ThreeExitToTwo", EB.FT046, EB.FT046Schema)}
      {C("FT047-N047-PhoneZoomUnlock", EB.FT047, EB.FT047Schema)}
      {C("FT048-NMC01-KeywordFlash", EB.FT048, EB.FT048Schema)}
      {C("FT049-R011-FeatureToMedia", EB.FT049, EB.FT049Schema)}
      {C("FT050-R017-PromptToFormula", EB.FT050, EB.FT050Schema)}
    </Folder>
  </>
);
