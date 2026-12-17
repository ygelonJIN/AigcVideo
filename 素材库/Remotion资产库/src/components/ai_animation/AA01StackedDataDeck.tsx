import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA01StackedDataDeckSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  eyebrow: z.string().default("STACKED DATA DECK"),
  headline: z.string().default("3组真实数据看懂增长拐点"),
  cards: z
    .array(
      z.object({
        tag: z.string(),
        title: z.string(),
        metric: z.string(),
        unit: z.string(),
        desc: z.string(),
        barPct: z.number(),
      })
    )
    .default([
      {
        tag: "01 · 获客效率",
        title: "线索转化率提升",
        metric: "3.4",
        unit: "×",
        desc: "自动化跟进替代人工盲发",
        barPct: 78,
      },
      {
        tag: "02 · 交付周期",
        title: "合规落地提速",
        metric: "14",
        unit: "天",
        desc: "标准化架构一站式交付",
        barPct: 86,
      },
      {
        tag: "03 · 客单溢价",
        title: "企业级签约均价",
        metric: "+210",
        unit: "%",
        desc: "从个人接单升级为公司背书",
        barPct: 94,
      },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export type AA01StackedDataDeckProps = z.infer<typeof AA01StackedDataDeckSchema>;

export const AA01StackedDataDeck: React.FC<AA01StackedDataDeckProps> = ({
  theme,
  transparentBg,
  eyebrow,
  headline,
  cards,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const headerSp = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const stepFrames = 32;

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 72,
          right: 72,
          opacity: headerSp,
          transform: `translateY(${interpolate(headerSp, [0, 1], [32, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            letterSpacing: "0.22em",
            color: t.accentSecondary,
            fontWeight: 700,
            marginBottom: 14,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 900,
            lineHeight: 1.18,
            color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)",
          }}
        >
          {headline}
        </div>
      </div>

      {/* 三态叠放卡舞台：upcoming -> active -> stacked */}
      <div
        style={{
          position: "absolute",
          top: 510,
          left: 0,
          right: 0,
          height: 980,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {cards.map((card, i) => {
          const enterStart = cueFrames?.[i] ?? (10 + i * stepFrames);
          const stackStart = cueFrames?.[i + 1] ?? (enterStart + stepFrames);

          const enterSp = spring({
            frame: frame - enterStart,
            fps,
            config: { damping: 14, stiffness: 135, mass: 0.9 },
          });

          const stackSp =
            i < cards.length - 1
              ? spring({
                  frame: frame - stackStart,
                  fps,
                  config: { damping: 16, stiffness: 120 },
                })
              : 0;

          const secondStackSp =
            i < cards.length - 2
              ? spring({
                  frame: frame - (stackStart + stepFrames),
                  fps,
                  config: { damping: 16, stiffness: 120 },
                })
              : 0;

          const ty =
            interpolate(enterSp, [0, 1], [540, 0]) +
            interpolate(stackSp, [0, 1], [0, -68]) +
            interpolate(secondStackSp, [0, 1], [0, -52]);

          const tx =
            interpolate(stackSp, [0, 1], [0, -48]) +
            interpolate(secondStackSp, [0, 1], [0, -36]);

          const scale =
            interpolate(enterSp, [0, 1], [0.88, 1]) -
            interpolate(stackSp, [0, 1], [0, 0.08]) -
            interpolate(secondStackSp, [0, 1], [0, 0.07]);

          const rot =
            interpolate(stackSp, [0, 1], [0, -4.5]) +
            interpolate(secondStackSp, [0, 1], [0, -3.2]);

          const cardOpacity =
            interpolate(enterSp, [0, 0.25], [0, 1], clamp) *
            (1 - stackSp * 0.22 - secondStackSp * 0.22);

          const barWidth = interpolate(
            frame,
            [enterStart + 10, enterStart + 26],
            [0, card.barPct],
            clamp
          );

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                width: 860,
                borderRadius: t.radiusCard,
                background: t.surface,
                border: `2px solid ${stackSp > 0.5 ? t.border : t.borderStrong}`,
                boxShadow: `0 32px 72px rgba(0,0,0,0.42), 0 0 0 1px ${t.border}`,
                padding: "56px 56px 52px",
                transform: `translate(${tx}px, ${ty}px) scale(${scale}) rotate(${rot}deg)`,
                opacity: cardOpacity,
                zIndex: i + 1,
                backdropFilter: "blur(20px)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 34,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 24,
                    fontWeight: 800,
                    color: t.accent,
                    background: t.surfaceSub,
                    border: `1px solid ${t.borderStrong}`,
                    padding: "10px 22px",
                    borderRadius: t.radiusPill,
                  }}
                >
                  {card.tag}
                </span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 22, color: t.inkMuted }}>
                  0{i + 1} / 0{cards.length}
                </span>
              </div>

              <div style={{ fontSize: 42, fontWeight: 800, color: t.ink, marginBottom: 18 }}>
                {card.title}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 10,
                  marginBottom: 22,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 132,
                    fontWeight: 900,
                    lineHeight: 1,
                    color: t.accent,
                    letterSpacing: "-0.04em",
                  }}
                >
                  {card.metric}
                </span>
                <span style={{ fontSize: 48, fontWeight: 800, color: t.accentSecondary }}>
                  {card.unit}
                </span>
              </div>

              <div style={{ fontSize: 30, color: t.inkMuted, marginBottom: 38 }}>
                {card.desc}
              </div>

              <div
                style={{
                  height: 18,
                  borderRadius: t.radiusPill,
                  background: t.surfaceSub,
                  overflow: "hidden",
                  border: `1px solid ${t.border}`,
                }}
              >
                <div
                  style={{
                    width: `${barWidth}%`,
                    height: "100%",
                    borderRadius: t.radiusPill,
                    background: `linear-gradient(90deg, ${t.accent}, ${t.accentSecondary})`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </StageShell>
  );
};
