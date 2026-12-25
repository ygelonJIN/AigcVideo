import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, ThemeIdSchema, ThemeTokens, THEMES } from "../../themes/tokens";

const BaseSchema = {
  theme: ThemeIdSchema.default("jack"),
  transparentBg: z.boolean().default(false),
  sourceText: z.string().default("来源：公开财报 / 市场数据整理"),
  cueFrames: z.array(z.number()).optional(),
};

const getCue = (cueFrames: number[] | undefined, idx: number, fallback: number) =>
  cueFrames && typeof cueFrames[idx] === "number" ? cueFrames[idx] : fallback;

/** 统一 NV01 级微点阵纸感舞台 + 3D 透视推拉相机 */
const Editorial3DStage: React.FC<{
  t: ThemeTokens;
  transparentBg: boolean;
  sourceText?: string;
  rx?: [number, number, number];
  ry?: [number, number, number];
  sc?: [number, number, number];
  children: React.ReactNode;
}> = ({
  t,
  transparentBg,
  sourceText,
  rx = [11, 5.5, 3.5],
  ry = [-16, -7, -3.5],
  sc = [0.89, 0.96, 1.01],
  children,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 96], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const dot = t.isDark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.08)";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.isDark ? t.surfaceDark : t.paper,
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
      }}
    >
      {!transparentBg && (
        <>
          <AbsoluteFill
            style={{
              backgroundImage: `radial-gradient(${dot} 1.5px, transparent 1.5px)`,
              backgroundSize: "28px 28px",
              pointerEvents: "none",
            }}
          />
          <AbsoluteFill
            style={{
              background: t.isDark
                ? "radial-gradient(ellipse 80% 58% at 50% 48%, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.48) 100%)"
                : "radial-gradient(ellipse 90% 65% at 50% 48%, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.06) 100%)",
              pointerEvents: "none",
            }}
          />
        </>
      )}

      <AbsoluteFill style={{ perspective: 1120, perspectiveOrigin: "50% 48%", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width: 980,
            paddingTop: 110,
            paddingBottom: 140,
            transformStyle: "preserve-3d",
            transform: `rotateX(${interpolate(p, [0, 0.5, 1], rx).toFixed(2)}deg) rotateY(${interpolate(p, [0, 0.5, 1], ry).toFixed(2)}deg) scale(${interpolate(p, [0, 0.5, 1], sc).toFixed(3)})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {children}
        </div>
      </AbsoluteFill>

      {sourceText && (
        <div
          style={{
            position: "absolute",
            right: 48,
            top: 1690,
            fontSize: 19,
            fontWeight: 600,
            fontFamily: FONT_MONO,
            color: t.inkMuted,
            opacity: 0.78,
            letterSpacing: 0.6,
          }}
        >
          {sourceText}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* 底部 NV01 同款精致勾选图例栏 */
const LegendCheckBar: React.FC<{
  t: ThemeTokens;
  items: Array<{ label: string; color: string; checked?: boolean }>;
}> = ({ t, items }) => (
  <div
    style={{
      marginTop: 32,
      padding: "14px 24px",
      borderRadius: 10,
      backgroundColor: t.surface,
      border: `1.5px solid ${t.borderStrong}`,
      boxShadow: `0 12px 28px rgba(0,0,0,0.08)`,
      display: "flex",
      alignItems: "center",
      gap: 26,
      flexWrap: "wrap",
      justifyContent: "center",
    }}
  >
    {items.map((it, i) => {
      const ck = it.checked !== false;
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: 4,
              backgroundColor: ck ? it.color : "transparent",
              border: `2px solid ${ck ? it.color : t.border}`,
              color: t.onAccent,
              fontSize: 14,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {ck ? "✓" : ""}
          </div>
          <span style={{ fontSize: 19, fontWeight: ck ? 800 : 600, color: ck ? t.ink : t.inkMuted }}>
            {it.label}
          </span>
        </div>
      );
    })}
  </div>
);

/* ============================================================================
 * NV04（重做版）· 报道原文 + 双段荧光划线 + 弹出式「核心关注点」注解卡
 * ========================================================================== */
export const NV04_PressReaderCalloutSchema = z.object({
  ...BaseSchema,
  outlet: z.string().default("REUTERS · MARKETS"),
  date: z.string().default("Nov 25, 2026"),
  headline: z.string().default("Nvidia's accounting is a focus of US SEC investigation, sources say"),
  lead: z.string().default("据知情人士透露，监管机构已围绕关联采购与收入确认展开问询。"),
  hl1: z.string().default("核心质疑集中在「循环融资」是否提前放大了当期账面营收。"),
  mid: z.string().default("与此同时，下游云厂商仍依赖表外担保维持大规模算力租赁。"),
  hl2: z.string().default("一旦资本开支放缓，链条两端可能同步触发估值重定价。"),
  calloutTitle: z.string().default("核心关注点"),
  callouts: z.array(z.string()).default(["关联收入占比是否虚高", "表外租金担保敞口", "现金流与利润背离度"]),
});

export const NV04_PressReaderCallout: React.FC<z.infer<typeof NV04_PressReaderCalloutSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  cueFrames,
  outlet,
  date,
  headline,
  lead,
  hl1,
  mid,
  hl2,
  calloutTitle,
  callouts,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const h1 = interpolate(frame, [getCue(cueFrames, 0, 14), getCue(cueFrames, 0, 14) + 28], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const h2 = interpolate(frame, [getCue(cueFrames, 1, 46), getCue(cueFrames, 1, 46) + 28], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const cardPop = spring({ frame: Math.max(0, frame - getCue(cueFrames, 2, 62)), fps, config: { damping: 14, stiffness: 140 } });

  return (
    <Editorial3DStage t={t} transparentBg={transparentBg} sourceText={sourceText} rx={[9, 4, 2]} ry={[-10, -4, -1]} sc={[0.92, 0.98, 1.02]}>
      <div style={{ width: 920, position: "relative" }}>
        {/* 报纸正文纸张 */}
        <div
          style={{
            width: "100%",
            borderRadius: 14,
            backgroundColor: t.surface,
            border: `1.5px solid ${t.borderStrong}`,
            boxShadow: `0 24px 64px rgba(0,0,0,0.14)`,
            overflow: "hidden",
          }}
        >
          {/* 顶部刊头 */}
          <div style={{ padding: "18px 40px", borderBottom: `1.5px solid ${t.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 19, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, letterSpacing: 2 }}>{outlet}</span>
            <span style={{ fontSize: 18, fontWeight: 600, fontFamily: FONT_MONO, color: t.inkMuted }}>{date}</span>
          </div>

          <div style={{ padding: "34px 42px 46px" }}>
            <div style={{ fontSize: 42, fontWeight: 900, color: t.ink, lineHeight: 1.24, marginBottom: 22 }}>
              {headline}
            </div>
            <div style={{ width: 84, height: 4, backgroundColor: t.accent, marginBottom: 26 }} />

            <div style={{ fontSize: 27, lineHeight: 1.62, color: t.inkSecondary, marginBottom: 16, fontWeight: 600 }}>{lead}</div>

            {/* 高亮句 1（真实马克笔笔触底层） */}
            <div style={{ position: "relative", padding: "8px 14px", marginBottom: 18, borderRadius: 6 }}>
              <div style={{ position: "absolute", left: 0, top: 4, bottom: 4, width: `${h1}%`, backgroundColor: t.highlight, opacity: 0.38, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: 0, bottom: 0, width: `${h1}%`, height: 4, backgroundColor: t.danger, borderRadius: 2 }} />
              <div style={{ position: "relative", fontSize: 29, lineHeight: 1.56, fontWeight: 900, color: t.ink }}>{hl1}</div>
            </div>

            <div style={{ fontSize: 27, lineHeight: 1.62, color: t.inkSecondary, marginBottom: 16, fontWeight: 600 }}>{mid}</div>

            {/* 高亮句 2 */}
            <div style={{ position: "relative", padding: "8px 14px", borderRadius: 6 }}>
              <div style={{ position: "absolute", left: 0, top: 4, bottom: 4, width: `${h2}%`, backgroundColor: t.accentSoft, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: 0, bottom: 0, width: `${h2}%`, height: 4, backgroundColor: t.accent, borderRadius: 2 }} />
              <div style={{ position: "relative", fontSize: 29, lineHeight: 1.56, fontWeight: 900, color: t.ink }}>{hl2}</div>
            </div>
          </div>
        </div>

        {/* 弹出式「核心关注点」悬浮批注卡（与原文重叠分层产生 3D 纵深） */}
        <div
          style={{
            marginTop: -26,
            marginLeft: 180,
            width: 710,
            borderRadius: 14,
            backgroundColor: t.surfaceDark,
            border: `2px solid ${t.highlight}`,
            boxShadow: `0 28px 66px rgba(0,0,0,0.36)`,
            padding: "26px 32px",
            boxSizing: "border-box",
            opacity: cardPop,
            transform: `translate3d(0, ${interpolate(cardPop, [0, 1], [44, 0])}px, 44px) scale(${interpolate(cardPop, [0, 1], [0.92, 1])})`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <span style={{ fontSize: 24, fontWeight: 900, color: t.highlight, letterSpacing: 1.5 }}>● {calloutTitle}</span>
            <span style={{ fontSize: 16, fontWeight: 700, fontFamily: FONT_MONO, color: t.inkMuted }}>KEY TAKEAWAYS</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {callouts.map((c, i) => {
              const cp = spring({ frame: Math.max(0, frame - (getCue(cueFrames, 2, 62) + i * 9)), fps, config: { damping: 14, stiffness: 150 } });
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, opacity: cp, transform: `translateX(${interpolate(cp, [0, 1], [18, 0])}px)` }}>
                  <span style={{ fontSize: 18, fontWeight: 900, fontFamily: FONT_MONO, color: t.onAccent, backgroundColor: t.danger, padding: "2px 10px", borderRadius: 4 }}>0{i + 1}</span>
                  <span style={{ fontSize: 25, fontWeight: 800, color: t.onAccent }}>{c}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Editorial3DStage>
  );
};

/* ============================================================================
 * NV07 · 3D 双轴对比图（柱体营收规模 + 折线增速/毛利率）
 * ========================================================================== */
export const NV07_DualAxisCompare3DSchema = z.object({
  ...BaseSchema,
  title: z.string().default("营收规模与毛利率同步走阔"),
  subtitle: z.string().default("Revenue vs Gross Margin"),
  quarters: z.array(z.string()).default(["Q1", "Q2", "Q3", "Q4", "Q1E", "Q2E"]),
  rev: z.array(z.number()).default([26, 30, 35, 39, 44, 51]),
  margin: z.array(z.number()).default([68, 71, 73, 75, 74, 77]),
});

export const NV07_DualAxisCompare3D: React.FC<z.infer<typeof NV07_DualAxisCompare3DSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  title,
  subtitle,
  quarters,
  rev,
  margin,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const W = 860;
  const H = 520;
  const step = W / quarters.length;
  const lineDraw = interpolate(frame, [20, 74], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  const linePts = margin.map((m, i) => [step * i + step / 2, H - ((m - 55) / 30) * (H - 80) - 40]);
  const pathD = linePts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");

  return (
    <Editorial3DStage t={t} transparentBg={transparentBg} sourceText={sourceText} rx={[12, 6, 4]} ry={[15, 7, 3]}>
      <div style={{ fontSize: 50, fontWeight: 900, color: t.ink, letterSpacing: 1 }}>{title}</div>
      <div style={{ fontSize: 20, fontWeight: 600, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 1.8, marginBottom: 42 }}>{subtitle}</div>

      <svg width={W + 84} height={H + 56} viewBox={`-42 0 ${W + 84} ${H + 56}`} style={{ overflow: "visible" }}>
        {[0.25, 0.5, 0.75, 1].map((r, i) => (
          <line key={i} x1={0} y1={H * (1 - r)} x2={W} y2={H * (1 - r)} stroke={t.inkMuted} strokeOpacity={0.25} strokeDasharray="5 6" strokeWidth={1.5} />
        ))}
        <line x1={0} y1={H} x2={W} y2={H} stroke={t.inkMuted} strokeWidth={1.5} />

        {rev.map((v, i) => {
          const p = spring({ frame: Math.max(0, frame - (4 + i * 7)), fps, config: { damping: 15, stiffness: 130 } });
          const bh = (v / 56) * (H - 60) * p;
          const x = step * i + step / 2 - 32;
          return (
            <g key={i}>
              <rect x={x} y={H - bh} width={64} height={bh} rx={6} fill={i >= 4 ? t.accentSecondary : t.accent} fillOpacity={i >= 4 ? 0.65 : 0.92} />
              <text x={step * i + step / 2} y={H - bh - 12} textAnchor="middle" fill={t.inkSecondary} fontSize={20} fontWeight={800} fontFamily={FONT_MONO}>
                ${v}B
              </text>
              <text x={step * i + step / 2} y={H + 34} textAnchor="middle" fill={t.inkMuted} fontSize={21} fontWeight={700} fontFamily={FONT_MONO}>
                {quarters[i]}
              </text>
            </g>
          );
        })}

        <path d={pathD} fill="none" stroke={t.danger} strokeWidth={4.5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lineDraw} />
        {linePts.map(([px, py], i) =>
          lineDraw >= i / (linePts.length - 1) ? (
            <circle key={i} cx={px} cy={py} r={8} fill={t.surface} stroke={t.danger} strokeWidth={3.5} />
          ) : null
        )}
      </svg>

      <LegendCheckBar
        t={t}
        items={[
          { label: "季度营收 ($B)", color: t.accent, checked: true },
          { label: "预期营收 (E)", color: t.accentSecondary, checked: true },
          { label: "毛利率 (%)", color: t.danger, checked: true },
        ]}
      />
    </Editorial3DStage>
  );
};

/* ============================================================================
 * NV08 · 3D 堆叠面积市场份额演变图
 * ========================================================================== */
export const NV08_StackedAreaMarketShare3DSchema = z.object({
  ...BaseSchema,
  title: z.string().default("数据中心算力份额演变"),
  subtitle: z.string().default("Market Share Shift (2022–2026)"),
  years: z.array(z.string()).default(["2022", "2023", "2024", "2025", "2026E"]),
});

export const NV08_StackedAreaMarketShare3D: React.FC<z.infer<typeof NV08_StackedAreaMarketShare3DSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  title,
  subtitle,
  years,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const W = 860;
  const H = 500;
  const reveal = interpolate(frame, [4, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const xs = years.map((_, i) => (i / (years.length - 1)) * W);
  const topA = [58, 72, 81, 79, 76].map((v) => H - (v / 100) * H);
  const topB = [82, 90, 94, 93, 92].map((v) => H - (v / 100) * H);

  const areaA = `M 0 ${H} ` + xs.map((x, i) => `L ${x} ${topA[i]}`).join(" ") + ` L ${W} ${H} Z`;
  const areaB = `M 0 ${topA[0]} ` + xs.map((x, i) => `L ${x} ${topB[i]}`).join(" ") + [...xs].reverse().map((x, i) => `L ${x} ${topA[xs.length - 1 - i]}`).join(" ") + " Z";
  const areaC = `M 0 0 L ${W} 0 L ${W} ${topB[topB.length - 1]} ` + [...xs].reverse().map((x, i) => `L ${x} ${topB[xs.length - 1 - i]}`).join(" ") + " Z";

  return (
    <Editorial3DStage t={t} transparentBg={transparentBg} sourceText={sourceText} rx={[10, 5, 3]} ry={[-14, -6, -2]}>
      <div style={{ fontSize: 50, fontWeight: 900, color: t.ink }}>{title}</div>
      <div style={{ fontSize: 20, fontWeight: 600, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 1.8, marginBottom: 42 }}>{subtitle}</div>

      <svg width={W + 84} height={H + 54} viewBox={`0 0 ${W + 84} ${H + 54}`} style={{ overflow: "visible" }}>
        <defs>
          <clipPath id="areaReveal">
            <rect x={0} y={0} width={W * reveal} height={H} />
          </clipPath>
        </defs>

        <g clipPath="url(#areaReveal)">
          <path d={areaC} fill={t.surfaceSub} />
          <path d={areaB} fill={t.accentSecondary} fillOpacity={0.78} />
          <path d={areaA} fill={t.accent} fillOpacity={0.92} />
        </g>

        {[0, 25, 50, 75, 100].map((v) => {
          const y = H - (v / 100) * H;
          return (
            <g key={v}>
              <line x1={0} y1={y} x2={W} y2={y} stroke={t.inkMuted} strokeOpacity={0.28} strokeDasharray="5 6" />
              <text x={W + 14} y={y + 6} fill={t.inkMuted} fontSize={19} fontWeight={700} fontFamily={FONT_MONO}>{v}%</text>
            </g>
          );
        })}

        {xs.map((x, i) => (
          <text key={years[i]} x={x} y={H + 34} textAnchor="middle" fill={t.inkMuted} fontSize={21} fontWeight={700} fontFamily={FONT_MONO}>
            {years[i]}
          </text>
        ))}

        <text x={W * 0.48} y={H * 0.66} textAnchor="middle" fill={t.onAccent} fontSize={36} fontWeight={900} opacity={reveal}>
          头部厂商 79%
        </text>
      </svg>

      <LegendCheckBar
        t={t}
        items={[
          { label: "头部 GPU 厂商", color: t.accent, checked: true },
          { label: "追赶者 ASIC", color: t.accentSecondary, checked: true },
          { label: "其它长尾", color: t.inkMuted, checked: false },
        ]}
      />
    </Editorial3DStage>
  );
};

/* ============================================================================
 * NV09 · 3D 财报利润瀑布图（正交连桥 + 精确增减额）
 * ========================================================================== */
export const NV09_EarningsWaterfall3DSchema = z.object({
  ...BaseSchema,
  title: z.string().default("100 亿营收，最后落袋多少利润"),
  subtitle: z.string().default("Income Statement Waterfall ($B)"),
  steps: z
    .array(z.object({ label: z.string(), start: z.number(), end: z.number(), val: z.string(), kind: z.enum(["base", "neg", "final"]) }))
    .default([
      { label: "总营收", start: 0, end: 100, val: "100", kind: "base" },
      { label: "营业成本", start: 74, end: 100, val: "-26", kind: "neg" },
      { label: "研发投入", start: 62, end: 74, val: "-12", kind: "neg" },
      { label: "税费其它", start: 53, end: 62, val: "-9", kind: "neg" },
      { label: "净利润", start: 0, end: 53, val: "53", kind: "final" },
    ]),
});

export const NV09_EarningsWaterfall3D: React.FC<z.infer<typeof NV09_EarningsWaterfall3DSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  cueFrames,
  title,
  subtitle,
  steps,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const W = 880;
  const H = 500;
  const colW = W / steps.length;

  return (
    <Editorial3DStage t={t} transparentBg={transparentBg} sourceText={sourceText} rx={[11, 5, 3]} ry={[-15, -6, -3]}>
      <div style={{ fontSize: 48, fontWeight: 900, color: t.ink }}>{title}</div>
      <div style={{ fontSize: 20, fontWeight: 600, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 1.8, marginBottom: 42 }}>{subtitle}</div>

      <svg width={W} height={H + 64} viewBox={`0 0 ${W} ${H + 64}`} style={{ overflow: "visible" }}>
        {[0, 25, 50, 75, 100].map((v) => (
          <line key={v} x1={0} y1={H - (v / 100) * H} x2={W} y2={H - (v / 100) * H} stroke={t.inkMuted} strokeOpacity={0.22} strokeDasharray="5 6" />
        ))}
        <line x1={0} y1={H} x2={W} y2={H} stroke={t.inkMuted} strokeWidth={1.5} />

        {steps.map((s, i) => {
          const st = getCue(cueFrames, i, 4 + i * 14);
          const p = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 14, stiffness: 135 } });
          const x = i * colW + colW / 2 - 48;
          const yTop = H - (s.end / 100) * H;
          const h = ((s.end - s.start) / 100) * H * p;
          const color = s.kind === "neg" ? t.danger : s.kind === "final" ? t.highlight : t.accent;
          const textColor = s.kind === "neg" ? t.danger : s.kind === "final" ? t.ink : t.accent;
          return (
            <g key={i}>
              {/* 正交虚线连桥 */}
              {i < steps.length - 1 && (
                <line
                  x1={x + 96}
                  y1={H - ((s.kind === "neg" ? s.start : s.end) / 100) * H}
                  x2={(i + 1) * colW + colW / 2 - 48}
                  y2={H - ((s.kind === "neg" ? s.start : s.end) / 100) * H}
                  stroke={t.inkMuted}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  opacity={p}
                />
              )}
              <rect x={x} y={yTop + (((s.end - s.start) / 100) * H - h)} width={96} height={h} rx={6} fill={color} />
              <text x={x + 48} y={yTop - 14} textAnchor="middle" fill={textColor} fontSize={28} fontWeight={900} fontFamily={FONT_MONO} opacity={p}>
                {s.val}
              </text>
              <text x={x + 48} y={H + 36} textAnchor="middle" fill={t.inkSecondary} fontSize={22} fontWeight={800}>
                {s.label}
              </text>
            </g>
          );
        })}
      </svg>

      <LegendCheckBar
        t={t}
        items={[
          { label: "营收基数", color: t.accent, checked: true },
          { label: "成本/费用扣减", color: t.danger, checked: true },
          { label: "净利润落袋", color: t.highlight, checked: true },
        ]}
      />
    </Editorial3DStage>
  );
};

/* ============================================================================
 * NV10 · 3D 四象限气泡定位矩阵
 * ========================================================================== */
export const NV10_ScatterQuadrantMatrix3DSchema = z.object({
  ...BaseSchema,
  title: z.string().default("算力赛道竞争象限"),
  subtitle: z.string().default("Growth vs Ecosystem Moat"),
  bubbles: z
    .array(z.object({ name: z.string(), x: z.number(), y: z.number(), r: z.number(), focus: z.boolean().optional() }))
    .default([
      { name: "英伟达", x: 78, y: 82, r: 58, focus: true },
      { name: "AMD", x: 58, y: 56, r: 38 },
      { name: "博通", x: 64, y: 68, r: 44 },
      { name: "自研 ASIC", x: 42, y: 62, r: 34 },
      { name: "传统 CPU", x: 24, y: 30, r: 36 },
    ]),
});

export const NV10_ScatterQuadrantMatrix3D: React.FC<z.infer<typeof NV10_ScatterQuadrantMatrix3DSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  cueFrames,
  title,
  subtitle,
  bubbles,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const W = 820;
  const H = 560;
  const pulse = 1 + Math.sin(frame * 0.16) * 0.08;

  return (
    <Editorial3DStage t={t} transparentBg={transparentBg} sourceText={sourceText} rx={[10, 5, 3]} ry={[14, 6, 2]}>
      <div style={{ fontSize: 50, fontWeight: 900, color: t.ink }}>{title}</div>
      <div style={{ fontSize: 20, fontWeight: 600, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 1.8, marginBottom: 38 }}>{subtitle}</div>

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible", backgroundColor: t.surface, borderRadius: 12, border: `1.5px solid ${t.borderStrong}` }}>
        <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke={t.inkMuted} strokeOpacity={0.35} strokeDasharray="6 6" />
        <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke={t.inkMuted} strokeOpacity={0.35} strokeDasharray="6 6" />

        <text x={W - 22} y={36} textAnchor="end" fill={t.accent} fontSize={20} fontWeight={800} opacity={0.6}>高壁垒 · 高增长</text>
        <text x={22} y={H - 20} fill={t.inkMuted} fontSize={20} fontWeight={700} opacity={0.5}>成熟低速</text>

        {bubbles.map((b, i) => {
          const p = spring({ frame: Math.max(0, frame - getCue(cueFrames, i, 6 + i * 10)), fps, config: { damping: 12, stiffness: 140 } });
          const cx = (b.x / 100) * W;
          const cy = H - (b.y / 100) * H;
          return (
            <g key={b.name} transform={`translate(${cx}, ${cy}) scale(${p})`}>
              {b.focus && <circle r={b.r * pulse + 12} fill="none" stroke={t.danger} strokeWidth={2.5} strokeDasharray="6 5" opacity={0.75} />}
              <circle r={b.r} fill={b.focus ? t.accent : t.accentSecondary} fillOpacity={b.focus ? 0.92 : 0.45} stroke={b.focus ? t.highlight : t.accent} strokeWidth={b.focus ? 3.5 : 2} />
              <text textAnchor="middle" y={7} fill={b.focus ? t.onAccent : t.ink} fontSize={b.focus ? 24 : 20} fontWeight={900}>
                {b.name}
              </text>
            </g>
          );
        })}
      </svg>
    </Editorial3DStage>
  );
};

/* ============================================================================
 * NV11 · 3D 排位对比横条图（含同比 Δ 涨跌角标）
 * ========================================================================== */
export const NV11_HorizontalRankDelta3DSchema = z.object({
  ...BaseSchema,
  title: z.string().default("全球算力资本开支排名"),
  subtitle: z.string().default("CapEx Ranking & YoY Delta ($B)"),
  rows: z
    .array(z.object({ name: z.string(), val: z.number(), delta: z.string(), up: z.boolean() }))
    .default([
      { name: "微软", val: 84, delta: "↑ +42%", up: true },
      { name: "Meta", val: 68, delta: "↑ +58%", up: true },
      { name: "谷歌", val: 62, delta: "↑ +31%", up: true },
      { name: "亚马逊", val: 59, delta: "↑ +24%", up: true },
      { name: "传统云", val: 28, delta: "↓ -9%", up: false },
    ]),
});

export const NV11_HorizontalRankDelta3D: React.FC<z.infer<typeof NV11_HorizontalRankDelta3DSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  cueFrames,
  title,
  subtitle,
  rows,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const maxV = 92;

  return (
    <Editorial3DStage t={t} transparentBg={transparentBg} sourceText={sourceText} rx={[11, 5, 3]} ry={[-13, -5, -2]}>
      <div style={{ fontSize: 50, fontWeight: 900, color: t.ink }}>{title}</div>
      <div style={{ fontSize: 20, fontWeight: 600, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 1.8, marginBottom: 46 }}>{subtitle}</div>

      <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 26 }}>
        {rows.map((r, i) => {
          const p = spring({ frame: Math.max(0, frame - getCue(cueFrames, i, 4 + i * 11)), fps, config: { damping: 15, stiffness: 135 } });
          const pct = (r.val / maxV) * 100 * p;
          return (
            <div key={r.name} style={{ display: "flex", alignItems: "center", gap: 22, opacity: p }}>
              <div style={{ width: 112, textAlign: "right", fontSize: 28, fontWeight: 900, color: i === 0 ? t.accent : t.ink }}>
                {r.name}
              </div>
              <div style={{ flex: 1, height: 52, borderRadius: 8, backgroundColor: t.surfaceSub, border: `1px solid ${t.border}`, position: "relative", overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", borderRadius: 7, backgroundColor: i === 0 ? t.accent : r.up ? t.accentSecondary : t.danger }} />
                <span style={{ position: "absolute", left: `min(${Math.max(8, pct - 12)}%, 84%)`, top: 10, fontSize: 24, fontWeight: 900, fontFamily: FONT_MONO, color: t.onAccent }}>
                  ${Math.round(r.val * p)}B
                </span>
              </div>
              <div style={{ width: 122, textAlign: "center", padding: "8px 0", borderRadius: 6, backgroundColor: r.up ? t.accentSoft : t.dangerSoft, color: r.up ? t.accent : t.danger, fontSize: 21, fontWeight: 900, fontFamily: FONT_MONO }}>
                {r.delta}
              </div>
            </div>
          );
        })}
      </div>
    </Editorial3DStage>
  );
};
