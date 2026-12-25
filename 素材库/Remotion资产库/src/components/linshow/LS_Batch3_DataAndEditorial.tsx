import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES } from "../../themes/tokens";
import { FullBleedBaseSchema, FullBleedCamera, FullBleedHeader, FullBleedStage } from "../full_bleed/FullBleedKit";
import { LsChip } from "./LinShowKit";

const getCue = (cueFrames: number[] | undefined, idx: number, fallback: number) =>
  cueFrames && typeof cueFrames[idx] === "number" ? cueFrames[idx] : fallback;

const Sweep: React.FC<{ color: string; period?: number; opacity?: number }> = ({
  color,
  period = 76,
  opacity = 0.2,
}) => {
  const frame = useCurrentFrame();
  const x = ((frame % period) / period) * 160 - 30;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "inherit", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: -30,
          bottom: -30,
          left: `${x}%`,
          width: "22%",
          transform: "skewX(-20deg)",
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          opacity,
        }}
      />
    </div>
  );
};

/* ============================================================================
 * LS16 · 报道原文多段荧光笔划词高亮（逐段扫出 + 扫光）
 * ========================================================================== */
export const LS16_EditorialMultiHighlightSchema = z.object({
  ...FullBleedBaseSchema,
  outlet: z.string().default("行业深度报道 · 摘录"),
  para1: z.string().default("2025 年下半年起，头部平台已不再满足于只做分发渠道，而是反向切入上游剧本与制作端。"),
  highlight1: z.string().default("整个行业的从业者，都在被 AI 剧的节奏倒逼重洗牌：上游攥着 IP，下游攥着流量。"),
  para2: z.string().default("与此同时，纯靠低成本搬运与粗制滥造的窗口期正在快速关闭，真正稀缺的是稳定运营能力。"),
  highlight2: z.string().default("有制作方的老板直接说：拿走永久版权，下游就很难再跟上。"),
});

export const LS16_EditorialMultiHighlight: React.FC<z.infer<typeof LS16_EditorialMultiHighlightSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  outlet,
  para1,
  highlight1,
  para2,
  highlight2,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const h1Start = getCue(cueFrames, 0, 12);
  const h2Start = getCue(cueFrames, 1, 52);
  const h1 = interpolate(frame, [h1Start, h1Start + 30], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const h2 = interpolate(frame, [h2Start, h2Start + 32], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_tl_drop"} tiltIntensity={tiltIntensity}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 392 }}>
          <div
            style={{
              width: 940,
              borderRadius: 24,
              backgroundColor: t.surface,
              border: `2px solid ${t.borderStrong}`,
              boxShadow: t.cardShadow,
              padding: "46px 48px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: 28,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 18, borderBottom: `1px solid ${t.border}` }}>
              <LsChip t={t} text={outlet} active />
              <span style={{ fontSize: 18, fontFamily: FONT_MONO, color: t.inkMuted }}>PRESS CLIP</span>
            </div>

            <div style={{ fontSize: 30, lineHeight: 1.62, color: t.inkMuted, fontWeight: 600 }}>{para1}</div>

            <div style={{ position: "relative", padding: "16px 20px", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${h1}%`, backgroundColor: t.danger }} />
              {h1 > 98 && <Sweep color={t.onAccent} period={68} opacity={0.22} />}
              <div style={{ position: "relative", fontSize: 32, lineHeight: 1.56, fontWeight: 900, color: h1 > 20 ? t.onAccent : t.ink }}>{highlight1}</div>
            </div>

            <div style={{ fontSize: 30, lineHeight: 1.62, color: t.inkMuted, fontWeight: 600 }}>{para2}</div>

            <div style={{ position: "relative", padding: "16px 20px", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${h2}%`, backgroundColor: t.accent }} />
              {h2 > 98 && <Sweep color={t.highlight} period={68} opacity={0.22} />}
              <div style={{ position: "relative", fontSize: 32, lineHeight: 1.56, fontWeight: 900, color: h2 > 20 ? t.onAccent : t.ink }}>{highlight2}</div>
            </div>
          </div>
        </AbsoluteFill>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS17 · 已正式升格入库 FB-A162-BrandGrowthBars（保留导出供 FullBleedStudioFolder 引用）
 * ========================================================================== */
export const LS17_BrandGrowthBarsSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("免费模式 vs 付费模式 · 月活爆发"),
  deltaBadge: z.string().default("↑ 4.2× 增速"),
  bars: z
    .array(z.object({ label: z.string(), oldVal: z.number(), newVal: z.number() }))
    .default([
      { label: "Q1", oldVal: 24, newVal: 32 },
      { label: "Q2", oldVal: 28, newVal: 58 },
      { label: "Q3", oldVal: 31, newVal: 86 },
      { label: "Q4", oldVal: 29, newVal: 122 },
    ]),
});

export const LS17_BrandGrowthBars: React.FC<z.infer<typeof LS17_BrandGrowthBarsSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  title,
  deltaBadge,
  bars,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const maxV = Math.max(...bars.map((b) => Math.max(b.oldVal, b.newVal))) * 1.15;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig="right_dolly" tiltIntensity={tiltIntensity}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 388 }}>
          <div style={{ fontSize: 48, fontWeight: 900, color: t.ink, marginBottom: 16 }}>{title}</div>
          <LsChip t={t} text={deltaBadge} active />

          <div
            style={{
              marginTop: 58,
              width: 880,
              height: 620,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-around",
              borderBottom: `3px solid ${t.borderStrong}`,
              paddingBottom: 22,
            }}
          >
            {bars.map((b, i) => {
              const p = spring({ frame: Math.max(0, frame - (8 + i * 10)), fps, config: { damping: 14, stiffness: 120 } });
              const hOld = (b.oldVal / maxV) * 480 * p;
              const hNew = (b.newVal / maxV) * 480 * p;
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
                    <div style={{ width: 64, height: hOld, borderRadius: "10px 10px 0 0", backgroundColor: t.surfaceSub, border: `2px solid ${t.border}` }} />
                    <div style={{ position: "relative", width: 72, height: hNew, borderRadius: "12px 12px 0 0", background: `linear-gradient(180deg, ${t.highlight} 0%, ${t.accent} 100%)`, boxShadow: `0 0 28px ${t.accentGlow}` }}>
                      <div style={{ position: "absolute", top: -44, left: -12, right: -12, textAlign: "center", fontSize: 28, fontWeight: 900, fontFamily: FONT_MONO, color: t.highlight }}>
                        {Math.round(b.newVal * p)}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, fontFamily: FONT_MONO, color: t.inkSecondary }}>{b.label}</div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS18 · 四节点正向增长飞轮（逐个上环 + 顺时针高速接力点亮 + 持续旋转）
 * ========================================================================== */
export const LS18_FlywheelGrowthLoopSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("免费短剧 · 正向增长飞轮"),
  subtitle: z.string().default("SELF-REINFORCING FLYWHEEL"),
  centerText: z.string().default("越免费\n越赚钱"),
  nodes: z.array(z.string()).default(["免费爆款", "时长暴涨", "广告增收", "补贴内容"]),
});

export const LS18_FlywheelGrowthLoop: React.FC<z.infer<typeof LS18_FlywheelGrowthLoopSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  subtitle,
  centerText,
  nodes,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const spin = interpolate(frame, [0, 120], [0, 360]);
  const coords = [
    { x: 0, y: -244 },
    { x: 266, y: 0 },
    { x: 0, y: 244 },
    { x: -266, y: 0 },
  ];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "yaw_swing_lr"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={388} />

        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 150 }}>
          <div style={{ position: "relative", width: 760, height: 680, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", width: 512, height: 512, borderRadius: "50%", border: `6px dashed ${t.accentSecondary}`, opacity: 0.65, transform: `rotate(${spin}deg)` }} />
            <div style={{ position: "relative", width: 228, height: 228, borderRadius: "50%", background: `linear-gradient(145deg, ${t.accent} 0%, ${t.surfaceDark} 100%)`, border: `4px solid ${t.highlight}`, boxShadow: `0 0 64px ${t.accentGlow}`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", fontSize: 40, fontWeight: 900, color: t.onAccent, textAlign: "center", whiteSpace: "pre-line", lineHeight: 1.25 }}>
              <Sweep color={t.highlight} period={64} opacity={0.22} />
              {centerText}
            </div>

            {nodes.slice(0, 4).map((label, i) => {
              const p = spring({ frame: Math.max(0, frame - getCue(cueFrames, i, 4 + i * 12)), fps, config: { damping: 14, stiffness: 130 } });
              const c = coords[i];
              const active = Math.floor(frame / 22) % 4 === i;
              return (
                <div
                  key={i}
                  style={{
                    position: "absolute",
                    padding: "24px 36px",
                    borderRadius: 20,
                    backgroundColor: active ? t.highlight : t.surface,
                    border: `3px solid ${active ? t.highlight : t.accent}`,
                    color: active ? t.onHighlight : t.ink,
                    fontSize: 34,
                    fontWeight: 900,
                    boxShadow: active ? `0 0 40px ${t.accentGlow}` : t.cardShadow,
                    transform: `translate3d(${c.x}px, ${c.y}px, 0) scale(${(interpolate(p, [0, 1], [0.55, 1]) * (active ? 1.1 : 1)).toFixed(3)})`,
                    opacity: p,
                  }}
                >
                  {label}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS19 · 成本拆解比例叠块（左块生长 + 右注逐条滑入 + 扫光）
 * ========================================================================== */
export const LS19_CostBreakdownStackSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("拍一部 100 集短剧 · 成本去哪了"),
  subtitle: z.string().default("UNIT COST STRUCTURE"),
  parts: z
    .array(z.object({ label: z.string(), pct: z.number(), cost: z.string() }))
    .default([
      { label: "投流买量", pct: 48, cost: "≈ 60 万" },
      { label: "拍摄制作", pct: 28, cost: "≈ 35 万" },
      { label: "剧本版权", pct: 14, cost: "≈ 18 万" },
      { label: "AI 降本空间", pct: 10, cost: "省 70%" },
    ]),
});

export const LS19_CostBreakdownStack: React.FC<z.infer<typeof LS19_CostBreakdownStackSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  subtitle,
  parts,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const cols = [t.danger, t.accent, t.accentSecondary, t.highlight];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_tr_glide"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={388} />

        <div style={{ position: "absolute", left: 82, right: 82, top: 552, display: "flex", gap: 36, alignItems: "stretch", height: 690 }}>
          <div style={{ width: 320, borderRadius: 22, overflow: "hidden", display: "flex", flexDirection: "column", gap: 10 }}>
            {parts.map((pt, i) => {
              const p = spring({ frame: Math.max(0, frame - getCue(cueFrames, i, 4 + i * 12)), fps, config: { damping: 15, stiffness: 125 } });
              const c = cols[i % cols.length];
              return (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    flex: pt.pct,
                    backgroundColor: c,
                    borderRadius: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    fontSize: 42,
                    fontWeight: 900,
                    fontFamily: FONT_MONO,
                    color: c === t.highlight ? t.onHighlight : t.onAccent,
                    opacity: p,
                    transform: `scaleY(${interpolate(p, [0, 1], [0.15, 1])})`,
                  }}
                >
                  <Sweep color={t.onAccent} period={64 + i * 12} opacity={0.18} />
                  {pt.pct}%
                </div>
              );
            })}
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 14 }}>
            {parts.map((pt, i) => {
              const p = spring({ frame: Math.max(0, frame - getCue(cueFrames, i, 10 + i * 12)), fps, config: { damping: 15, stiffness: 125 } });
              const c = cols[i % cols.length];
              return (
                <div
                  key={i}
                  style={{
                    flex: pt.pct,
                    borderRadius: 18,
                    backgroundColor: t.surface,
                    border: `2px solid ${c}`,
                    padding: "0 28px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    opacity: p,
                    transform: `translate3d(${interpolate(p, [0, 1], [54, 0])}px, 0, 0)`,
                  }}
                >
                  <span style={{ fontSize: 32, fontWeight: 900, color: t.ink, fontFamily: FONT_DISPLAY }}>{pt.label}</span>
                  <span style={{ fontSize: 32, fontWeight: 900, fontFamily: FONT_MONO, color: c }}>{pt.cost}</span>
                </div>
              );
            })}
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS20 · 旧打法 vs 新模式硬核对决墙（上下逐条砸入 + VS 脉冲）
 * ========================================================================== */
export const LS20_SplitVsComparisonSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("旧打法 vs 新模式"),
  subtitle: z.string().default("BUSINESS MODEL SHOWDOWN"),
  leftTitle: z.string().default("小程序付费时代"),
  leftPoints: z.array(z.string()).default(["高价买量投流", "第 10 集强制卡点", "单次转化即流失"]),
  rightTitle: z.string().default("红果免费 + 生态"),
  rightPoints: z.array(z.string()).default(["抖音天然流量池", "全集免费拉长时长", "广告 + AI 降本闭环"]),
});

export const LS20_SplitVsComparison: React.FC<z.infer<typeof LS20_SplitVsComparisonSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  subtitle,
  leftTitle,
  leftPoints,
  rightTitle,
  rightPoints,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const lIn = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 120 } });
  const rIn = spring({ frame: Math.max(0, frame - getCue(cueFrames, 0, 24)), fps, config: { damping: 15, stiffness: 120 } });
  const vsPulse = 1 + Math.sin(frame * 0.22) * 0.08;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_br_sweep"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={382} />

        <div style={{ position: "absolute", left: 70, right: 70, top: 538, display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ padding: "32px 38px", borderRadius: 24, backgroundColor: t.surface, border: `2px solid ${t.danger}`, boxShadow: t.cardShadow, opacity: lIn, transform: `translate3d(${interpolate(lIn, [0, 1], [-80, 0])}px, 0, 0)` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <span style={{ fontSize: 38, fontWeight: 900, color: t.danger }}>{leftTitle}</span>
              <LsChip t={t} text="OLD" danger />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {leftPoints.map((pt, i) => {
                const lp = spring({ frame: Math.max(0, frame - (10 + i * 7)), fps, config: { damping: 16, stiffness: 140 } });
                return (
                  <div key={i} style={{ fontSize: 29, fontWeight: 700, color: t.inkSecondary, opacity: lp, transform: `translate3d(${interpolate(lp, [0, 1], [-20, 0])}px, 0, 0)` }}>
                    ✕ {pt}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ alignSelf: "center", width: 88, height: 88, borderRadius: "50%", backgroundColor: t.highlight, color: t.onHighlight, fontSize: 32, fontWeight: 900, fontFamily: FONT_MONO, display: "flex", alignItems: "center", justifyContent: "center", margin: "-46px 0", zIndex: 5, boxShadow: `0 12px 32px rgba(0,0,0,0.45)`, transform: `scale(${vsPulse.toFixed(3)})` }}>
            VS
          </div>

          <div style={{ position: "relative", padding: "32px 38px", borderRadius: 24, background: `linear-gradient(135deg, ${t.accent} 0%, ${t.surfaceDark} 100%)`, border: `3px solid ${t.highlight}`, boxShadow: `0 24px 62px ${t.accentGlow}`, overflow: "hidden", opacity: rIn, transform: `translate3d(${interpolate(rIn, [0, 1], [80, 0])}px, 0, 0)` }}>
            <Sweep color={t.highlight} period={66} opacity={0.22} />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <span style={{ fontSize: 38, fontWeight: 900, color: t.onAccent }}>{rightTitle}</span>
              <LsChip t={t} text="NEW" active />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {rightPoints.map((pt, i) => {
                const rp = spring({ frame: Math.max(0, frame - (32 + i * 8)), fps, config: { damping: 16, stiffness: 140 } });
                return (
                  <div key={i} style={{ fontSize: 29, fontWeight: 800, color: t.onAccent, opacity: rp, transform: `translate3d(${interpolate(rp, [0, 1], [20, 0])}px, 0, 0)` }}>
                    ✓ {pt}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS21 · 三层实证结论卡（带底部动态进度标尺 + 替代纯空占位框）
 * ========================================================================== */
export const LS21_FramedVideoSpotlightSchema = z.object({
  ...FullBleedBaseSchema,
  badge: z.string().default("CASE PROOF"),
  title: z.string().default("工具降本后的真实产能"),
  metrics: z
    .array(z.object({ label: z.string(), before: z.string(), after: z.string(), pct: z.number() }))
    .default([
      { label: "单集制作周期", before: "3 天", after: "4 小时", pct: 86 },
      { label: "单集画面成本", before: "¥8000", after: "¥1200", pct: 85 },
      { label: "测试爆款试错", before: "1 部/月", after: "10 部/月", pct: 92 },
    ]),
});

export const LS21_FramedVideoSpotlight: React.FC<z.infer<typeof LS21_FramedVideoSpotlightSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  badge,
  title,
  metrics,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "top_pullback"} tiltIntensity={tiltIntensity}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 396 }}>
          <LsChip t={t} text={badge} active />
          <div style={{ marginTop: 18, fontSize: 50, fontWeight: 900, color: t.ink, marginBottom: 42 }}>{title}</div>

          <div style={{ width: 920, display: "flex", flexDirection: "column", gap: 26 }}>
            {metrics.map((m, i) => {
              const st = getCue(cueFrames, i, 6 + i * 18);
              const p = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 15, stiffness: 125 } });
              const w = interpolate(frame, [st, st + 28], [0, m.pct], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
              return (
                <div
                  key={i}
                  style={{
                    padding: "30px 34px",
                    borderRadius: 24,
                    backgroundColor: t.surface,
                    border: `2px solid ${t.borderStrong}`,
                    boxShadow: t.cardShadow,
                    opacity: p,
                    transform: `translate3d(0, ${interpolate(p, [0, 1], [36, 0])}px, 0)`,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
                    <span style={{ fontSize: 32, fontWeight: 900, color: t.ink }}>{m.label}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: FONT_MONO }}>
                      <span style={{ fontSize: 26, fontWeight: 700, color: t.inkMuted, textDecoration: "line-through" }}>{m.before}</span>
                      <span style={{ fontSize: 28, color: t.highlight }}>→</span>
                      <span style={{ fontSize: 38, fontWeight: 900, color: t.accent }}>{m.after}</span>
                    </div>
                  </div>
                  <div style={{ position: "relative", height: 18, borderRadius: 10, backgroundColor: t.surfaceSub, overflow: "hidden" }}>
                    <div style={{ position: "relative", width: `${w}%`, height: "100%", borderRadius: 10, background: `linear-gradient(90deg, ${t.accent} 0%, ${t.highlight} 100%)`, overflow: "hidden" }}>
                      <Sweep color={t.onAccent} period={58 + i * 8} opacity={0.28} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS22 · 全局棋局 2×2 收官总览矩阵（逐格弹入 + 终格高亮扫光）
 * ========================================================================== */
export const LS22_EndgameSummaryGridSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("一盘大棋 · 四个核心抓手"),
  subtitle: z.string().default("ENDGAME SUMMARY"),
  cells: z
    .array(z.object({ num: z.string(), title: z.string(), desc: z.string() }))
    .default([
      { num: "01", title: "上游 IP 源头", desc: "番茄小说批量供给剧本" },
      { num: "02", title: "AI 制作降本", desc: "即梦工具压缩拍摄门槛" },
      { num: "03", title: "免费入口分发", desc: "抖音引流 + 红果承接" },
      { num: "04", title: "广告商业闭环", desc: "巨量引擎把时长变现" },
    ]),
});

export const LS22_EndgameSummaryGrid: React.FC<z.infer<typeof LS22_EndgameSummaryGridSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  subtitle,
  cells,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "yaw_swing_rl"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={392} />

        <div style={{ position: "absolute", left: 80, right: 80, top: 558, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {cells.slice(0, 4).map((c, i) => {
            const st = getCue(cueFrames, i, 6 + i * 14);
            const sp = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 14, stiffness: 130 } });
            const isLast = i === 3;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  height: 312,
                  borderRadius: 24,
                  background: isLast ? `linear-gradient(145deg, ${t.accent} 0%, ${t.surfaceDark} 100%)` : t.surface,
                  border: `2px solid ${isLast ? t.highlight : t.borderStrong}`,
                  boxShadow: isLast ? `0 22px 58px ${t.accentGlow}` : t.cardShadow,
                  padding: "32px 30px",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  overflow: "hidden",
                  opacity: sp,
                  transform: `translate3d(0, ${interpolate(sp, [0, 1], [52, 0])}px, 0) scale(${interpolate(sp, [0, 1], [0.88, 1])})`,
                }}
              >
                {isLast && <Sweep color={t.highlight} period={64} opacity={0.25} />}
                <div style={{ fontSize: 44, fontWeight: 900, fontFamily: FONT_MONO, color: isLast ? t.highlight : t.accent }}>
                  {c.num}
                </div>
                <div>
                  <div style={{ fontSize: 38, fontWeight: 900, color: isLast ? t.onAccent : t.ink, marginBottom: 10 }}>
                    {c.title}
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: isLast ? t.onAccent : t.inkSecondary, lineHeight: 1.4 }}>
                    {c.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};
