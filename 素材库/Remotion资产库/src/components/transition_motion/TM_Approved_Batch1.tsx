import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { BaseJack, TmStage, tmCard } from "./shared";

// ============================================================================
// A100 <- TM31-ChatHeadsChain (react-motion demo1)
// ============================================================================
export const TM31ChatHeadsChainSchema = z.object({
  ...BaseJack,
  eyebrow: z.string().default("SPRING CHAIN"),
  title: z.string().default("五步企业化节点弹性联动"),
  nodes: z.array(z.string()).default(["手艺", "定价", "SOP", "证照", "公户"]),

  cueFrames: z.array(z.number()).optional(),
});
export const TM31ChatHeadsChain: React.FC<z.infer<typeof TM31ChatHeadsChainSchema>> = ({
  theme,
  transparentBg,
  eyebrow,
  title,
  nodes,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  return (
    <TmStage theme={theme} transparentBg={transparentBg} eyebrow={eyebrow} title={title}>
      <div
        style={tmCard(t, {
          width: "100%",
          height: 340,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          padding: "0 24px",
        })}
      >
        {nodes.map((n, i) => {
          const sp = spring({ frame: frame - (cueFrames?.[i] ?? (i * 7)), fps, config: { damping: 9, stiffness: 130 } });
          const waveY = Math.sin((frame - (cueFrames?.[i] ?? (i * 5))) * 0.14) * 18;
          return (
            <div
              key={i}
              style={{
                width: 136,
                height: 136,
                borderRadius: "50%",
                backgroundColor: i === 0 || i === 4 ? t.accent : t.surfaceSub,
                border: `4px solid ${t.accent}`,
                color: i === 0 || i === 4 ? "#FFFFFF" : t.ink,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: `translateY(${interpolate(sp, [0, 1], [120, 0]) + waveY * sp}px) scale(${0.6 + sp * 0.4})`,
                opacity: sp,
                boxShadow: `0 12px 30px ${t.accentGlow}`,
              }}
            >
              <span style={{ fontFamily: FONT_MONO, fontSize: 16, opacity: 0.8 }}>0{i + 1}</span>
              <span style={{ fontSize: 30, fontWeight: 900 }}>{n}</span>
            </div>
          );
        })}
      </div>
    </TmStage>
  );
};

// ============================================================================
// A101 <- TM57-ElasticBarComparison (motion)
// ============================================================================
export const TM57ElasticBarComparisonSchema = z.object({
  ...BaseJack,
  eyebrow: z.string().default("ELASTIC COMPARE"),
  title: z.string().default("标准化前后的可复制能力"),

  cueFrames: z.array(z.number()).optional(),
});
export const TM57ElasticBarComparison: React.FC<z.infer<typeof TM57ElasticBarComparisonSchema>> = ({
  theme,
  transparentBg,
  eyebrow,
  title,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const sp1 = spring({ frame: frame - (cueFrames?.[0] ?? 8), fps, config: { damping: 10, stiffness: 110 } });
  const sp2 = spring({ frame: frame - (cueFrames?.[1] ?? 20), fps, config: { damping: 10, stiffness: 110 } });
  return (
    <TmStage theme={theme} transparentBg={transparentBg} eyebrow={eyebrow} title={title}>
      <div
        style={tmCard(t, {
          width: "100%",
          height: 440,
          padding: "40px 44px",
          display: "flex",
          justifyContent: "space-around",
          alignItems: "flex-end",
        })}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div style={{ width: 160, height: 110 * sp1, borderRadius: t.radiusInner, backgroundColor: t.danger }} />
          <span style={{ fontSize: 24, fontWeight: 900 }}>个人作坊</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 160,
              height: 290 * sp2,
              borderRadius: t.radiusInner,
              backgroundColor: t.accent,
              boxShadow: `0 0 36px ${t.accentGlow}`,
            }}
          />
          <span style={{ fontSize: 24, fontWeight: 900, color: t.accent }}>企业化全包</span>
        </div>
      </div>
    </TmStage>
  );
};
