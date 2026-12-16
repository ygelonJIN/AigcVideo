import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, ovBaseProps, ovCardStyle, OVHeader, OVStage, THEMES } from "./OV_Shared";

// ============================================================================
// A103 (原 OV07): GrowthBars — 前后两柱 + 涨幅贴纸 + 要点列
// ============================================================================
export const OV07GrowthBarsSchema = z.object({
  ...ovBaseProps,
  title: z.string().default("标准化改造前后人效参考模型"),
  aLabel: z.string().default("个人作坊期"),
  aVal: z.number().default(35),
  bLabel: z.string().default("SOP 企业化"),
  bVal: z.number().default(82),
  unit: z.string().default("分"),
  sticker: z.string().default("人效显著跃升"),
  points: z.array(z.string()).default(["出餐/交付标准化", "减少师傅个人绑定", "多岗位并行协同"]),

  cueFrames: z.array(z.number()).optional(),
});

export const OV07GrowthBars: React.FC<z.infer<typeof OV07GrowthBarsSchema>> = ({
  theme,
  transparentBg,
  title,
  aLabel,
  aVal,
  bLabel,
  bVal,
  unit,
  sticker,
  points,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pA = spring({ frame, fps, config: { damping: 14 } });
  const pB = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14 } });
  const pStick = spring({ frame: Math.max(0, frame - 30), fps, config: { damping: 10, stiffness: 160 } });

  return (
    <OVStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <OVHeader kicker="GROWTH BARS · 前后对照" title={title} t={t} />
        <div style={{ ...ovCardStyle(t), width: 880, padding: "44px 44px", display: "flex", gap: 40, alignItems: "flex-end" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 36, height: 400, position: "relative" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <div style={{ fontSize: 30, fontWeight: 900, fontFamily: FONT_MONO, color: t.inkMuted }}>{aVal}{unit}</div>
              <div style={{ width: 130, height: (aVal / 100) * 320 * pA, borderRadius: t.radiusInner, backgroundColor: t.surfaceSub, border: `2px solid ${t.borderStrong}` }} />
              <div style={{ fontSize: 24, fontWeight: 800, color: t.inkMuted }}>{aLabel}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <div style={{ padding: "8px 18px", borderRadius: t.radiusPill, backgroundColor: t.success, color: "#FFFFFF", fontSize: 22, fontWeight: 900, transform: `scale(${pStick}) rotate(-4deg)` }}>
                {sticker}
              </div>
              <div style={{ fontSize: 36, fontWeight: 900, fontFamily: FONT_MONO, color: t.accent }}>{bVal}{unit}</div>
              <div style={{ width: 140, height: (bVal / 100) * 320 * pB, borderRadius: t.radiusInner, backgroundColor: t.accent }} />
              <div style={{ fontSize: 24, fontWeight: 900, color: t.ink }}>{bLabel}</div>
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18, paddingBottom: 34 }}>
            <div style={{ fontSize: 22, fontFamily: FONT_MONO, fontWeight: 800, color: t.accent }}>KEY DRIVERS</div>
            {points.map((pt, i) => {
              const pp = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? (34 + i * 10))), fps, config: { damping: 14 } });
              return (
                <div key={i} style={{ padding: "18px 22px", borderRadius: t.radiusInner, backgroundColor: t.surfaceSub, fontSize: 25, fontWeight: 800, color: t.ink, opacity: pp, transform: `translateX(${interpolate(pp, [0, 1], [30, 0])}px)` }}>
                  0{i + 1}. {pt}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </OVStage>
  );
};
