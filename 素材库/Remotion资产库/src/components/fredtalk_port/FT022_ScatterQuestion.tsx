import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES } from "../../themes/tokens";
import { FTBaseSchema, FTStage } from "./FredTalkKit";

// 1:1 精修还原 FredTalk 103-01-v2 (Opening: 12 张资料卡错层散开 + 中央大字问句与状态)
export const FT022ProSchema = z.object({
  ...FTBaseSchema,
  cards: z
    .array(z.string())
    .default([
      "公司与岗位",
      "岗位交接",
      "入职培训",
      "工作流程",
      "当前项目",
      "历史方案",
      "历史复盘",
      "数据口径",
      "数据报表",
      "常用模板",
      "跨团队协作",
      "素材与规范",
    ]),
  questionPrefix: z.string().default("该问什么"),
  questionMark: z.string().default("？"),
  subState: z.string().default("特别迷茫"),
});

export const FT022Pro: React.FC<z.infer<typeof FT022ProSchema>> = ({
  theme,
  transparentBg,
  cueFrames,
  cards,
  questionPrefix,
  questionMark,
  subState,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const enter = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 0)), fps, config: { damping: 16, stiffness: 130 } });
  const spread = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 18)), fps, config: { damping: 18, stiffness: 85 } });
  const ask = spring({ frame: Math.max(0, frame - (cueFrames?.[2] ?? 42)), fps, config: { damping: 14, stiffness: 120 } });
  const sub = spring({ frame: Math.max(0, frame - (cueFrames?.[3] ?? 68)), fps, config: { damping: 16, stiffness: 130 } });

  // 竖屏 3 列 × 4 行布局，散开时向四周外扩留出中央大字焦点区
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, fontFamily: FONT_DISPLAY }}>
        {cards.slice(0, 12).map((label, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const baseX = 72 + col * 316;
          const baseY = 340 + row * 240;
          const dx = col === 0 ? -290 : col === 2 ? 290 : (row < 2 ? -180 : 180);
          const dy = row <= 1 ? -340 : 360;
          const rot = (i % 3 - 1) * 3.5 + (spread * (col === 0 ? -4 : col === 2 ? 4 : 0));
          const cardIn = spring({ frame: Math.max(0, frame - i * 1.5), fps, config: { damping: 15, stiffness: 150 } });
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: baseX + dx * spread,
                top: baseY + dy * spread,
                width: 304,
                height: 204,
                borderRadius: t.radiusCard,
                backgroundColor: t.surface,
                border: `${t.borderWidth}px solid ${t.borderStrong}`,
                boxShadow: "0 18px 46px rgba(0, 0, 0, 0.18)",
                transform: `rotate(${rot}deg) scale(${interpolate(cardIn * enter, [0, 1], [0.82, 1])})`,
                opacity: cardIn * enter * interpolate(ask, [0, 1], [1, 0.85]),
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: "22px 24px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: t.inkMuted }}>
                  DOC · {String(i + 1).padStart(2, "0")}
                </span>
                <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: i % 4 === 0 ? t.accent : t.borderStrong }} />
              </div>
              <div style={{ fontSize: 34, fontWeight: 900, color: t.ink, textAlign: "center", lineHeight: 1.25 }}>
                {label}
              </div>
              <div style={{ height: 6, width: "48%", borderRadius: 4, backgroundColor: t.surfaceSub, alignSelf: "center" }} />
            </div>
          );
        })}

        {/* 中央聚焦大字问句 */}
        <div
          style={{
            position: "absolute",
            left: 64,
            right: 64,
            top: 780,
            textAlign: "center",
            opacity: ask,
            transform: `scale(${interpolate(ask, [0, 1], [0.84, 1])}) translateY(${interpolate(ask, [0, 1], [30, 0])}px)`,
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "24px 44px",
              borderRadius: t.radiusCard,
              backgroundColor: transparentBg ? "rgba(0, 0, 0, 0.55)" : "transparent",
              backdropFilter: transparentBg ? "blur(14px)" : "none",
            }}
          >
            <div style={{ fontSize: 104, fontWeight: 900, letterSpacing: -3, lineHeight: 1.15, color: t.onVideo, textShadow: "0 8px 28px rgba(0, 0, 0, 0.65)" }}>
              {questionPrefix}
              <span style={{ color: t.accent }}>{questionMark}</span>
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: 46,
                fontWeight: 600,
                color: t.onVideo,
                opacity: sub * 0.82,
                transform: `translateY(${interpolate(sub, [0, 1], [16, 0])}px)`,
                textShadow: "0 4px 16px rgba(0, 0, 0, 0.55)",
              }}
            >
              {subState}
            </div>
          </div>
        </div>
      </div>
    </FTStage>
  );
};
