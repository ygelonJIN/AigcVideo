import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell } from "./_shared";

export const AA12SwissNestedLayersSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  kicker: z.string().default("FIG. 05 / NESTED ARCHITECTURE"),
  title: z.string().default("三层企业护城河剖视图"),
  layers: z
    .array(
      z.object({
        code: z.string(),
        name: z.string(),
        desc: z.string(),
      })
    )
    .default([
      { code: "L1 · OUTER", name: "市场与流量层", desc: "全域内容获客 · 精准线索沉淀" },
      { code: "L2 · MIDDLE", name: "组织与交付层", desc: "标准化 SOP · 可复制团队产能" },
      { code: "L3 · CORE", name: "合规与品牌内核", desc: "主体财税风控 · 长期复利资产" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export type AA12SwissNestedLayersProps = z.infer<typeof AA12SwissNestedLayersSchema>;

export const AA12SwissNestedLayers: React.FC<AA12SwissNestedLayersProps> = ({
  theme,
  transparentBg,
  kicker,
  title,
  layers,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const sp0 = spring({ frame: frame - (cueFrames?.[0] ?? 6), fps, config: { damping: 16, stiffness: 130 } });
  const sp1 = spring({ frame: frame - (cueFrames?.[1] ?? 24), fps, config: { damping: 16, stiffness: 130 } });
  const sp2 = spring({ frame: frame - (cueFrames?.[2] ?? 42), fps, config: { damping: 14, stiffness: 145 } });

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid radialGlow={false}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 60px",
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            color: t.accentSecondary,
            letterSpacing: "0.18em",
            marginBottom: 14,
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontSize: 54,
            fontWeight: 900,
            color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)",
            marginBottom: 42,
          }}
        >
          {title}
        </div>

        {/* 外层 L1 */}
        <div
          style={{
            borderRadius: t.radiusCard,
            background: t.surface,
            border: `2px solid ${t.borderStrong}`,
            padding: "40px 38px",
            transform: `scale(${interpolate(sp0, [0, 1], [0.92, 1])})`,
            opacity: sp0,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 26 }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: t.inkMuted, fontWeight: 700 }}>
                {layers[0].code}
              </div>
              <div style={{ fontSize: 38, fontWeight: 900, color: t.ink }}>{layers[0].name}</div>
            </div>
            <div style={{ fontSize: 24, color: t.inkMuted }}>{layers[0].desc}</div>
          </div>

          {/* 中层 L2 */}
          <div
            style={{
              borderRadius: t.radiusCard,
              background: t.surfaceSub,
              border: `2px solid ${t.borderStrong}`,
              padding: "38px 34px",
              transform: `scale(${interpolate(sp1, [0, 1], [0.92, 1])})`,
              opacity: sp1,
            }}
          >
            <div style={{ marginBottom: 28 }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: t.accentSecondary, fontWeight: 700 }}>
                {layers[1].code}
              </div>
              <div style={{ fontSize: 36, fontWeight: 900, color: t.ink, marginTop: 4 }}>
                {layers[1].name}
              </div>
              <div style={{ fontSize: 24, color: t.inkMuted, marginTop: 6 }}>{layers[1].desc}</div>
            </div>

            {/* 核心层 L3 */}
            <div
              style={{
                borderRadius: t.radiusCard,
                background: t.accent,
                padding: "46px 38px",
                color: "#FFFFFF",
                boxShadow: `0 24px 60px ${t.accentGlow}`,
                transform: `scale(${interpolate(sp2, [0, 1], [0.88, 1])})`,
                opacity: sp2,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 800, opacity: 0.88 }}>
                {layers[2].code}
              </div>
              <div style={{ fontSize: 44, fontWeight: 900, marginTop: 10 }}>{layers[2].name}</div>
              <div style={{ fontSize: 28, marginTop: 14, opacity: 0.94 }}>{layers[2].desc}</div>
            </div>
          </div>
        </div>
      </div>
    </StageShell>
  );
};
