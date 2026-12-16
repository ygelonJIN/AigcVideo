import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { vgBase, vgBox, vgFg, VGStage, VGTitle } from "./VG_Shared";

// A117: 单干 vs 系统双曲线 + 天花板红虚线 + 悬浮警示卡
export const VGCeilingDualCurveSchema = z.object({
  ...vgBase,
  title: z.string().default("单干天花板 vs 系统增长曲线"),
  ceilingLabel: z.string().default("个人时间极限"),
  soloLabel: z.string().default("个人单干"),
  sysLabel: z.string().default("标准系统"),
  alertText: z.string().default("单干越忙越撞墙"),

  cueFrames: z.array(z.number()).optional(),
});
export const VGCeilingDualCurve: React.FC<z.infer<typeof VGCeilingDualCurveSchema>> = ({
  theme, transparentBg, title, ceilingLabel, soloLabel, sysLabel, alertText,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const prog = interpolate(frame, [cueFrames?.[0] ?? 8, (cueFrames?.[0] ?? 8) + 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 42)), fps, config: { damping: 12, stiffness: 150 } });
  const soloLen = 920;
  const sysLen = 1050;
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <VGTitle title={title} badge="GROWTH MODEL" t={t} />
        <div style={{ ...vgBox(t), padding: 28, position: "relative" }}>
          <svg width="880" height="420" viewBox="0 0 880 420">
            {/* 天花板虚线 */}
            <line x1="40" y1="215" x2="840" y2="215" stroke={t.danger} strokeWidth="4" strokeDasharray="12 10" />
            <text x="640" y="200" fill={t.danger} fontSize="21" fontWeight="800">{ceilingLabel}</text>
            {/* 单干曲线：冲到天花板后震荡停滞 */}
            <path
              d="M 50 370 C 180 340, 260 230, 380 225 C 500 220, 620 232, 820 228"
              fill="none" stroke={t.danger} strokeWidth="9" strokeLinecap="round"
              strokeDasharray={soloLen} strokeDashoffset={soloLen * (1 - prog)}
            />
            {/* 系统曲线：前期蓄力，中期突破天花板 */}
            <path
              d="M 50 370 C 210 355, 340 310, 470 220 C 600 130, 710 72, 820 42"
              fill="none" stroke={t.accent} strokeWidth="10" strokeLinecap="round"
              strokeDasharray={sysLen} strokeDashoffset={sysLen * (1 - prog)}
            />
          </svg>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 22, fontWeight: 800 }}>
            <span style={{ color: t.danger }}>● {soloLabel}</span>
            <span style={{ color: t.accent }}>● {sysLabel}</span>
          </div>
          <div style={{ position: "absolute", right: 34, bottom: 88, padding: "12px 22px", borderRadius: t.radiusInner, backgroundColor: t.danger, color: vgFg(t), fontSize: 22, fontWeight: 900, transform: `scale(${pop})` }}>
            {alertText}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A118: 3D 透视非线性飙升成本/收益双曲线 + 右侧放大 Callout 卡
export const VGNonlinearCostCurve3DSchema = z.object({
  ...vgBase,
  title: z.string().default("隐性试错成本指数级飙升"),
  calloutNum: z.string().default("3.8x"),
  calloutDesc: z.string().default("跨过临界点后的返工成本"),

  cueFrames: z.array(z.number()).optional(),
});
export const VGNonlinearCostCurve3D: React.FC<z.infer<typeof VGNonlinearCostCurve3DSchema>> = ({
  theme, transparentBg, title, calloutNum, calloutDesc,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const prog = interpolate(frame, [cueFrames?.[0] ?? 6, (cueFrames?.[0] ?? 6) + 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 38)), fps, config: { damping: 13, stiffness: 140 } });
  const len = 980;
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, perspective: 1200 }}>
        <VGTitle title={title} badge="COST CURVE" t={t} />
        <div style={{ ...vgBox(t), padding: 28, position: "relative", transform: "rotateX(8deg) rotateY(-4deg)" }}>
          <svg width="880" height="400" viewBox="0 0 880 400">
            <path d="M 40 350 L 840 350" stroke={t.borderStrong} strokeWidth="2" />
            <path
              d="M 50 340 C 260 336, 440 322, 580 250 C 700 185, 760 100, 815 36"
              fill="none" stroke={t.danger} strokeWidth="11" strokeLinecap="round"
              strokeDasharray={len} strokeDashoffset={len * (1 - prog)}
            />
            <path
              d="M 50 340 C 260 330, 480 315, 815 295"
              fill="none" stroke={t.accent} strokeWidth="7" strokeDasharray="10 8"
            />
          </svg>
          <div style={{ position: "absolute", top: 36, right: 32, padding: "18px 26px", borderRadius: t.radiusCard, backgroundColor: t.surfaceDark, border: `2px solid ${t.danger}`, color: "#FFFFFF", transform: `scale(${pop})` }}>
            <div style={{ fontSize: 52, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, lineHeight: 1 }}>{calloutNum}</div>
            <div style={{ fontSize: 20, fontWeight: 700, marginTop: 8 }}>{calloutDesc}</div>
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A119: 机械滚轮归零/飙升大数字计数器
export const VGOdometerZeroCounterSchema = z.object({
  ...vgBase,
  label: z.string().default("人工重复沟通耗时"),
  startNum: z.number().default(180),
  endNum: z.number().default(0),
  unit: z.string().default("小时/月"),
  subNote: z.string().default("标准化交付后自动清零"),
});
export const VGOdometerZeroCounter: React.FC<z.infer<typeof VGOdometerZeroCounterSchema>> = ({
  theme, transparentBg, label, startNum, endNum, unit, subNote,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = interpolate(frame, [10, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const val = Math.round(interpolate(p, [0, 1], [startNum, endNum]));
  const badgeP = spring({ frame: Math.max(0, frame - 55), fps, config: { damping: 12, stiffness: 160 } });
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ ...vgBox(t), maxWidth: 740, margin: "0 auto", padding: "44px 36px", display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div style={{ fontSize: 32, fontWeight: 900, color: t.ink }}>{label}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, padding: "24px 44px", borderRadius: t.radiusCard, backgroundColor: t.surfaceDark, border: `2.5px solid ${t.accent}` }}>
          <span style={{ fontSize: 116, fontWeight: 900, fontFamily: FONT_MONO, color: endNum < startNum ? t.highlight : t.accent, lineHeight: 1 }}>
            {val}
          </span>
          <span style={{ fontSize: 32, fontWeight: 800, color: "#FFFFFF" }}>{unit}</span>
        </div>
        <div style={{ padding: "12px 26px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: vgFg(t), fontSize: 26, fontWeight: 900, transform: `scale(${badgeP})` }}>
          {subNote}
        </div>
      </div>
    </VGStage>
  );
};

// A120: 多主体横向条形排名赛跑
export const VGRankRaceBarsSchema = z.object({
  ...vgBase,
  title: z.string().default("不同经营模式人效对比"),
  bars: z.array(z.object({ label: z.string(), value: z.number(), display: z.string() })).default([
    { label: "纯个人接单", value: 28, display: "28%" },
    { label: "松散外包", value: 46, display: "46%" },
    { label: "半流程化", value: 68, display: "68%" },
    { label: "全包系统", value: 94, display: "94%" },
  ]),

  cueFrames: z.array(z.number()).optional(),
});
export const VGRankRaceBars: React.FC<z.infer<typeof VGRankRaceBarsSchema>> = ({
  theme, transparentBg, title, bars,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const maxVal = Math.max(...bars.map((b) => b.value), 1);
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <VGTitle title={title} badge="RANKING" t={t} />
        <div style={{ ...vgBox(t), padding: 32, display: "flex", flexDirection: "column", gap: 22 }}>
          {bars.map((b, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? (i * 8))), fps, config: { damping: 16, stiffness: 100 } });
            const w = interpolate(p, [0, 1], [0, (b.value / maxVal) * 100]);
            const isTop = i === bars.length - 1;
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, fontWeight: 800 }}>
                  <span>{b.label}</span>
                  <span style={{ fontFamily: FONT_MONO, color: isTop ? t.accent : t.inkSecondary }}>{b.display}</span>
                </div>
                <div style={{ width: "100%", height: 32, borderRadius: t.radiusPill, backgroundColor: t.surfaceSub, overflow: "hidden" }}>
                  <div style={{ width: `${w}%`, height: "100%", borderRadius: t.radiusPill, backgroundColor: isTop ? t.accent : t.chart[i % t.chart.length] }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </VGStage>
  );
};

// A121: 百元/百分比价值拆解横条
export const VGValueSplitBar100Schema = z.object({
  ...vgBase,
  title: z.string().default("每 100 元营收的真实去向"),
  segments: z.array(z.object({ label: z.string(), pct: z.number() })).default([
    { label: "隐性耗损", pct: 45 },
    { label: "固定成本", pct: 30 },
    { label: "留存利润", pct: 25 },
  ]),
});
export const VGValueSplitBar100: React.FC<z.infer<typeof VGValueSplitBar100Schema>> = ({
  theme, transparentBg, title, segments,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame, fps, config: { damping: 15, stiffness: 100 } });
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <VGTitle title={title} badge="100% SPLIT" t={t} />
        <div style={{ ...vgBox(t), padding: 34, display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ width: "100%", height: 84, borderRadius: t.radiusInner, overflow: "hidden", display: "flex", transform: `scaleX(${p})`, transformOrigin: "left center" }}>
            {segments.map((seg, i) => {
              const bg = i === 0 ? t.danger : i === segments.length - 1 ? t.accent : t.chart[i % t.chart.length];
              return (
                <div key={i} style={{ width: `${seg.pct}%`, height: "100%", backgroundColor: bg, display: "flex", alignItems: "center", justifyContent: "center", color: vgFg(t), fontSize: 28, fontWeight: 900, fontFamily: FONT_MONO }}>
                  {seg.pct}%
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", justifyContent: "space-around", gap: 12 }}>
            {segments.map((seg, i) => {
              const bg = i === 0 ? t.danger : i === segments.length - 1 ? t.accent : t.chart[i % t.chart.length];
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 23, fontWeight: 800 }}>
                  <span style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: bg }} />
                  {seg.label} ({seg.pct}%)
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A122: 单条带面积渐变的趋势折线 + 峰值锚点圆环
export const VGAreaTrendPulseSchema = z.object({
  ...vgBase,
  title: z.string().default("标准化交付后的月度增长"),
  peakLabel: z.string().default("峰值 +215%"),

  cueFrames: z.array(z.number()).optional(),
});
export const VGAreaTrendPulse: React.FC<z.infer<typeof VGAreaTrendPulseSchema>> = ({
  theme, transparentBg, title, peakLabel,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const prog = interpolate(frame, [cueFrames?.[0] ?? 6, (cueFrames?.[0] ?? 6) + 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 46)), fps, config: { damping: 12, stiffness: 150 } });
  const pulse = 1 + Math.sin(frame * 0.18) * 0.14;
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <VGTitle title={title} badge="TREND PULSE" t={t} />
        <div style={{ ...vgBox(t), padding: 28, position: "relative" }}>
          <svg width="880" height="380" viewBox="0 0 880 380">
            <defs>
              <linearGradient id="vgAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={t.accent} stopOpacity="0.45" />
                <stop offset="100%" stopColor={t.accent} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path d="M 40 330 C 200 320, 350 250, 520 170 C 660 105, 740 72, 820 48 L 820 350 L 40 350 Z" fill="url(#vgAreaGrad)" opacity={prog} />
            <path d="M 40 330 C 200 320, 350 250, 520 170 C 660 105, 740 72, 820 48" fill="none" stroke={t.accent} strokeWidth="9" strokeLinecap="round" strokeDasharray={980} strokeDashoffset={980 * (1 - prog)} />
            <circle cx="820" cy="48" r={16 * pulse} fill={t.accent} opacity={pop} />
          </svg>
          <div style={{ position: "absolute", top: 34, right: 90, padding: "10px 22px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: vgFg(t), fontSize: 24, fontWeight: 900, transform: `scale(${pop})` }}>
            {peakLabel}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A123: 左右双大数字 + 中间趋势箭头/倍差胶囊
export const VGMetricDeltaPairSchema = z.object({
  ...vgBase,
  leftTitle: z.string().default("改造前"),
  leftNum: z.string().default("18 天"),
  rightTitle: z.string().default("系统化后"),
  rightNum: z.string().default("3 天"),
  deltaBadge: z.string().default("提速 6×"),
});
export const VGMetricDeltaPair: React.FC<z.infer<typeof VGMetricDeltaPairSchema>> = ({
  theme, transparentBg, leftTitle, leftNum, rightTitle, rightNum, deltaBadge,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const pop = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 11, stiffness: 150 } });
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ ...vgBox(t), padding: "40px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 18, transform: `scale(${p})` }}>
        <div style={{ flex: 1, padding: 26, borderRadius: t.radiusInner, backgroundColor: t.surfaceSub, textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: t.inkSecondary }}>{leftTitle}</div>
          <div style={{ fontSize: 64, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, marginTop: 10 }}>{leftNum}</div>
        </div>
        <div style={{ padding: "14px 24px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: vgFg(t), fontSize: 26, fontWeight: 900, transform: `scale(${pop})`, flexShrink: 0 }}>
          → {deltaBadge}
        </div>
        <div style={{ flex: 1, padding: 26, borderRadius: t.radiusInner, backgroundColor: t.surfaceDark, border: `2px solid ${t.accent}`, textAlign: "center" }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: "rgba(255,255,255,0.75)" }}>{rightTitle}</div>
          <div style={{ fontSize: 64, fontWeight: 900, fontFamily: FONT_MONO, color: t.highlight, marginTop: 10 }}>{rightNum}</div>
        </div>
      </div>
    </VGStage>
  );
};
