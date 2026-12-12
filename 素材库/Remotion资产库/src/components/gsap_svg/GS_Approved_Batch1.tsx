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
  theme: ThemeIdSchema.default("editorial_gold"),
  transparentBg: z.boolean().default(false),
};

const BaseDark = {
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(false),
};

// A58 (GS15): RoughBoxCallout 财务明细单 + 红笔手绘框死异常项
export const GS15RoughBoxCalloutSchema = z.object({
  ...BaseEditorial,
  title: z.string().default("月度经营利润漏损清单"),
  rows: z.array(z.object({ k: z.string(), v: z.string(), bad: z.boolean() })).default([
    { k: "原材料采购成本", v: "¥142,000", bad: false },
    { k: "外贸中间商抽成", v: "-¥218,000", bad: true },
    { k: "团队基础人力", v: "¥68,000", bad: false },
  ]),
});
export const GS15RoughBoxCallout: React.FC<z.infer<typeof GS15RoughBoxCalloutSchema>> = ({
  theme,
  transparentBg,
  title,
  rows,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const boxP = spring({ frame: frame - 22, fps, config: { damping: 16, stiffness: 85 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 56px", opacity: exit }}>
      <div style={{ width: "100%", padding: "48px 42px", borderRadius: t.radiusCard, backgroundColor: "#F6F3EB", color: "#18181B", boxShadow: t.cardShadow }}>
        <div style={{ fontSize: 44, fontWeight: 900, marginBottom: 32 }}>{title}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {rows.map((r, i) => (
            <div key={i} style={{ position: "relative", display: "flex", justifyContent: "space-between", padding: "24px 28px", backgroundColor: "#FFFFFF", border: "1px solid #D4D4D8", borderRadius: 6 }}>
              <span style={{ fontSize: 32, fontWeight: 800 }}>{r.k}</span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 34, fontWeight: 900, color: r.bad ? "#E11D48" : "#18181B" }}>{r.v}</span>
              {r.bad && (
                <svg viewBox="0 0 800 90" preserveAspectRatio="none" style={{ position: "absolute", inset: -6, width: "calc(100% + 12px)", height: "calc(100% + 12px)" }}>
                  <path d="M 6 10 L 792 6 L 795 82 L 8 86 Z" fill="none" stroke="#E11D48" strokeWidth="6" strokeDasharray="1760" strokeDashoffset={1760 * (1 - boxP)} />
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A59 (GS16): RoughArrowDiagram 白板手绘因果箭头图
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
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const a1 = spring({ frame: frame - 14, fps, config: { damping: 16, stiffness: 90 } });
  const a2 = spring({ frame: frame - 30, fps, config: { damping: 16, stiffness: 90 } });
  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 56px", opacity: exit }}>
      <div style={{ width: "100%", padding: "54px 44px", borderRadius: t.radiusCard, backgroundColor: "#F7F6F1", color: "#141418", boxShadow: t.cardShadow, backgroundImage: "radial-gradient(rgba(20,20,24,0.12) 1.5px, transparent 1.5px)", backgroundSize: "26px 26px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          {nodes.map((n, i) => {
            const p = i === 0 ? 1 : i === 1 ? a1 : a2;
            return (
              <React.Fragment key={i}>
                <div style={{ padding: "26px 52px", borderRadius: 12, backgroundColor: i === 2 ? t.accent : "#FFFFFF", border: "3px solid #141418", fontSize: 44, fontWeight: 900, color: i === 2 ? "#FFFFFF" : "#141418", transform: `scale(${0.85 + p * 0.15}) rotate(${(i - 1) * 1.5}deg)`, opacity: p }}>{n}</div>
                {i < 2 && (
                  <svg viewBox="0 0 80 86" style={{ width: 80, height: 86 }}>
                    <path d="M 40 6 Q 52 42 40 76 M 24 58 L 40 78 L 56 58" fill="none" stroke="#E11D48" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="160" strokeDashoffset={160 * (1 - (i === 0 ? a1 : a2))} />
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
export const GS17EditorialAuditStampSchema = z.object({
  ...BaseDark,
  title: z.string().default("企业合规体检报告"),
  items: z.array(z.string()).default(["主体股权架构清晰", "对公收款渠道正规", "标准交付合同齐备"]),
  stampWord: z.string().default("合规过审"),
});
export const GS17EditorialAuditStamp: React.FC<z.infer<typeof GS17EditorialAuditStampSchema>> = ({
  theme,
  transparentBg,
  title,
  items,
  stampWord,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const stamp = spring({ frame: frame - 36, fps, config: { damping: 10, stiffness: 180 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 56px", opacity: exit }}>
      <div style={{ position: "relative", width: "100%", padding: "54px 46px", borderRadius: 10, backgroundColor: "#F6F3EB", color: "#141418", boxShadow: t.cardShadow, border: "2px solid #D6D1C4" }}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 900, color: "#666", marginBottom: 10 }}>AUDIT REPORT // NO.2026-09</div>
        <div style={{ fontSize: 48, fontWeight: 900, marginBottom: 34, borderBottom: "3px solid #141418", paddingBottom: 18 }}>{title}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {items.map((it, i) => {
            const chk = spring({ frame: frame - (8 + i * 8), fps, config: { damping: 14, stiffness: 150 } });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 36, fontWeight: 800 }}>
                <span style={{ color: "#16A34A", fontSize: 42, fontWeight: 900, transform: `scale(${chk})` }}>✓</span>
                <span>{it}</span>
              </div>
            );
          })}
        </div>
        {frame >= 36 && (
          <div style={{ position: "absolute", right: 44, bottom: 42, padding: "18px 34px", border: "7px solid #E11D48", borderRadius: 12, color: "#E11D48", fontSize: 46, fontWeight: 900, transform: `rotate(-12deg) scale(${interpolate(stamp, [0, 1], [2.4, 1])})`, opacity: stamp }}>{stampWord}</div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// A61 (GS26): MagnifyChartPeak 折线绘制 + 取景框锁定峰值拉出数据卡
export const GS26MagnifyChartPeakSchema = z.object({
  ...BaseEditorial,
  title: z.string().default("月度复购现金流走势"),
  peakVal: z.string().default("¥82.4W 峰值"),
});
export const GS26MagnifyChartPeak: React.FC<z.infer<typeof GS26MagnifyChartPeakSchema>> = ({
  theme,
  transparentBg,
  title,
  peakVal,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const draw = spring({ frame: frame - 4, fps, config: { damping: 18, stiffness: 70 } });
  const pop = spring({ frame: frame - 32, fps, config: { damping: 12, stiffness: 150 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 56px", opacity: exit }}>
      <div style={{ width: "100%", padding: "46px 40px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: t.ink, marginBottom: 22 }}>{title}</div>
        <svg viewBox="0 0 840 440" style={{ width: "100%", height: 440 }}>
          <path d="M 40 380 L 180 350 L 320 365 L 470 260 L 620 190 L 750 86" fill="none" stroke={t.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="960" strokeDashoffset={960 * (1 - draw)} />
          {frame >= 32 && (
            <g opacity={pop}>
              <circle cx="750" cy="86" r="34" fill="none" stroke={t.success} strokeWidth="5" />
              <rect x="460" y="28" width="240" height="66" rx="10" fill={t.success} />
              <text x="580" y="72" textAnchor="middle" fill="#FFFFFF" fontSize="30" fontWeight="900" fontFamily={FONT_MONO}>{peakVal}</text>
            </g>
          )}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
