import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA29ScholarNotebookCardSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  chapterTag: z.string().default("NOTE #07 · 核心拆解笔记"),
  title: z.string().default("手艺人破局的 3 条铁律"),
  notes: z
    .array(z.string())
    .default([
      "1. 别按小时卖手艺，要把经验打包成标准化结果",
      "2. 客户买的不是便宜，是正规企业主体带来的确定性",
      "3. 先搭合规与交付底座，再放大流量才能接得住",
    ]),
  stickyNote: z.string().default("重点复盘：\n企业化不是多花钱，\n是打开大客户大门的钥匙！"),

  cueFrames: z.array(z.number()).optional(),
});

export type AA29ScholarNotebookCardProps = z.infer<typeof AA29ScholarNotebookCardSchema>;

export const AA29ScholarNotebookCard: React.FC<AA29ScholarNotebookCardProps> = ({
  theme,
  transparentBg,
  chapterTag,
  title,
  notes,
  stickyNote,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const pageSp = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const stickySp = spring({ frame: frame - 52, fps, config: { damping: 12, stiffness: 170 } });
  const markerWidth = interpolate(frame, [16, 40], [0, 100], clamp);

  return (
    <StageShell theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 56px",
        }}
      >
        {/* 横线纸笔记本卡片 */}
        <div
          style={{
            position: "relative",
            width: "100%",
            minHeight: 1120,
            borderRadius: t.radiusCard,
            background: t.paper,
            color: t.paperInk,
            backgroundImage:
              `repeating-linear-gradient(to bottom, transparent 0px, transparent 62px, ${t.gridColor} 63px)`,
            padding: "76px 56px 84px 104px",
            boxShadow: "0 44px 100px rgba(0,0,0,0.5)",
            border: `2px solid ${t.border}`,
            transform: `translateY(${interpolate(pageSp, [0, 1], [80, 0])}px) rotate(-1deg)`,
            opacity: pageSp,
          }}
        >
          {/* 顶部半透明胶带 */}
          <div
            style={{
              position: "absolute",
              top: -22,
              left: "50%",
              transform: "translateX(-50%) rotate(2deg)",
              width: 240,
              height: 48,
              background: t.accent,
              opacity: 0.45,
              borderRadius: 6,
            }}
          />

          {/* 左侧红色装订线 + 螺旋装订孔 */}
          <div
            style={{
              position: "absolute",
              left: 72,
              top: 0,
              bottom: 0,
              width: 3,
              background: t.dangerSoft,
            }}
          />
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: 24,
                top: 68 + idx * 88,
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: transparentBg ? t.dimBackdrop : t.bgCanvas,
                boxShadow: "inset 0 2px 5px rgba(0,0,0,0.45)",
              }}
            />
          ))}

          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              color: t.accent,
              letterSpacing: "0.14em",
              marginBottom: 16,
            }}
          >
            {chapterTag}
          </div>

          <div style={{ position: "relative", display: "inline-block", marginBottom: 46 }}>
            <div
              style={{
                position: "absolute",
                left: -6,
                bottom: 4,
                height: 24,
                width: `${markerWidth}%`,
                background: t.accentSecondary,
                opacity: 0.38,
                borderRadius: 6,
              }}
            />
            <div style={{ position: "relative", fontSize: 52, fontWeight: 900, lineHeight: 1.2 }}>
              {title}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 38 }}>
            {notes.map((line, idx) => {
              const sp = spring({
                frame: frame - (cueFrames?.[idx] ?? (18 + idx * 14)),
                fps,
                config: { damping: 14, stiffness: 150 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    fontSize: 34,
                    fontWeight: 800,
                    lineHeight: 1.5,
                    color: t.paperInk,
                    opacity: sp,
                    transform: `translateX(${interpolate(sp, [0, 1], [36, 0])}px)`,
                  }}
                >
                  {line}
                </div>
              );
            })}
          </div>

          {/* 右下角手写便利贴弹出 */}
          <div
            style={{
              position: "absolute",
              right: 42,
              bottom: -36,
              width: 440,
              padding: "32px 34px",
              background: t.highlight,
              color: t.onHighlight,
              borderRadius: 8,
              boxShadow: "0 20px 44px rgba(0,0,0,0.32)",
              fontSize: 28,
              fontWeight: 900,
              lineHeight: 1.48,
              whiteSpace: "pre-line",
              transform: `rotate(3.5deg) scale(${stickySp})`,
              opacity: stickySp,
            }}
          >
            {stickyNote}
          </div>
        </div>
      </div>
    </StageShell>
  );
};
