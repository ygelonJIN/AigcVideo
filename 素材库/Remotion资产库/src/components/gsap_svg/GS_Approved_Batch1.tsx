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
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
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
export const GS17EditorialAuditStampSchema = z.object({
  ...BaseDark,
  title: z.string().default("企业合规体检报告"),
  items: z.array(z.string()).default(["主体股权架构清晰", "对公收款渠道正规", "标准交付合同齐备"]),
  stampWord: z.string().default("合规过审"),

  cueFrames: z.array(z.number()).optional(),
});
export const GS17EditorialAuditStamp: React.FC<z.infer<typeof GS17EditorialAuditStampSchema>> = ({
  theme,
  transparentBg,
  title,
  items,
  stampWord,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const stampFrame = cueFrames?.[items.length] ?? 36;
  const stamp = spring({ frame: frame - stampFrame, fps, config: { damping: 10, stiffness: 180 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 56px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ position: "relative", width: "100%", padding: "54px 46px", borderRadius: t.radiusInner, backgroundColor: t.paper, color: t.paperInk, boxShadow: t.cardShadow, border: `2px solid ${t.border}` }}>
        <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 900, color: t.inkMuted, marginBottom: 10 }}>AUDIT REPORT // NO.2026-09</div>
        <div style={{ fontSize: 48, fontWeight: 900, marginBottom: 34, borderBottom: `3px solid ${t.paperInk}`, paddingBottom: 18 }}>{title}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {items.map((it, i) => {
            const chk = spring({ frame: frame - (cueFrames?.[i] ?? (8 + i * 8)), fps, config: { damping: 14, stiffness: 150 } });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 36, fontWeight: 800 }}>
                <span style={{ color: t.success, fontSize: 42, fontWeight: 900, transform: `scale(${chk})` }}>✓</span>
                <span>{it}</span>
              </div>
            );
          })}
        </div>
        {frame >= stampFrame && (
          <div style={{ position: "absolute", right: 44, bottom: 42, padding: "18px 34px", border: `7px solid ${t.stamp}`, borderRadius: t.radiusInner, color: t.stamp, fontSize: 46, fontWeight: 900, transform: `rotate(-12deg) scale(${interpolate(stamp, [0, 1], [2.4, 1])})`, opacity: stamp }}>{stampWord}</div>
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
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 56px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ width: "100%", padding: "46px 40px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: t.ink, marginBottom: 22 }}>{title}</div>
        <svg viewBox="0 0 840 440" style={{ width: "100%", height: 440 }}>
          <path d="M 40 380 L 180 350 L 320 365 L 470 260 L 620 190 L 750 86" fill="none" stroke={t.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="960" strokeDashoffset={960 * (1 - draw)} />
          {frame >= (cueFrames?.[1] ?? 32) && (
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
