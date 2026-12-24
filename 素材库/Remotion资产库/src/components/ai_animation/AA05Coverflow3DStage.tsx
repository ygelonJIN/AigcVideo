import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell } from "./_shared";

export const AA05Coverflow3DStageSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  eyebrow: z.string().default("3D CARD THEATER · COVERFLOW"),
  cards: z
    .array(
      z.object({
        step: z.string(),
        title: z.string(),
        subtitle: z.string(),
        highlight: z.string(),
      })
    )
    .default([
      { step: "STAGE 01", title: "定位商业化", subtitle: "从手艺人到高客单品牌", highlight: "产品矩阵重塑" },
      { step: "STAGE 02", title: "组织企业化", subtitle: "SOP 交付与团队标准化", highlight: "可复制产能" },
      { step: "STAGE 03", title: "财税合规化", subtitle: "主体搭建与风控护城河", highlight: "安心规模增长" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export type AA05Coverflow3DStageProps = z.infer<typeof AA05Coverflow3DStageSchema>;

export const AA05Coverflow3DStage: React.FC<AA05Coverflow3DStageProps> = ({
  theme,
  transparentBg,
  eyebrow,
  cards,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  // 0 -> 1 -> 2 丝滑切换焦点
  const step1 = spring({ frame: frame - (cueFrames?.[1] ?? 32), fps, config: { damping: 16, stiffness: 110 } });
  const step2 = spring({ frame: frame - (cueFrames?.[2] ?? 68), fps, config: { damping: 16, stiffness: 110 } });
  const activePos = step1 + step2; // 0 .. 2
  const activeIndex = Math.round(activePos);

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div
        style={{
          position: "absolute",
          top: 340,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_MONO,
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: "0.24em",
          color: t.accentSecondary,
        }}
      >
        {eyebrow}
      </div>

      {/* 3D Coverflow 舞台 */}
      <div
        style={{
          position: "absolute",
          top: 430,
          left: 0,
          right: 0,
          height: 760,
          perspective: 1400,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {cards.map((card, i) => {
          const offset = i - activePos; // -2 .. 2
          const absOff = Math.abs(offset);
          const tx = offset * 340;
          const tz = -absOff * 220;
          const rotY = Math.max(-42, Math.min(42, offset * -34));
          const scale = interpolate(absOff, [0, 1, 2], [1, 0.82, 0.68]);
          const opacity = interpolate(absOff, [0, 1, 2], [1, 0.58, 0.28]);

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                width: 660,
                height: 660,
                borderRadius: t.radiusCard,
                background: t.surface,
                border: `2.5px solid ${absOff < 0.35 ? t.accent : t.border}`,
                boxShadow:
                  absOff < 0.35
                    ? `0 36px 90px rgba(0,0,0,0.5), 0 0 40px ${t.accentGlow}`
                    : "0 20px 40px rgba(0,0,0,0.3)",
                padding: "56px 48px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transform: `translateX(${tx}px) translateZ(${tz}px) rotateY(${rotY}deg) scale(${scale})`,
                opacity,
                zIndex: Math.round(10 - absOff * 3),
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 24,
                    fontWeight: 800,
                    color: t.accent,
                    letterSpacing: "0.14em",
                  }}
                >
                  {card.step}
                </span>
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: absOff < 0.35 ? t.accentSecondary : t.borderStrong,
                  }}
                />
              </div>

              <div>
                <div style={{ fontSize: 64, fontWeight: 900, color: t.ink, lineHeight: 1.15 }}>
                  {card.title}
                </div>
                <div style={{ fontSize: 32, color: t.inkMuted, marginTop: 22 }}>
                  {card.subtitle}
                </div>
              </div>

              <div
                style={{
                  padding: "18px 26px",
                  borderRadius: t.radiusInner,
                  background: t.surfaceSub,
                  border: `1.5px solid ${t.borderStrong}`,
                  fontSize: 28,
                  fontWeight: 800,
                  color: t.accentSecondary,
                  textAlign: "center",
                }}
              >
                {card.highlight}
              </div>
            </div>
          );
        })}
      </div>

      {/* 底部叙事同步区 */}
      <div
        style={{
          position: "absolute",
          bottom: 290,
          left: 84,
          right: 84,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div style={{ display: "flex", gap: 14 }}>
          {cards.map((_, idx) => (
            <div
              key={idx}
              style={{
                width: idx === activeIndex ? 68 : 18,
                height: 12,
                borderRadius: t.radiusPill,
                background: idx === activeIndex ? t.accent : t.borderStrong,
              }}
            />
          ))}
        </div>
        <div
          style={{
            fontSize: 36,
            fontWeight: 800,
            color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)",
            textAlign: "center",
          }}
        >
          {cards[activeIndex]?.title} — {cards[activeIndex]?.subtitle}
        </div>
      </div>
    </StageShell>
  );
};
