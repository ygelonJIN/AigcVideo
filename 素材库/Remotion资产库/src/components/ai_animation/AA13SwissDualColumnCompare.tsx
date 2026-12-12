import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell } from "./_shared";

export const AA13SwissDualColumnCompareSchema = z.object({
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(false),
  kicker: z.string().default("FIG. 06 / DUAL COLUMN"),
  title: z.string().default("单兵作战 vs 全包企业化"),
  leftTitle: z.string().default("传统单干"),
  rightTitle: z.string().default("一站式全包"),
  pairs: z
    .array(z.object({ left: z.string(), right: z.string() }))
    .default([
      { left: "口头报价，成交难", right: "标准方案，高客单" },
      { left: "个人收款，易触发风控", right: "正规对公，财税合规" },
      { left: "事必躬亲，分身乏术", right: "SOP 团队，稳定交付" },
      { left: "停工即断流，无沉淀", right: "品牌资产，持续复利" },
    ]),
});

export type AA13SwissDualColumnCompareProps = z.infer<typeof AA13SwissDualColumnCompareSchema>;

export const AA13SwissDualColumnCompare: React.FC<AA13SwissDualColumnCompareProps> = ({
  theme,
  transparentBg,
  kicker,
  title,
  leftTitle,
  rightTitle,
  pairs,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid radialGlow={false}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 56px",
        }}
      >
        <div
          style={{
            borderRadius: t.radiusCard,
            background: t.surface,
            border: `1.5px solid ${t.borderStrong}`,
            padding: "52px 42px",
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 20,
              color: t.inkMuted,
              borderBottom: `1.5px solid ${t.borderStrong}`,
              paddingBottom: 14,
              marginBottom: 22,
            }}
          >
            {kicker}
          </div>
          <div style={{ fontSize: 48, fontWeight: 900, color: t.ink, marginBottom: 36 }}>
            {title}
          </div>

          {/* 列头 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, marginBottom: 20 }}>
            <div
              style={{
                padding: "16px 24px",
                borderRadius: t.radiusInner,
                background: t.surfaceSub,
                border: `1.5px solid ${t.danger}`,
                fontSize: 30,
                fontWeight: 900,
                color: t.danger,
                textAlign: "center",
              }}
            >
              ✕ {leftTitle}
            </div>
            <div
              style={{
                padding: "16px 24px",
                borderRadius: t.radiusInner,
                background: t.accent,
                fontSize: 30,
                fontWeight: 900,
                color: "#FFFFFF",
                textAlign: "center",
              }}
            >
              ✓ {rightTitle}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {pairs.map((p, idx) => {
              const sp = spring({
                frame: frame - (12 + idx * 12),
                fps,
                config: { damping: 14, stiffness: 160 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 22,
                    opacity: sp,
                    transform: `translateY(${interpolate(sp, [0, 1], [34, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      padding: "26px 24px",
                      borderRadius: t.radiusInner,
                      background: t.surfaceSub,
                      border: `1px solid ${t.border}`,
                      fontSize: 28,
                      fontWeight: 700,
                      color: t.inkMuted,
                    }}
                  >
                    {p.left}
                  </div>
                  <div
                    style={{
                      padding: "26px 24px",
                      borderRadius: t.radiusInner,
                      background: t.surfaceSub,
                      border: `2px solid ${t.accent}`,
                      fontSize: 28,
                      fontWeight: 900,
                      color: t.ink,
                    }}
                  >
                    {p.right}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StageShell>
  );
};
