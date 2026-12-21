import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

/* ==================== A35 (原 AA33): 热敏小票逐行打印账单 ==================== */
export const AA86MultiScreenFlowSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  title: z.string().default("全套企业数字化交付界面"),
  screens: z
    .array(z.object({ tag: z.string(), title: z.string(), stat: z.string() }))
    .default([
      { tag: "SCREEN 01", title: "品牌官网门户", stat: "信任度 +200%" },
      { tag: "SCREEN 02", title: "财税合规中台", stat: "对公开票 0 阻滞" },
      { tag: "SCREEN 03", title: "SOP 交付看板", stat: "团队并发 5×" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const AA86MultiScreenFlow: React.FC<z.infer<typeof AA86MultiScreenFlowSchema>> = ({
  theme,
  transparentBg,
  title,
  screens,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", top: 220, left: 60, right: 60, fontSize: 50, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)" }}>
        {title}
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 32, padding: "120px 64px 0" }}>
        {screens.map((sc, idx) => {
          const sp = spring({ frame: frame - (cueFrames?.[idx] ?? (10 + idx * 14)), fps, config: { damping: 14, stiffness: 140 } });
          return (
            <div
              key={idx}
              style={{
                borderRadius: t.radiusCard,
                background: t.surface,
                border: `${t.borderWidth}px solid ${idx === 2 ? t.accent : t.borderStrong}`,
                boxShadow: t.cardShadow,
                padding: "36px 40px",
                transform: `translateX(${interpolate(sp, [0, 1], [160, (idx - 1) * 28])}px) rotate(-2deg)`,
                opacity: sp,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.accent, fontWeight: 900, marginBottom: 10 }}>{sc.tag}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 38, fontWeight: 900, color: t.ink }}>{sc.title}</span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 900, color: t.success }}>{sc.stat}</span>
              </div>
            </div>
          );
        })}
      </div>
    </StageShell>
  );
};
