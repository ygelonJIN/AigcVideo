import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA14NewspaperHeadlineSlamSchema = z.object({
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
  masthead: z.string().default("THE ENTERPRISE DAILY"),
  issue: z.string().default("NO. 2026 · SPECIAL REPORT"),
  headline: z.string().default("90%手艺人卡死在\n个人接单天花板"),
  statValue: z.string().default("3.8×"),
  statCaption: z.string().default("企业化转型后平均客单提升"),
  cueFrames: z.array(z.number()).optional(),
  stampText: z.string().default("深度实证"),
});

export type AA14NewspaperHeadlineSlamProps = z.infer<typeof AA14NewspaperHeadlineSlamSchema>;

export const AA14NewspaperHeadlineSlam: React.FC<AA14NewspaperHeadlineSlamProps> = ({
  theme,
  transparentBg,
  masthead,
  issue,
  headline,
  statValue,
  statCaption,
  stampText,
  cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  // 报纸旋转砸入
  const slamSp = spring({ frame, fps, config: { damping: 13, stiffness: 140, mass: 0.9 } });
  const scale = interpolate(slamSp, [0, 1], [2.2, 1]);
  const rot = interpolate(slamSp, [0, 1], [-28, -2.5]);

  // 印章重重盖下
  const stampSp = spring({ frame: frame - (cueFrames?.[0] ?? 36), fps, config: { damping: 10, stiffness: 240 } });
  const stampScale = interpolate(stampSp, [0, 1], [2.8, 1]);
  const stampOpacity = interpolate(frame, [35, 39], [0, 1], clamp);

  // 盖章震动
  const shake =
    frame >= 38 && frame <= 46 ? Math.sin((frame - (cueFrames?.[1] ?? 38)) * 2.4) * (46 - frame) * 1.6 : 0;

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
          transform: `translate(${shake}px, ${shake * 0.6}px)`,
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            background: t.paper,
            color: t.paperInk,
            borderRadius: t.radiusInner,
            padding: "56px 52px 62px",
            boxShadow: "0 48px 110px rgba(0,0,0,0.65)",
            border: `3px solid ${t.paperInk}`,
            transform: `scale(${scale}) rotate(${rot}deg)`,
            opacity: interpolate(slamSp, [0, 0.25], [0, 1], clamp),
          }}
        >
          {/* 报头 */}
          <div
            style={{
              textAlign: "center",
              borderBottom: `6px double ${t.paperInk}`,
              paddingBottom: 20,
              marginBottom: 22,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, letterSpacing: "0.26em", color: t.inkMuted }}>
              {issue}
            </div>
            <div style={{ fontSize: 54, fontWeight: 900, letterSpacing: "0.06em", marginTop: 8 }}>
              {masthead}
            </div>
          </div>

          {/* 震撼主标题 */}
          <div
            style={{
              fontSize: 78,
              fontWeight: 900,
              lineHeight: 1.14,
              whiteSpace: "pre-line",
              textAlign: "center",
              marginBottom: 40,
            }}
          >
            {headline}
          </div>

          {/* 重点数据框 */}
          <div
            style={{
              border: `5px solid ${t.danger}`,
              padding: "36px 34px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: t.dangerSoft,
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 120,
                fontWeight: 900,
                color: t.danger,
                lineHeight: 1,
              }}
            >
              {statValue}
            </div>
            <div style={{ width: 420, fontSize: 34, fontWeight: 800, lineHeight: 1.35 }}>
              {statCaption}
            </div>
          </div>

          {/* 模拟报纸分栏底纹 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, marginTop: 34 }}>
            {[0, 1].map((col) => (
              <div key={col} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ height: 14, background: t.paperInk, opacity: 0.16, width: "100%" }} />
                <div style={{ height: 14, background: t.paperInk, opacity: 0.14, width: "92%" }} />
                <div style={{ height: 14, background: t.paperInk, opacity: 0.12, width: "78%" }} />
              </div>
            ))}
          </div>

          {/* 权威印章 */}
          <div
            style={{
              position: "absolute",
              right: 42,
              top: 150,
              border: `7px solid ${t.danger}`,
              color: t.danger,
              padding: "14px 28px",
              borderRadius: t.radiusInner,
              fontSize: 40,
              fontWeight: 900,
              letterSpacing: "0.14em",
              transform: `rotate(14deg) scale(${stampScale})`,
              opacity: stampOpacity,
              background: "rgba(255,255,255,0.85)",
            }}
          >
            {stampText}
          </div>
        </div>
      </div>
    </StageShell>
  );
};
