import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import {
  FONT_DISPLAY,
  FONT_MONO,
  THEMES,
  ThemeIdSchema,
} from "../../themes/tokens";

const BaseEditorial = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
};

const BaseDark = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
};

export const GS16RoughArrowDiagramSchema = z.object({
  ...BaseDark,
  nodes: z.array(z.string()).default(["查海关提单", "锁采购总监", "签年度大柜"]),
});
export const GS16RoughArrowDiagram: React.FC<z.infer<typeof GS16RoughArrowDiagramSchema>> = ({
  theme,
  transparentBg,
  nodes,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = 1;
  const a1 = spring({ frame: frame - 14, fps, config: { damping: 16, stiffness: 90 } });
  const a2 = spring({ frame: frame - 30, fps, config: { damping: 16, stiffness: 90 } });
  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 56px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ width: "100%", padding: "54px 44px", borderRadius: t.radiusCard, backgroundColor: t.paper, color: t.paperInk, boxShadow: t.cardShadow, backgroundImage: `radial-gradient(${t.gridColor} 1.5px, transparent 1.5px)`, backgroundSize: "26px 26px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          {nodes.map((n, i) => {
            const p = i === 0 ? 1 : i === 1 ? a1 : a2;
            return (
              <React.Fragment key={i}>
                <div style={{ padding: "26px 52px", borderRadius: t.radiusInner, backgroundColor: i === 2 ? t.accent : t.surface, border: `3px solid ${t.paperInk}`, fontSize: 44, fontWeight: 900, color: i === 2 ? t.onAccent : t.paperInk, transform: `scale(${0.85 + p * 0.15}) rotate(${(i - 1) * 1.5}deg)`, opacity: p }}>{n}</div>
                {i < 2 && (
                  <svg viewBox="0 0 80 86" style={{ width: 80, height: 86 }}>
                    <path d="M 40 6 Q 52 42 40 76 M 24 58 L 40 78 L 56 58" fill="none" stroke={t.stamp} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="160" strokeDashoffset={160 * (1 - (i === 0 ? a1 : a2))} />
                  </svg>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A60 (GS17): EditorialAuditStamp 审计报告单 + 手绘勾画 + 实体红章重砸
export const GS26MagnifyChartPeakSchema = z.object({
  ...BaseEditorial,
  title: z.string().default("月度复购现金流走势"),
  peakVal: z.string().default("¥82.4W 峰值"),

  cueFrames: z.array(z.number()).optional(),
});
export const GS26MagnifyChartPeak: React.FC<z.infer<typeof GS26MagnifyChartPeakSchema>> = ({
  theme,
  transparentBg,
  title,
  peakVal,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const draw = spring({ frame: frame - (cueFrames?.[0] ?? 4), fps, config: { damping: 18, stiffness: 70 } });
  const pop = spring({ frame: frame - (cueFrames?.[1] ?? 32), fps, config: { damping: 12, stiffness: 150 } });
  const exit = 1;
  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 56px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ width: "100%", padding: "46px 40px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, transformStyle: "preserve-3d", position: "relative" }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: t.ink, marginBottom: 22, transform: "translateZ(26px)" }}>{title}</div>
        <svg viewBox="0 0 840 440" style={{ width: "100%", height: 440, transform: "translateZ(0px)" }}>
          <path d="M 40 380 L 180 350 L 320 365 L 470 260 L 620 190 L 750 86" fill="none" stroke={t.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="960" strokeDashoffset={960 * (1 - draw)} />
          {frame >= (cueFrames?.[1] ?? 32) && (
            <g opacity={pop}>
              <circle cx="750" cy="86" r="34" fill="none" stroke={t.success} strokeWidth="5" />
            </g>
          )}
        </svg>
        {frame >= (cueFrames?.[1] ?? 32) && (
          <div style={{ position: "absolute", right: 170, top: 122, padding: "12px 26px", borderRadius: 12, backgroundColor: t.success, color: "#FFFFFF", fontSize: 30, fontWeight: 900, fontFamily: FONT_MONO, boxShadow: "0 18px 34px rgba(0,0,0,0.28)", opacity: pop, transform: `translateZ(64px) scale(${0.86 + pop * 0.14})` }}>
            {peakVal}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
