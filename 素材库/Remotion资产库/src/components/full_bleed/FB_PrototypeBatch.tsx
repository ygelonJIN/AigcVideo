import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import {
  FullBleedBaseSchema,
  FullBleedCamera,
  FullBleedHeader,
  FullBleedStage,
} from "./FullBleedKit";

/* ============================================================================
 * FB-A122 · 全屏演播室趋势面积/折线大屏
 * ========================================================================== */
const SeriesPointSchema = z.object({
  label: z.string(),
  a: z.number(),
  b: z.number().optional(),
});

export const FB_A122_AreaTrendPulseSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("标准化交付后的月度增长"),
  subtitle: z.string().default("ACTUAL VS BENCHMARK · MONTHLY INDEX"),
  legendA: z.string().default("系统化后增速"),
  legendB: z.string().default("行业基准线"),
  unit: z.string().default("%"),
  data: z.array(SeriesPointSchema).default([
    { label: "1月", a: 18, b: 14 },
    { label: "2月", a: 26, b: 18 },
    { label: "3月", a: 22, b: 16 },
    { label: "4月", a: 44, b: 21 },
    { label: "5月", a: 62, b: 24 },
    { label: "6月", a: 58, b: 26 },
    { label: "7月", a: 84, b: 29 },
    { label: "8月", a: 112, b: 31 },
  ]),
  peakLabel: z.string().default("峰值 +112%"),
});

export const FB_A122_AreaTrendPulse: React.FC<z.infer<typeof FB_A122_AreaTrendPulseSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  cueFrames,
  rig,
  title,
  subtitle,
  legendA,
  legendB,
  unit,
  data,
  peakLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const drawStart = cueFrames?.[0] ?? 4;
  const prog = interpolate(frame, [drawStart, drawStart + 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const peakPop = spring({
    frame: Math.max(0, frame - (cueFrames?.[1] ?? 46)),
    fps,
    config: { damping: 12, stiffness: 150 },
  });
  const pulse = 1 + Math.sin(frame * 0.18) * 0.14;

  const chartLeft = 88;
  const chartTop = 590;
  const chartW = 912;
  const chartH = 620;
  const maxVal = Math.max(100, ...data.map((d) => Math.max(d.a, d.b ?? 0))) * 1.12;
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const ptsA = data.map((d, i) => ({
    x: (i / Math.max(1, data.length - 1)) * chartW,
    y: chartH - (d.a / maxVal) * chartH,
    d,
  }));
  const ptsB = data.map((d, i) => ({
    x: (i / Math.max(1, data.length - 1)) * chartW,
    y: chartH - ((d.b ?? 0) / maxVal) * chartH,
  }));

  const lineA = ptsA.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaA = `${lineA} L ${chartW} ${chartH} L 0 ${chartH} Z`;
  const lineB = ptsB.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const lastA = ptsA[ptsA.length - 1] ?? { x: chartW, y: 0 };

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "left_dolly"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader
          t={t}
          title={title}
          subtitle={subtitle}
          legends={[
            { label: legendA, color: t.accent },
            { label: legendB, color: t.danger, dashed: true },
          ]}
          top={396}
        />

        <svg
          width={chartW + 120}
          height={chartH + 110}
          viewBox={`-68 -28 ${chartW + 120} ${chartH + 110}`}
          style={{
            position: "absolute",
            left: chartLeft - 68,
            top: chartTop - 28,
            overflow: "visible",
          }}
        >
          <defs>
            <linearGradient id={`fbAreaGrad-${theme}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={t.accent} stopOpacity={t.isDark ? "0.42" : "0.28"} />
              <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
            </linearGradient>
            <clipPath id={`fbReveal-${theme}`}>
              <rect x="-10" y="-40" width={(chartW + 40) * prog} height={chartH + 90} />
            </clipPath>
          </defs>

          {yTicks.map((ratio) => {
            const y = chartH - ratio * chartH;
            const val = Math.round(maxVal * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={0}
                  y1={y}
                  x2={chartW}
                  y2={y}
                  stroke={ratio === 0 ? t.borderStrong : t.border}
                  strokeWidth={ratio === 0 ? 2 : 1}
                  strokeDasharray={ratio === 0 ? undefined : "6 8"}
                />
                <text x={-16} y={y + 6} fill={t.inkMuted} fontSize={19} fontFamily={FONT_MONO} fontWeight={700} textAnchor="end">
                  {val}
                  {unit}
                </text>
              </g>
            );
          })}

          {ptsA.map((p, i) => (
            <text key={i} x={p.x} y={chartH + 40} fill={t.inkMuted} fontSize={21} fontFamily={FONT_MONO} fontWeight={700} textAnchor="middle">
              {p.d.label}
            </text>
          ))}

          <g clipPath={`url(#fbReveal-${theme})`}>
            <path d={areaA} fill={`url(#fbAreaGrad-${theme})`} />
            <path d={lineB} fill="none" stroke={t.danger} strokeWidth={4} strokeDasharray="10 8" strokeLinecap="round" opacity={0.85} />
            <path d={lineA} fill="none" stroke={t.accentSecondary} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={0.22} />
            <path d={lineA} fill="none" stroke={t.accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            {ptsA.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={i === ptsA.length - 1 ? 8 : 5} fill={t.bgCanvas} stroke={t.accent} strokeWidth={3.5} />
            ))}
          </g>

          <g opacity={peakPop}>
            <circle cx={lastA.x} cy={lastA.y} r={22 * pulse} fill={t.accentSoft} />
            <circle cx={lastA.x} cy={lastA.y} r={10} fill={t.highlight} stroke={t.bgCanvas} strokeWidth={3} />
          </g>
        </svg>

        <div
          style={{
            position: "absolute",
            right: 84,
            top: chartTop + lastA.y - 78,
            padding: "10px 22px",
            borderRadius: t.radiusTag,
            backgroundColor: t.accent,
            color: t.onAccent,
            fontSize: 28,
            fontWeight: 900,
            fontFamily: FONT_MONO,
            boxShadow: `0 16px 36px ${t.accentGlow}`,
            transform: `translateZ(48px) scale(${peakPop})`,
            transformOrigin: "center right",
          }}
        >
          {peakLabel}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A108 · 全屏演播室分组对比柱图
 * ========================================================================== */
export const FB_A108_GroupedBarSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("季度人效与结构对比"),
  subtitle: z.string().default("EFFICIENCY COMPARISON · Q1–Q4"),
  legendA: z.string().default("优化前"),
  legendB: z.string().default("SOP 后"),
  unit: z.string().default(""),
  data: z
    .array(
      z.object({
        label: z.string(),
        a: z.number().min(0).max(120),
        b: z.number().min(0).max(120),
      })
    )
    .default([
      { label: "Q1", a: 38, b: 64 },
      { label: "Q2", a: 42, b: 78 },
      { label: "Q3", a: 45, b: 86 },
      { label: "Q4", a: 48, b: 96 },
    ]),
});

export const FB_A108_GroupedBar: React.FC<z.infer<typeof FB_A108_GroupedBarSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  cueFrames,
  rig,
  title,
  subtitle,
  legendA,
  legendB,
  unit,
  data,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const chartLeft = 88;
  const chartTop = 580;
  const chartW = 912;
  const chartH = 620;
  const maxVal = Math.max(100, ...data.map((d) => Math.max(d.a, d.b))) * 1.1;
  const yTicks = [0, 25, 50, 75, 100];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "right_dolly"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader
          t={t}
          title={title}
          subtitle={subtitle}
          legends={[
            { label: legendA, color: t.inkMuted },
            { label: legendB, color: t.accent },
          ]}
          top={396}
        />

        <svg
          width={chartW + 100}
          height={chartH + 40}
          viewBox={`-68 -20 ${chartW + 100} ${chartH + 40}`}
          style={{ position: "absolute", left: chartLeft - 68, top: chartTop - 20, overflow: "visible" }}
        >
          {yTicks.map((val) => {
            const y = chartH - (val / maxVal) * chartH;
            return (
              <g key={val}>
                <line
                  x1={0}
                  y1={y}
                  x2={chartW}
                  y2={y}
                  stroke={val === 0 ? t.borderStrong : t.border}
                  strokeWidth={val === 0 ? 2 : 1}
                  strokeDasharray={val === 0 ? undefined : "6 8"}
                />
                <text x={-16} y={y + 6} fill={t.inkMuted} fontSize={19} fontFamily={FONT_MONO} fontWeight={700} textAnchor="end">
                  {val}
                  {unit}
                </text>
              </g>
            );
          })}
        </svg>

        <div
          style={{
            position: "absolute",
            left: chartLeft,
            top: chartTop,
            width: chartW,
            height: chartH,
            display: "flex",
            alignItems: "flex-end",
          }}
        >
          {data.map((d, i) => {
            const delay = cueFrames?.[i] ?? i * 8;
            const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 14, stiffness: 120 } });
            const hA = Math.max(4, (d.a / maxVal) * chartH * p);
            const hB = Math.max(4, (d.b / maxVal) * chartH * p);

            return (
              <div key={i} style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end" }}>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: "100%" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: FONT_MONO, color: t.inkMuted, marginBottom: 8, opacity: p }}>
                      {Math.round(d.a * p)}
                      {unit}
                    </div>
                    <div style={{ width: 56, height: hA, borderRadius: "6px 6px 0 0", backgroundColor: t.isDark ? "rgba(255,255,255,0.22)" : t.borderStrong, border: `1px solid ${t.borderStrong}`, borderBottom: "none" }} />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
                    <div style={{ fontSize: 28, fontWeight: 900, fontFamily: FONT_MONO, color: t.accentSecondary, marginBottom: 8, opacity: p }}>
                      {Math.round(d.b * p)}
                      {unit}
                    </div>
                    <div style={{ width: 66, height: hB, borderRadius: "8px 8px 0 0", background: `linear-gradient(180deg, ${t.accentSecondary} 0%, ${t.accent} 100%)`, boxShadow: `0 0 24px ${t.accentGlow}`, border: `1px solid ${t.accentSecondary}`, borderBottom: "none" }} />
                  </div>
                </div>
                <div style={{ position: "absolute", bottom: -46, fontSize: 26, fontWeight: 900, fontFamily: FONT_MONO, color: t.ink }}>
                  {d.label}
                </div>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};
