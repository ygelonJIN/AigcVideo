import React from "react";
import { z } from "zod";
import { THEMES } from "../../themes/tokens";
import {
  FTProBaseSchema,
  FTProCard,
  FTProDarkPill,
  FTProMediaBox,
  FTProStage,
  mix,
  useCueSpring,
} from "./FredTalkProKit";

/* ============================================================================
 * A146 · FTP130 · 99-13 · 章节标题交接真实操作录屏
 * ========================================================================== */
export const FTP130_ChapterToRecordingSchema = z.object({
  ...FTProBaseSchema,
  chapterTitle: z.string().default("实战落地演示"),
  recTag: z.string().default("RECORDING"),
  recTitle: z.string().default("30 天完成合规架构与SOP上线"),
  imageUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  hollowMode: z.boolean().default(false),
});

export const FTP130_ChapterToRecording: React.FC<z.infer<typeof FTP130_ChapterToRecordingSchema>> = ({
  theme,
  transparentBg,
  cueFrames,
  chapterTitle,
  recTag,
  recTitle,
  imageUrl,
  videoUrl,
  hollowMode,
}) => {
  const t = THEMES[theme];
  const enter = useCueSpring(cueFrames, 0, 0);
  const handoff = useCueSpring(cueFrames, 1, 26, { damping: 16, stiffness: 105 });

  return (
    <FTProStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", left: 64, right: 64, top: mix(660, 440, handoff), textAlign: "center" }}>
        <FTProDarkPill t={t} text={chapterTitle} progress={enter} />
      </div>

      <FTProCard
        t={t}
        style={{
          position: "absolute",
          left: 56,
          right: 56,
          top: 560,
          height: 460,
          overflow: "hidden",
          backgroundColor: hollowMode ? "transparent" : t.surface,
          opacity: handoff,
          transform: `translateY(${mix(80, 0, handoff)}px)`,
        }}
      >
        <FTProMediaBox t={t} imageUrl={imageUrl} videoUrl={videoUrl} hollowMode={hollowMode} tag={recTag} title={recTitle} accent />
      </FTProCard>
    </FTProStage>
  );
};
