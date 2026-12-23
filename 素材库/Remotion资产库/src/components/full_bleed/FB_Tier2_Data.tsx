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
 * FB-A132 · 高质感环形占比图 + 联动明细
 * ========================================================================== */
export const FB_A132_DonutBreakdownSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("传统小团队隐性成本占比拆解"),
  subtitle: z.string().default("HIDDEN COST BREAKDOWN"),
  centerValue: z.string().default("42.6万"),
  centerLabel: z.string().default("年度隐性损耗"),
  segments: z.array(z.object({ label: z.string(), pct: z.number(), amount: z.string(), desc: z.string() })).default([
    { label: "外包返工与沟通内耗", pct: 38, amount: "16.2万", desc: "多头对接反复推翻" },
    { label: "税负架构不合理多缴", pct: 29, amount: "12.4万", desc: "缺进项与公私混用" },
    { label: "获客转化漏损", pct: 21, amount: "8.9万", desc: "缺乏标准化成交体系" },
    { label: "用工与合规滞纳风险", pct: 12, amount: "5.1万", desc: "合同缺口与社保争议" },
  ]),
});

export const FB_A132_DonutBreakdown: React.FC<z.infer<typeof FB_A132_DonutBreakdownSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, rig,
  title, subtitle, centerValue, centerLabel, segments,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const sweep = interpolate(frame, [6, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const centerPop = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 140 } });
  const r = 176, sw = 54, circ = 2 * Math.PI * r;
  const total = Math.max(1, segments.reduce((a, s) => a + s.pct, 0));
  let cum = 0;
  const arcs = segments.map((s, i) => {
    const frac = s.pct / total;
    const len = frac * circ;
    const offset = -cum * circ;
    cum += frac;
    return { ...s, len, offset, color: i === 0 ? t.danger : t.chart[i % t.chart.length] };
  });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "left_dolly"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 56, right: 56, top: 560, display: "flex", alignItems: "center", gap: 44 }}>
          <div style={{ position: "relative", width: 440, height: 440, flexShrink: 0, transform: "translateZ(26px)" }}>
            <svg width="440" height="440" viewBox="0 0 440 440">
              <circle cx="220" cy="220" r={r} fill="none" stroke={t.surfaceSub} strokeWidth={sw} />
              <g transform="rotate(-90 220 220)">
                {arcs.map((a, i) => (
                  <circle key={i} cx="220" cy="220" r={r} fill="none" stroke={a.color} strokeWidth={sw} strokeDasharray={`${Math.max(0, a.len * sweep - 5)} ${circ}`} strokeDashoffset={a.offset * sweep} />
                ))}
              </g>
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${centerPop})` }}>
              <div style={{ fontSize: 21, fontWeight: 700, color: t.inkMuted }}>{centerLabel}</div>
              <div style={{ fontSize: 58, fontFamily: FONT_MONO, fontWeight: 900, color: t.ink, marginTop: 6 }}>{centerValue}</div>
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
            {arcs.map((a, i) => (
              <div key={i} style={{ padding: "18px 22px", borderRadius: t.radiusInner, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: a.color }} />
                    <span style={{ fontSize: 25, fontWeight: 900, color: t.ink }}>{a.label}</span>
                  </div>
                  <div style={{ fontSize: 19, color: t.inkMuted, marginTop: 4 }}>{a.desc}</div>
                </div>
                <div style={{ textAlign: "right", fontFamily: FONT_MONO }}>
                  <div style={{ fontSize: 32, fontWeight: 900, color: a.color }}>{a.pct}%</div>
                  <div style={{ fontSize: 19, color: t.inkSecondary }}>{a.amount}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A107 · 客户转化四层漏斗模型
 * ========================================================================== */
export const FB_A107_FunnelConvertSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("客户转化漏斗模型"),
  subtitle: z.string().default("CONVERSION FUNNEL · 4 STAGES"),
  stages: z.array(z.object({ label: z.string(), widthRatio: z.number().min(0.25).max(1) })).default([
    { label: "同城曝光 10,000", widthRatio: 1 },
    { label: "进店/咨询 2,400", widthRatio: 0.78 },
    { label: "首次成交 860", widthRatio: 0.58 },
    { label: "复购会员 420", widthRatio: 0.42 },
  ]),
});

export const FB_A107_FunnelConvert: React.FC<z.infer<typeof FB_A107_FunnelConvertSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, stages,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_tr_glide"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 64, right: 64, top: 575, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          {stages.map((s, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? i * 9)), fps, config: { damping: 14, stiffness: 120 } });
            const w = Math.round(920 * s.widthRatio);
            return (
              <div key={i} style={{ width: w * p, height: 118, borderRadius: t.radiusInner, backgroundColor: t.chart[i % t.chart.length], boxShadow: "0 18px 36px rgba(0,0,0,0.32)", display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF", fontSize: 38, fontWeight: 900, opacity: p, whiteSpace: "nowrap", overflow: "hidden", transform: `translateZ(${(stages.length - i) * 12}px)` }}>
                {s.label}
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A134 · 2×2 高密度 KPI 仪表盘
 * ========================================================================== */
export const FB_A134_TremorKpiGridSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("核心经营指标监控大屏"),
  subtitle: z.string().default("KEY PERFORMANCE DASHBOARD"),
  cards: z.array(z.object({ label: z.string(), value: z.string(), delta: z.string(), progress: z.number() })).default([
    { label: "月度营收", value: "¥128.4W", delta: "+24.6%", progress: 82 },
    { label: "客户复购率", value: "68.2%", delta: "+11.4%", progress: 68 },
    { label: "人效均值", value: "¥9.6W", delta: "+41.2%", progress: 91 },
    { label: "合规达标率", value: "98.5%", delta: "+18.0%", progress: 98 },
  ]),
});

export const FB_A134_TremorKpiGrid: React.FC<z.infer<typeof FB_A134_TremorKpiGridSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, cards,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_tl_drop"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 575, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32 }}>
          {cards.slice(0, 4).map((c, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? i * 8)), fps, config: { damping: 14, stiffness: 120 } });
            return (
              <div key={i} style={{ padding: "36px 32px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, boxShadow: t.cardShadow, display: "flex", flexDirection: "column", gap: 18, transform: `translateZ(${(i % 2) * 18}px) scale(${0.92 + p * 0.08})`, opacity: p }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 26, fontWeight: 800, color: t.inkSecondary }}>{c.label}</span>
                  <span style={{ fontSize: 22, fontWeight: 900, fontFamily: FONT_MONO, color: t.accentSecondary }}>{c.delta}</span>
                </div>
                <div style={{ fontSize: 64, fontWeight: 900, fontFamily: FONT_MONO, color: t.ink, lineHeight: 1 }}>{c.value}</div>
                <div style={{ width: "100%", height: 14, borderRadius: 7, backgroundColor: t.surfaceSub, overflow: "hidden", marginTop: 8 }}>
                  <div style={{ width: `${c.progress * p}%`, height: "100%", backgroundColor: t.accent, borderRadius: 7 }} />
                </div>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A135 · SaaS 经营后台实时订单与回款监控板
 * ========================================================================== */
export const FB_A135_OrderFunnelDashboardSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("实时订单与回款监控大屏"),
  subtitle: z.string().default("LIVE ORDER & SETTLEMENT STREAM"),
  rows: z.array(z.object({ name: z.string(), status: z.string(), amount: z.string(), ok: z.boolean() })).default([
    { name: "华东连锁门店 · 季度服务包", status: "已回款", amount: "¥48,000", ok: true },
    { name: "深圳设计工作室 · 合规托管", status: "已回款", amount: "¥26,500", ok: true },
    { name: "杭州电商团队 · 财税重塑", status: "审批中", amount: "¥34,000", ok: false },
    { name: "成都餐饮品牌 · 股权架构", status: "已回款", amount: "¥52,000", ok: true },
    { name: "苏州制造工厂 · 灵活用工", status: "已回款", amount: "¥64,800", ok: true },
  ]),
});

export const FB_A135_OrderFunnelDashboard: React.FC<z.infer<typeof FB_A135_OrderFunnelDashboardSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, rows,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "right_dolly"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 565, display: "flex", flexDirection: "column", gap: 20 }}>
          {rows.map((r, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? i * 7)), fps, config: { damping: 15, stiffness: 120 } });
            return (
              <div key={i} style={{ padding: "26px 32px", borderRadius: t.radiusInner, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, boxShadow: t.cardShadow, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-36, 0])}px)` }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: t.ink }}>{r.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                  <span style={{ padding: "6px 16px", borderRadius: t.radiusTag, backgroundColor: r.ok ? t.accentSoft : t.dangerSoft, color: r.ok ? t.accentSecondary : t.danger, fontSize: 20, fontWeight: 800 }}>{r.status}</span>
                  <span style={{ fontSize: 34, fontWeight: 900, fontFamily: FONT_MONO, color: t.ink, minWidth: 150, textAlign: "right" }}>{r.amount}</span>
                </div>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A159 · 三赛道 20 格 LED 点阵叠层板
 * ========================================================================== */
export const FB_A159_MultiRowWaffleStackSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("三大赛道渗透率全面爆发"),
  subtitle: z.string().default("MULTI-TRACK PENETRATION MATRIX"),
  tracks: z.array(z.object({ name: z.string(), fromPct: z.number(), toPct: z.number() })).default([
    { name: "CT 影像设备", fromPct: 10.1, toPct: 48.6 },
    { name: "超导 MR 磁共振", fromPct: 0.6, toPct: 41.6 },
    { name: "核医学核心设备", fromPct: 0.0, toPct: 73.8 },
  ]),
});

export const FB_A159_MultiRowWaffleStack: React.FC<z.infer<typeof FB_A159_MultiRowWaffleStackSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, tracks,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "bottom_rise"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 575, display: "flex", flexDirection: "column", gap: 38 }}>
          {tracks.slice(0, 3).map((tr, i) => {
            const p = interpolate(frame, [cueFrames?.[i] ?? 6 + i * 16, (cueFrames?.[i] ?? 6 + i * 16) + 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const cur = tr.fromPct + (tr.toPct - tr.fromPct) * p;
            const lit = Math.round((cur / 100) * 20);
            const col = i === 2 ? t.highlight : i === 1 ? t.accent : t.accentSecondary;
            return (
              <div key={i} style={{ padding: "30px 34px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, boxShadow: t.cardShadow, transform: `translateZ(${(2 - i) * 22}px)` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 22 }}>
                  <span style={{ fontSize: 34, fontWeight: 900, color: t.ink }}>{tr.name}</span>
                  <span style={{ fontSize: 52, fontWeight: 900, fontFamily: FONT_MONO, color: col }}>{cur.toFixed(1)}%</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 9 }}>
                  {Array.from({ length: 20 }, (_, idx) => (
                    <div key={idx} style={{ height: 38, borderRadius: 6, backgroundColor: idx < lit ? col : t.surfaceSub, border: idx < lit ? "none" : `1px solid ${t.border}` }} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A161 · 三栏 10×10 点阵市场格局展板
 * ========================================================================== */
export const FB_A161_ThreeColWaffleBoardSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("高端医疗设备市场格局"),
  subtitle: z.string().default("HIGH-END EQUIPMENT MARKET LANDSCAPE"),
  legendA: z.string().default("国产设备"),
  legendB: z.string().default("进口设备"),
  cols: z.array(z.object({ label: z.string(), lit: z.number() })).default([
    { label: "CT", lit: 49 },
    { label: "超导 MR", lit: 42 },
    { label: "核医学设备", lit: 74 },
  ]),
});

export const FB_A161_ThreeColWaffleBoard: React.FC<z.infer<typeof FB_A161_ThreeColWaffleBoardSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, legendA, legendB, cols,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "yaw_swing_lr"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} legends={[{ label: legendA, color: t.accent }, { label: legendB, color: t.surfaceSub }]} />
        <div style={{ position: "absolute", left: 56, right: 56, top: 590, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 28 }}>
          {cols.slice(0, 3).map((c, ci) => {
            const p = interpolate(frame, [cueFrames?.[ci] ?? 6 + ci * 12, (cueFrames?.[ci] ?? 6 + ci * 12) + 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const litCount = Math.round(c.lit * p);
            return (
              <div key={ci} style={{ padding: "24px 20px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, boxShadow: t.cardShadow, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `translateZ(${ci * 18}px)` }}>
                <div style={{ fontSize: 30, fontWeight: 900, color: t.ink }}>{c.label}</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 5, width: "100%" }}>
                  {Array.from({ length: 100 }, (_, idx) => {
                    const active = 99 - idx < litCount;
                    return <div key={idx} style={{ aspectRatio: "1 / 1", borderRadius: 3, backgroundColor: active ? t.accent : t.surfaceSub }} />;
                  })}
                </div>
                <div style={{ fontSize: 44, fontWeight: 900, fontFamily: FONT_MONO, color: t.accentSecondary }}>{litCount}%</div>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A156 · AB 股投票权拆分饼图
 * ========================================================================== */
export const FB_A156_DualClassEquityPieSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("同股不同权 · 控制权拆解"),
  subtitle: z.string().default("DUAL-CLASS EQUITY VOTING POWER"),
  aLabel: z.string().default("A 类股（实控人）"),
  aPct: z.number().default(6),
  aVote: z.string().default("投票权 51%+"),
  bLabel: z.string().default("B 类股（外部资本）"),
  bVote: z.string().default("仅享分红权"),
  conclusion: z.string().default("仅用极少股份，撬动全盘话语权"),
});

export const FB_A156_DualClassEquityPie: React.FC<z.infer<typeof FB_A156_DualClassEquityPieSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, aLabel, aPct, aVote, bLabel, bVote, conclusion,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const sweep = interpolate(frame, [cueFrames?.[0] ?? 4, (cueFrames?.[0] ?? 4) + 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 32)), fps, config: { damping: 14, stiffness: 130 } });
  const r = 200, circ = 2 * Math.PI * r;
  const aLen = (aPct / 100) * circ * sweep;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "yaw_swing_rl"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} legends={[{ label: aLabel, color: t.highlight }, { label: bLabel, color: t.accent }]} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
          <div style={{ position: "relative", width: 520, height: 520, transform: "translateZ(36px)" }}>
            <svg width="520" height="520" viewBox="0 0 520 520">
              <circle cx="260" cy="260" r={r} fill="none" stroke={t.accent} strokeWidth={96} opacity={0.85 * sweep} />
              <g transform="rotate(-90 260 260)">
                <circle cx="260" cy="260" r={r} fill="none" stroke={t.highlight} strokeWidth={112} strokeDasharray={`${aLen} ${circ}`} />
              </g>
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: 72, fontWeight: 900, fontFamily: FONT_MONO, color: t.highlight, lineHeight: 1 }}>{aPct}%</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: t.ink, marginTop: 8 }}>{aVote}</div>
              <div style={{ fontSize: 19, color: t.inkMuted, marginTop: 6 }}>{bVote}</div>
            </div>
          </div>
          <div style={{ padding: "18px 34px", borderRadius: t.radiusTag, backgroundColor: t.surfaceDark, border: `2px solid ${t.highlight}`, color: t.highlight, fontSize: 30, fontWeight: 900, boxShadow: `0 0 32px ${t.accentGlow}`, transform: `translateZ(48px) scale(${pop})` }}>
            {conclusion}
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};
