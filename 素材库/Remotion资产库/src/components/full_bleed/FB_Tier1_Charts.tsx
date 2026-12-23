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
 * FB-A117 · 单干天花板 vs 系统增长双曲线
 * ========================================================================== */
export const FB_A117_CeilingDualCurveSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("单干天花板 vs 系统增长曲线"),
  subtitle: z.string().default("SOLO CEILING VS SYSTEMIC GROWTH"),
  ceilingLabel: z.string().default("个人时间极限"),
  soloLabel: z.string().default("个人单干"),
  sysLabel: z.string().default("标准系统"),
  alertText: z.string().default("单干越忙越撞墙"),
});

export const FB_A117_CeilingDualCurve: React.FC<z.infer<typeof FB_A117_CeilingDualCurveSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, ceilingLabel, soloLabel, sysLabel, alertText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const prog = interpolate(frame, [cueFrames?.[0] ?? 6, (cueFrames?.[0] ?? 6) + 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 44)), fps, config: { damping: 12, stiffness: 150 } });
  const L = 88, T = 580, W = 912, H = 620;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "bottom_rise"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader
          t={t}
          title={title}
          subtitle={subtitle}
          legends={[
            { label: soloLabel, color: t.danger },
            { label: sysLabel, color: t.accent },
            { label: ceilingLabel, color: t.highlight, dashed: true },
          ]}
        />
        <svg width={W + 80} height={H + 80} viewBox={`-40 -20 ${W + 80} ${H + 80}`} style={{ position: "absolute", left: L - 40, top: T - 20, overflow: "visible" }}>
          {[0, 0.25, 0.5, 0.75, 1].map((r) => (
            <line key={r} x1={0} y1={H - r * H} x2={W} y2={H - r * H} stroke={r === 0 ? t.borderStrong : t.border} strokeWidth={r === 0 ? 2 : 1} strokeDasharray={r === 0 ? undefined : "6 8"} />
          ))}
          <line x1={0} y1={H * 0.52} x2={W} y2={H * 0.52} stroke={t.highlight} strokeWidth={3} strokeDasharray="12 10" />
          <text x={W - 6} y={H * 0.52 - 14} fill={t.highlight} fontSize={22} fontWeight={800} textAnchor="end">{ceilingLabel}</text>
          <path d={`M 20 ${H - 40} C 180 ${H - 90}, 280 ${H * 0.56}, 420 ${H * 0.54} C 560 ${H * 0.53}, 720 ${H * 0.55}, ${W - 10} ${H * 0.54}`} fill="none" stroke={t.danger} strokeWidth={7} strokeLinecap="round" strokeDasharray={1080} strokeDashoffset={1080 * (1 - prog)} />
          <path d={`M 20 ${H - 40} C 220 ${H - 70}, 360 ${H * 0.72}, 520 ${H * 0.48} C 680 ${H * 0.24}, 790 110, ${W - 10} 52`} fill="none" stroke={t.accent} strokeWidth={8} strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - prog)} />
        </svg>
        <div style={{ position: "absolute", right: 86, top: T + H * 0.58, padding: "12px 24px", borderRadius: t.radiusTag, backgroundColor: t.danger, color: t.onAccent, fontSize: 24, fontWeight: 900, boxShadow: "0 16px 34px rgba(0,0,0,0.4)", transform: `translateZ(46px) scale(${pop})` }}>
          {alertText}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A118 · 隐性试错成本指数级飙升
 * ========================================================================== */
export const FB_A118_NonlinearCostCurveSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("隐性试错成本指数级飙升"),
  subtitle: z.string().default("EXPONENTIAL REWORK COST CURVE"),
  legendA: z.string().default("失控返工成本"),
  legendB: z.string().default("规范托管成本"),
  calloutNum: z.string().default("3.8x"),
  calloutDesc: z.string().default("跨过临界点后的返工成本"),
});

export const FB_A118_NonlinearCostCurve: React.FC<z.infer<typeof FB_A118_NonlinearCostCurveSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, legendA, legendB, calloutNum, calloutDesc,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const prog = interpolate(frame, [cueFrames?.[0] ?? 6, (cueFrames?.[0] ?? 6) + 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 40)), fps, config: { damping: 13, stiffness: 140 } });
  const L = 88, T = 580, W = 912, H = 620;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_tr_glide"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} legends={[{ label: legendA, color: t.danger }, { label: legendB, color: t.accent, dashed: true }]} />
        <svg width={W + 80} height={H + 60} viewBox={`-40 -20 ${W + 80} ${H + 60}`} style={{ position: "absolute", left: L - 40, top: T - 20, overflow: "visible" }}>
          {[0, 0.25, 0.5, 0.75, 1].map((r) => (
            <line key={r} x1={0} y1={H - r * H} x2={W} y2={H - r * H} stroke={r === 0 ? t.borderStrong : t.border} strokeWidth={r === 0 ? 2 : 1} strokeDasharray={r === 0 ? undefined : "6 8"} />
          ))}
          <path d={`M 20 ${H - 36} C 300 ${H - 50}, 520 ${H - 95}, 660 ${H * 0.56} C 760 ${H * 0.34}, 835 160, ${W - 14} 38`} fill="none" stroke={t.danger} strokeWidth={9} strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - prog)} />
          <path d={`M 20 ${H - 36} C 320 ${H - 60}, 600 ${H - 110}, ${W - 14} ${H - 140}`} fill="none" stroke={t.accent} strokeWidth={5} strokeDasharray="10 8" strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", top: T + 34, left: L + 34, padding: "22px 30px", borderRadius: t.radiusCard, backgroundColor: t.surfaceDark, border: `2px solid ${t.danger}`, color: "#FFFFFF", boxShadow: "0 20px 44px rgba(0,0,0,0.45)", transform: `translateZ(54px) scale(${pop})` }}>
          <div style={{ fontSize: 64, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, lineHeight: 1 }}>{calloutNum}</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 10 }}>{calloutDesc}</div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A61 · 折线绘制 + 取景框锁定峰值
 * ========================================================================== */
export const FB_A61_MagnifyChartPeakSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("月度复购现金流走势"),
  subtitle: z.string().default("MONTHLY REPEAT CASHFLOW PEAK"),
  peakVal: z.string().default("¥82.4W 峰值"),
  values: z.array(z.number()).default([22, 28, 25, 42, 56, 52, 71, 88]),
  labels: z.array(z.string()).default(["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月"]),
});

export const FB_A61_MagnifyChartPeak: React.FC<z.infer<typeof FB_A61_MagnifyChartPeakSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, peakVal, values, labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const prog = interpolate(frame, [cueFrames?.[0] ?? 4, (cueFrames?.[0] ?? 4) + 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 42)), fps, config: { damping: 12, stiffness: 150 } });
  const L = 88, T = 590, W = 912, H = 610;
  const maxV = Math.max(100, ...values) * 1.1;
  const pts = values.map((v, i) => ({ x: (i / Math.max(1, values.length - 1)) * W, y: H - (v / maxV) * H }));
  const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const last = pts[pts.length - 1] ?? { x: W, y: 0 };

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "yaw_swing_rl"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <svg width={W + 100} height={H + 100} viewBox={`-60 -28 ${W + 100} ${H + 100}`} style={{ position: "absolute", left: L - 60, top: T - 28, overflow: "visible" }}>
          <defs>
            <clipPath id={`fb61-${theme}`}>
              <rect x="-10" y="-40" width={(W + 40) * prog} height={H + 90} />
            </clipPath>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((r) => (
            <g key={r}>
              <line x1={0} y1={H - r * H} x2={W} y2={H - r * H} stroke={r === 0 ? t.borderStrong : t.border} strokeWidth={r === 0 ? 2 : 1} strokeDasharray={r === 0 ? undefined : "6 8"} />
              <text x={-14} y={H - r * H + 6} fill={t.inkMuted} fontSize={19} fontFamily={FONT_MONO} fontWeight={700} textAnchor="end">{Math.round(maxV * r)}</text>
            </g>
          ))}
          {pts.map((p, i) => (
            <text key={i} x={p.x} y={H + 40} fill={t.inkMuted} fontSize={20} fontFamily={FONT_MONO} fontWeight={700} textAnchor="middle">{labels[i] ?? ""}</text>
          ))}
          <g clipPath={`url(#fb61-${theme})`}>
            <path d={path} fill="none" stroke={t.accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
            {pts.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={i === pts.length - 1 ? 10 : 5} fill={t.bgCanvas} stroke={t.accent} strokeWidth={4} />
            ))}
          </g>
          <g opacity={pop}>
            <circle cx={last.x} cy={last.y} r={42} fill="none" stroke={t.highlight} strokeWidth={4} strokeDasharray="10 6" />
          </g>
        </svg>
        <div style={{ position: "absolute", right: 74, top: T + last.y - 98, padding: "12px 26px", borderRadius: t.radiusTag, backgroundColor: t.accent, color: t.onAccent, fontSize: 30, fontWeight: 900, fontFamily: FONT_MONO, boxShadow: `0 16px 36px ${t.accentGlow}`, transform: `translateZ(56px) scale(${pop})` }}>
          {peakVal}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A133 · 多期 100% 堆叠成本与净利结构柱图
 * ========================================================================== */
export const FB_A133_StackedCostBarSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("多期 100% 成本与净利结构"),
  subtitle: z.string().default("100% STACKED COST & PROFIT MIX"),
  legendA: z.string().default("隐性内耗"),
  legendB: z.string().default("运营成本"),
  legendC: z.string().default("留存净利"),
  periods: z.array(z.object({ label: z.string(), a: z.number(), b: z.number(), c: z.number() })).default([
    { label: "现状", a: 34, b: 48, c: 18 },
    { label: "Q1", a: 22, b: 44, c: 34 },
    { label: "Q2", a: 14, b: 40, c: 46 },
    { label: "Q3", a: 8, b: 36, c: 56 },
  ]),
});

export const FB_A133_StackedCostBar: React.FC<z.infer<typeof FB_A133_StackedCostBarSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, legendA, legendB, legendC, periods,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const L = 84, T = 580, W = 912, H = 610;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "yaw_swing_lr"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} legends={[{ label: legendA, color: t.danger }, { label: legendB, color: t.accentSecondary }, { label: legendC, color: t.accent }]} />
        <div style={{ position: "absolute", left: L, top: T, width: W, height: H, display: "flex", alignItems: "flex-end", borderBottom: `2px solid ${t.borderStrong}` }}>
          {periods.map((d, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? i * 8)), fps, config: { damping: 14, stiffness: 120 } });
            const total = Math.max(1, d.a + d.b + d.c);
            const hA = (d.a / total) * (H - 36) * p;
            const hB = (d.b / total) * (H - 36) * p;
            const hC = (d.c / total) * (H - 36) * p;
            return (
              <div key={i} style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", position: "relative" }}>
                <div style={{ width: 112, display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: "8px 8px 0 0", boxShadow: "0 18px 34px rgba(0,0,0,0.3)" }}>
                  <div style={{ height: hC, backgroundColor: t.accent, display: "flex", alignItems: "center", justifyContent: "center", color: t.onAccent, fontSize: 24, fontWeight: 900, fontFamily: FONT_MONO }}>{d.c >= 12 ? `${d.c}%` : ""}</div>
                  <div style={{ height: hB, backgroundColor: t.accentSecondary, display: "flex", alignItems: "center", justifyContent: "center", color: t.onAccent, fontSize: 22, fontWeight: 800, fontFamily: FONT_MONO }}>{d.b >= 12 ? `${d.b}%` : ""}</div>
                  <div style={{ height: hA, backgroundColor: t.danger, display: "flex", alignItems: "center", justifyContent: "center", color: t.onAccent, fontSize: 22, fontWeight: 800, fontFamily: FONT_MONO }}>{d.a >= 10 ? `${d.a}%` : ""}</div>
                </div>
                <div style={{ position: "absolute", bottom: -46, fontSize: 26, fontWeight: 900, color: t.ink }}>{d.label}</div>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A103 · 前后两柱涨幅对比大屏
 * ========================================================================== */
export const FB_A103_GrowthBarsSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("标准化改造前后人效参考模型"),
  subtitle: z.string().default("BEFORE VS AFTER · EFFICIENCY INDEX"),
  aLabel: z.string().default("个人作坊期"),
  aVal: z.number().default(35),
  bLabel: z.string().default("SOP 企业化"),
  bVal: z.number().default(82),
  unit: z.string().default("分"),
  sticker: z.string().default("+134%"),
  points: z.array(z.string()).default(["出餐/交付标准化", "减少师傅个人绑定", "多岗位并行协同"]),
});

export const FB_A103_GrowthBars: React.FC<z.infer<typeof FB_A103_GrowthBarsSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, aLabel, aVal, bLabel, bVal, unit, sticker, points,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pA = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 4)), fps, config: { damping: 14, stiffness: 120 } });
  const pB = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 18)), fps, config: { damping: 14, stiffness: 120 } });
  const maxV = Math.max(100, aVal, bVal) * 1.1;
  const baseH = 540;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_bl_push"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 72, right: 72, top: 580, height: baseH, display: "flex", alignItems: "flex-end", gap: 60 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 56, height: "100%", borderBottom: `2px solid ${t.borderStrong}` }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%", width: 150, position: "relative" }}>
              <div style={{ fontSize: 40, fontWeight: 900, fontFamily: FONT_MONO, color: t.inkMuted, marginBottom: 10 }}>{Math.round(aVal * pA)}{unit}</div>
              <div style={{ width: 128, height: (aVal / maxV) * (baseH - 70) * pA, borderRadius: "10px 10px 0 0", backgroundColor: t.isDark ? "rgba(255,255,255,0.2)" : t.borderStrong }} />
              <div style={{ position: "absolute", bottom: -46, fontSize: 24, fontWeight: 800, color: t.inkMuted, whiteSpace: "nowrap" }}>{aLabel}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%", width: 170, position: "relative" }}>
              <div style={{ fontSize: 48, fontWeight: 900, fontFamily: FONT_MONO, color: t.highlight, marginBottom: 10 }}>{Math.round(bVal * pB)}{unit}</div>
              <div style={{ width: 146, height: (bVal / maxV) * (baseH - 70) * pB, borderRadius: "10px 10px 0 0", background: `linear-gradient(180deg, ${t.accentSecondary} 0%, ${t.accent} 100%)`, boxShadow: `0 0 36px ${t.accentGlow}` }} />
              <div style={{ position: "absolute", bottom: -46, fontSize: 24, fontWeight: 900, color: t.highlight, whiteSpace: "nowrap" }}>{bLabel}</div>
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22, paddingBottom: 40 }}>
            <div style={{ alignSelf: "flex-start", padding: "12px 26px", borderRadius: t.radiusTag, backgroundColor: t.accent, color: t.onAccent, fontSize: 44, fontWeight: 900, fontFamily: FONT_MONO, boxShadow: `0 16px 36px ${t.accentGlow}`, transform: `translateZ(36px) scale(${pB})` }}>{sticker}</div>
            {points.map((pt, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, fontWeight: 800, color: t.ink, opacity: spring({ frame: Math.max(0, frame - 24 - i * 8), fps, config: { damping: 14 } }) }}>
                <span style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: t.highlight, flexShrink: 0 }} />
                <span>{pt}</span>
              </div>
            ))}
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A160 · 多期阶梯柱 + 浮空折线双轴图
 * ========================================================================== */
export const FB_A160_GrowthBarTrendSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("行业规模阶梯扩张曲线"),
  subtitle: z.string().default("MARKET SCALE · BARS & TRENDLINE"),
  peakBadge: z.string().default("6 年翻 3.2×"),
  bars: z.array(z.object({ year: z.string(), val: z.number(), label: z.string() })).default([
    { year: "2020", val: 28, label: "280亿" },
    { year: "2021", val: 36, label: "360亿" },
    { year: "2022", val: 48, label: "480亿" },
    { year: "2023", val: 62, label: "620亿" },
    { year: "2024", val: 78, label: "780亿" },
    { year: "2025", val: 92, label: "920亿" },
  ]),
});

export const FB_A160_GrowthBarTrend: React.FC<z.infer<typeof FB_A160_GrowthBarTrendSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, peakBadge, bars,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const L = 84, T = 590, W = 912, H = 610;
  const maxV = Math.max(100, ...bars.map((b) => b.val)) * 1.12;
  const slotW = W / Math.max(1, bars.length);
  const lineProg = interpolate(frame, [cueFrames?.[0] ?? 10, (cueFrames?.[0] ?? 10) + 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 44)), fps, config: { damping: 12, stiffness: 150 } });
  const pts = bars.map((b, i) => ({ x: (i + 0.5) * slotW, y: H - (b.val / maxV) * (H - 40) - 24 }));
  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_br_sweep"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: L, top: T, width: W, height: H, display: "flex", alignItems: "flex-end", borderBottom: `2px solid ${t.borderStrong}` }}>
          {bars.map((b, i) => {
            const p = spring({ frame: Math.max(0, frame - i * 6), fps, config: { damping: 14, stiffness: 120 } });
            return (
              <div key={i} style={{ flex: 1, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", position: "relative" }}>
                <div style={{ fontSize: 22, fontWeight: 900, fontFamily: FONT_MONO, color: t.inkSecondary, marginBottom: 8, opacity: p }}>{b.label}</div>
                <div style={{ width: slotW * 0.56, height: (b.val / maxV) * (H - 40) * p, borderRadius: "8px 8px 0 0", background: `linear-gradient(180deg, ${t.accentSecondary} 0%, ${t.accent} 100%)`, boxShadow: `0 0 22px ${t.accentGlow}` }} />
                <div style={{ position: "absolute", bottom: -46, fontSize: 23, fontWeight: 800, fontFamily: FONT_MONO, color: t.ink }}>{b.year}</div>
              </div>
            );
          })}
        </div>
        <svg width={W} height={H} style={{ position: "absolute", left: L, top: T, overflow: "visible", pointerEvents: "none" }}>
          <defs><clipPath id={`fb160-${theme}`}><rect x={0} y={-40} width={W * lineProg} height={H + 80} /></clipPath></defs>
          <g clipPath={`url(#fb160-${theme})`}>
            <path d={linePath} fill="none" stroke={t.highlight} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={8} fill={t.bgCanvas} stroke={t.highlight} strokeWidth={4} />)}
          </g>
        </svg>
        <div style={{ position: "absolute", left: L + 20, top: T + 18, padding: "12px 24px", borderRadius: t.radiusTag, backgroundColor: t.accent, color: t.onAccent, fontSize: 28, fontWeight: 900, fontFamily: FONT_MONO, boxShadow: `0 16px 34px ${t.accentGlow}`, transform: `translateZ(48px) scale(${pop})` }}>{peakBadge}</div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};
