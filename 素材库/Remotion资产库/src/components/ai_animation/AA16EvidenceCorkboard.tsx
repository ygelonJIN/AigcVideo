import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA16EvidenceCorkboardSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  caseTitle: z.string().default("CASE #04 · 利润流失真相追查"),
  clues: z
    .array(z.object({ code: z.string(), title: z.string(), detail: z.string() }))
    .default([
      { code: "CLUE A", title: "私账收款受限", detail: "大单无法对公开票" },
      { code: "CLUE B", title: "交付全靠老板", detail: "人一忙就停摆" },
      { code: "CLUE C", title: "报价缺少背书", detail: "被迫陷入低价内卷" },
      { code: "TRUTH", title: "缺企业化底座", detail: "合规+SOP 一次性破局" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export type AA16EvidenceCorkboardProps = z.infer<typeof AA16EvidenceCorkboardSchema>;

export const AA16EvidenceCorkboard: React.FC<AA16EvidenceCorkboardProps> = ({
  theme,
  transparentBg,
  caseTitle,
  clues,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const cardCoords = [
    { x: 76, y: 420, rot: -3.2 },
    { x: 540, y: 510, rot: 2.8 },
    { x: 96, y: 890, rot: 2.2 },
    { x: 520, y: 1020, rot: -2.0 },
  ];

  const line1 = interpolate(frame, [20, 36], [0, 1], clamp);
  const line2 = interpolate(frame, [38, 54], [0, 1], clamp);
  const line3 = interpolate(frame, [56, 72], [0, 1], clamp);

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      {/* 顶部案卷标签 */}
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 64,
          right: 64,
          padding: "20px 30px",
          borderRadius: t.radiusInner,
          background: t.surface,
          border: `2px solid ${t.danger}`,
          fontFamily: FONT_MONO,
          fontSize: 28,
          fontWeight: 900,
          color: t.danger,
          letterSpacing: "0.08em",
        }}
      >
        ● {caseTitle}
      </div>

      {/* 红线追查 SVG */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <line
          x1={296}
          y1={446}
          x2={296 + (740 - 296) * line1}
          y2={446 + (536 - 446) * line1}
          stroke={t.danger}
          strokeWidth={6}
          strokeDasharray="12 8"
        />
        <line
          x1={740}
          y1={536}
          x2={740 + (316 - 740) * line2}
          y2={536 + (916 - 536) * line2}
          stroke={t.danger}
          strokeWidth={6}
          strokeDasharray="12 8"
        />
        <line
          x1={316}
          y1={916}
          x2={316 + (730 - 316) * line3}
          y2={916 + (1046 - 916) * line3}
          stroke={t.danger}
          strokeWidth={7}
        />
      </svg>

      {/* 4 张钉入证据卡 */}
      {clues.slice(0, 4).map((clue, idx) => {
        const pos = cardCoords[idx];
        const isTruth = idx === 3;
        const sp = spring({
          frame: frame - (cueFrames?.[idx] ?? (8 + idx * 18)),
          fps,
          config: { damping: 12, stiffness: 180 },
        });
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: pos.x,
              top: pos.y,
              width: 460,
              borderRadius: t.radiusInner,
              background: isTruth ? t.accent : t.surface,
              border: `2.5px solid ${isTruth ? t.accentSecondary : t.borderStrong}`,
              padding: "42px 34px 36px",
              boxShadow: isTruth
                ? `0 28px 70px ${t.accentGlow}`
                : "0 24px 56px rgba(0,0,0,0.45)",
              transform: `rotate(${pos.rot}deg) scale(${interpolate(sp, [0, 1], [1.4, 1])})`,
              opacity: sp,
            }}
          >
            {/* 红色图钉 */}
            <div
              style={{
                position: "absolute",
                top: 14,
                left: "50%",
                transform: "translateX(-50%)",
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: t.danger,
                boxShadow: "0 4px 10px rgba(0,0,0,0.5)",
              }}
            />
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 20,
                fontWeight: 800,
                color: isTruth ? "#FFFFFF" : t.danger,
                marginBottom: 12,
              }}
            >
              {clue.code}
            </div>
            <div
              style={{
                fontSize: 36,
                fontWeight: 900,
                color: isTruth ? "#FFFFFF" : t.ink,
                marginBottom: 12,
              }}
            >
              {clue.title}
            </div>
            <div
              style={{
                fontSize: 26,
                color: isTruth ? "rgba(255,255,255,0.9)" : t.inkMuted,
              }}
            >
              {clue.detail}
            </div>
          </div>
        );
      })}
    </StageShell>
  );
};
