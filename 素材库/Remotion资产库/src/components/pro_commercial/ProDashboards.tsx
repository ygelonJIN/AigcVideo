import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { vgBase, vgBox, vgFg, VGStage, VGTitle } from "../visual_charts/VG_Shared";

// ============================================================================
// P11: Tremor 质感 2×2 高密度 KPI 仪表盘（大数字 + 环比 + 迷你折线 + 目标进度）
// ============================================================================
export const ProTremorKpiGridSchema = z.object({
  ...vgBase,
  title: z.string().default("企业商业化月度核心经营看板"),
  badge: z.string().default("KPI OVERVIEW"),
  period: z.string().default("2026年Q3 实时经营总览 / 单位：人民币"),
  cards: z
    .array(
      z.object({
        label: z.string(),
        prefix: z.string(),
        targetNum: z.number(),
        suffix: z.string(),
        delta: z.string(),
        positive: z.boolean(),
        goalPct: z.number(),
        goalText: z.string(),
        spark: z.array(z.number()),
      })
    )
    .default([
      {
        label: "月度对公回款额",
        prefix: "¥",
        targetNum: 84,
        suffix: ".6万",
        delta: "+42.8%",
        positive: true,
        goalPct: 88,
        goalText: "季度目标 88%",
        spark: [22, 30, 28, 46, 58, 72, 85],
      },
      {
        label: "企业综合税负率",
        prefix: "",
        targetNum: 5,
        suffix: ".2%",
        delta: "-9.4%",
        positive: true,
        goalPct: 94,
        goalText: "合规最优区间",
        spark: [82, 76, 68, 52, 41, 30, 22],
      },
      {
        label: "单客平均客单价",
        prefix: "¥",
        targetNum: 38,
        suffix: ",500",
        delta: "+2.6x",
        positive: true,
        goalPct: 82,
        goalText: "品牌溢价提升",
        spark: [18, 22, 34, 42, 56, 68, 79],
      },
      {
        label: "交付返工工时占比",
        prefix: "",
        targetNum: 4,
        suffix: ".1%",
        delta: "-24.5%",
        positive: false,
        goalPct: 91,
        goalText: "SOP 标准化达标",
        spark: [85, 74, 62, 48, 36, 20, 14],
      },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const ProTremorKpiGrid: React.FC<z.infer<typeof ProTremorKpiGridSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  period,
  cards,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "22px 24px 24px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 14,
              borderBottom: `1px solid ${t.border}`,
              marginBottom: 18,
            }}
          >
            <span style={{ fontSize: 18, fontWeight: 800, color: t.inkSecondary }}>{period}</span>
            <span
              style={{
                padding: "4px 12px",
                borderRadius: t.radiusTag,
                backgroundColor: t.accentSoft,
                color: t.accent,
                fontSize: 14,
                fontFamily: FONT_MONO,
                fontWeight: 900,
              }}
            >
              LIVE SYNC
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {cards.slice(0, 4).map((c, idx) => {
              const enter = spring({
                frame: Math.max(0, frame - (cueFrames?.[idx] ?? (6 + idx * 7))),
                fps,
                config: { damping: 16, stiffness: 140 },
              });
              const countP = interpolate(frame, [10 + idx * 7, 44 + idx * 7], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const curVal = Math.round(c.targetNum * countP);
              const pts = c.spark
                .map((v, i) => {
                  const x = (i / Math.max(1, c.spark.length - 1)) * 160;
                  const y = 48 - (v / 100) * 40;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .join(" ");
              const toneColor = c.positive ? t.accent : t.danger;

              return (
                <div
                  key={c.label + idx}
                  style={{
                    backgroundColor: t.surfaceSub,
                    borderRadius: t.radiusInner,
                    border: `1px solid ${t.borderStrong}`,
                    padding: "20px 20px 18px",
                    opacity: enter,
                    transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  {/* 顶部指标名 + 环比徽章 */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 18, fontWeight: 800, color: t.inkSecondary }}>{c.label}</span>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: t.radiusTag,
                        backgroundColor: c.positive ? t.successSoft : t.dangerSoft,
                        color: c.positive ? t.success : t.danger,
                        fontSize: 15,
                        fontFamily: FONT_MONO,
                        fontWeight: 900,
                      }}
                    >
                      {c.delta}
                    </span>
                  </div>

                  {/* 中部大数字 + 右侧迷你折线 */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                    <div style={{ fontSize: 44, fontFamily: FONT_MONO, fontWeight: 900, color: t.ink, lineHeight: 1 }}>
                      {c.prefix}
                      {curVal}
                      {c.suffix}
                    </div>
                    <svg width="160" height="52" viewBox="0 0 160 52">
                      <polyline
                        points={pts}
                        fill="none"
                        stroke={toneColor}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="280"
                        strokeDashoffset={280 * (1 - countP)}
                      />
                    </svg>
                  </div>

                  {/* 底部目标进度条 */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: t.inkMuted, fontWeight: 700, marginBottom: 6 }}>
                      <span>{c.goalText}</span>
                      <span style={{ fontFamily: FONT_MONO }}>{Math.round(c.goalPct * countP)}%</span>
                    </div>
                    <div style={{ height: 8, borderRadius: 4, backgroundColor: t.border, overflow: "hidden" }}>
                      <div
                        style={{
                          height: "100%",
                          width: `${c.goalPct * countP}%`,
                          backgroundColor: toneColor,
                          borderRadius: 4,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P12: 企业合规健康度总控仪表盘（半圆弧表盘 + 4 维体检得分条）
// ============================================================================
export const ProComplianceScoreboardSchema = z.object({
  ...vgBase,
  title: z.string().default("企业合规健康度体检总控台"),
  badge: z.string().default("HEALTH SCORE"),
  score: z.number().default(94),
  grade: z.string().default("AAA 级合规达标"),
  subText: z.string().default("全套工商 / 财税 / 用工 / 知产风控已通过"),
  items: z
    .array(
      z.object({
        name: z.string(),
        score: z.number(),
        status: z.string(),
        note: z.string(),
        warn: z.boolean(),
      })
    )
    .default([
      { name: "主体股权与工商架构", score: 96, status: "已规范", note: "双层架构隔离经营风险", warn: false },
      { name: "财税申报与三流合一", score: 95, status: "已规范", note: "进销项匹配无异常预警", warn: false },
      { name: "劳动合同与异地社保", score: 92, status: "已规范", note: "合规参保与外包协议齐备", warn: false },
      { name: "商标软著与知产归属", score: 88, status: "待补强", note: "核心品牌 35 类商标受理中", warn: true },
    ]),
});

export const ProComplianceScoreboard: React.FC<z.infer<typeof ProComplianceScoreboardSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  score,
  grade,
  subText,
  items,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const gaugeP = interpolate(frame, [6, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const curScore = Math.round(score * gaugeP);
  const badgePop = spring({ frame: Math.max(0, frame - 36), fps, config: { damping: 14, stiffness: 150 } });

  const r = 136;
  const semiCirc = Math.PI * r;
  const filled = semiCirc * (score / 100) * gaugeP;

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "24px 28px 26px" }}>
          {/* 上半部：半圆表盘 + 评级说明 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
              paddingBottom: 20,
              borderBottom: `1px solid ${t.border}`,
              marginBottom: 20,
            }}
          >
            <div style={{ position: "relative", width: 320, height: 182, flexShrink: 0 }}>
              <svg width="320" height="182" viewBox="0 0 320 182">
                <path
                  d="M 24 164 A 136 136 0 0 1 296 164"
                  fill="none"
                  stroke={t.surfaceSub}
                  strokeWidth="26"
                  strokeLinecap="round"
                />
                <path
                  d="M 24 164 A 136 136 0 0 1 296 164"
                  fill="none"
                  stroke={t.accent}
                  strokeWidth="26"
                  strokeLinecap="round"
                  strokeDasharray={`${filled} ${semiCirc}`}
                />
              </svg>
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 10,
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 64, fontFamily: FONT_MONO, fontWeight: 900, color: t.ink, lineHeight: 1 }}>
                  {curScore}
                </div>
                <div style={{ fontSize: 15, fontFamily: FONT_MONO, fontWeight: 800, color: t.inkMuted, marginTop: 4 }}>
                  SCORE / 100
                </div>
              </div>
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  alignSelf: "flex-start",
                  padding: "8px 16px",
                  borderRadius: t.radiusTag,
                  backgroundColor: t.accent,
                  color: vgFg(t),
                  fontSize: 20,
                  fontWeight: 900,
                  transform: `scale(${badgePop})`,
                }}
              >
                {grade}
              </div>
              <div style={{ fontSize: 22, fontWeight: 900, color: t.ink, lineHeight: 1.4 }}>{subText}</div>
              <div style={{ fontSize: 16, color: t.inkMuted, fontWeight: 700 }}>
                4 大核心合规模块实时巡检，异常项自动标红提示
              </div>
            </div>
          </div>

          {/* 下半部：4 维体检项 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {items.map((it, idx) => {
              const p = interpolate(frame, [16 + idx * 7, 46 + idx * 7], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const barColor = it.warn ? t.danger : t.accent;
              return (
                <div
                  key={it.name + idx}
                  style={{
                    backgroundColor: t.surfaceSub,
                    borderRadius: t.radiusInner,
                    border: `1px solid ${it.warn ? t.danger : t.border}`,
                    padding: "14px 18px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 20, fontWeight: 900, color: t.ink }}>{it.name}</span>
                      <span style={{ fontSize: 15, color: t.inkMuted, fontWeight: 600 }}>{it.note}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span
                        style={{
                          padding: "3px 10px",
                          borderRadius: t.radiusTag,
                          backgroundColor: it.warn ? t.dangerSoft : t.successSoft,
                          color: it.warn ? t.danger : t.success,
                          fontSize: 14,
                          fontWeight: 900,
                        }}
                      >
                        {it.status}
                      </span>
                      <span style={{ fontSize: 22, fontFamily: FONT_MONO, fontWeight: 900, color: barColor, width: 52, textAlign: "right" }}>
                        {Math.round(it.score * p)}
                      </span>
                    </div>
                  </div>
                  <div style={{ height: 8, borderRadius: 4, backgroundColor: t.border, overflow: "hidden", marginTop: 10 }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${it.score * p}%`,
                        backgroundColor: barColor,
                        borderRadius: 4,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P13: 高密度经营后台·实时订单与回款监控板（SaaS 商用后台质感）
// ============================================================================
export const ProOrderFunnelDashboardSchema = z.object({
  ...vgBase,
  title: z.string().default("企业化交付中台实时订单与回款监控"),
  badge: z.string().default("SAAS CONSOLE"),
  consoleName: z.string().default("AIGC 商业交付中台 / 财务看板"),
  kpis: z
    .array(z.object({ label: z.string(), value: z.string(), sub: z.string() }))
    .default([
      { label: "本月签约合同", value: "26 单", sub: "较上月 +9 单" },
      { label: "已到账对公款", value: "¥68.4万", sub: "回款率 96.2%" },
      { label: "标准交付中", value: "14 个", sub: "按期率 100%" },
    ]),
  bars: z
    .array(z.object({ day: z.string(), val: z.number() }))
    .default([
      { day: "周一", val: 42 },
      { day: "周二", val: 58 },
      { day: "周三", val: 49 },
      { day: "周四", val: 74 },
      { day: "周五", val: 92 },
      { day: "周六", val: 68 },
      { day: "周日", val: 84 },
    ]),
  feed: z
    .array(
      z.object({
        client: z.string(),
        plan: z.string(),
        amount: z.string(),
        status: z.string(),
      })
    )
    .default([
      { client: "杭州星辰空间设计", plan: "企业化全包年度版", amount: "+¥128,000", status: "已对公到账" },
      { client: "深圳极客制造工坊", plan: "合规架构与财税托管", amount: "+¥68,000", status: "已开具专票" },
      { client: "成都青禾美学机构", plan: "商业化增长陪跑季卡", amount: "+¥45,000", status: "交付启动中" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const ProOrderFunnelDashboard: React.FC<z.infer<typeof ProOrderFunnelDashboardSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  consoleName,
  kpis,
  bars,
  feed,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: 0 }}>
          {/* 仿 SaaS 顶栏 */}
          <div
            style={{
              backgroundColor: t.surfaceDark,
              color: t.onAccent,
              padding: "14px 22px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ display: "flex", gap: 7 }}>
                {t.windowDots.map((dot, i) => (
                  <span key={i} style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: dot, display: "inline-block" }} />
                ))}
              </div>
              <span style={{ fontSize: 17, fontWeight: 800, marginLeft: 6 }}>{consoleName}</span>
            </div>
            <span style={{ fontSize: 14, fontFamily: FONT_MONO, color: t.highlight, fontWeight: 800 }}>
              STATUS: ONLINE
            </span>
          </div>

          <div style={{ padding: "20px 24px 24px", display: "flex", flexDirection: "column", gap: 18 }}>
            {/* 顶部 3 栏 KPI */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
              {kpis.slice(0, 3).map((k, idx) => {
                const kp = spring({
                  frame: Math.max(0, frame - (cueFrames?.[idx] ?? (4 + idx * 5))),
                  fps,
                  config: { damping: 16, stiffness: 150 },
                });
                return (
                  <div
                    key={k.label}
                    style={{
                      backgroundColor: t.surfaceSub,
                      borderRadius: t.radiusInner,
                      border: `1px solid ${t.border}`,
                      padding: "14px 16px",
                      opacity: kp,
                      transform: `translateY(${interpolate(kp, [0, 1], [12, 0])}px)`,
                    }}
                  >
                    <div style={{ fontSize: 15, color: t.inkMuted, fontWeight: 700 }}>{k.label}</div>
                    <div style={{ fontSize: 32, fontFamily: FONT_MONO, fontWeight: 900, color: t.ink, marginTop: 4 }}>
                      {k.value}
                    </div>
                    <div style={{ fontSize: 14, color: t.accent, fontWeight: 800, marginTop: 4 }}>{k.sub}</div>
                  </div>
                );
              })}
            </div>

            {/* 中部近 7 日签约趋势柱图 */}
            <div
              style={{
                backgroundColor: t.surfaceSub,
                borderRadius: t.radiusInner,
                border: `1px solid ${t.border}`,
                padding: "16px 20px 14px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <span style={{ fontSize: 16, fontWeight: 900, color: t.ink }}>近 7 日对公回款走势</span>
                <span style={{ fontSize: 14, fontFamily: FONT_MONO, color: t.inkMuted, fontWeight: 700 }}>WEEKLY VOLUME</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${bars.length}, 1fr)`, gap: 14, alignItems: "end", height: 126 }}>
                {bars.map((b, idx) => {
                  const bp = interpolate(frame, [14 + idx * 4, 38 + idx * 4], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  });
                  const isPeak = b.val >= 90;
                  return (
                    <div key={b.day} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                      <div
                        style={{
                          width: "100%",
                          height: Math.max(8, (b.val / 100) * 96 * bp),
                          borderRadius: `${t.radiusTag}px ${t.radiusTag}px 2px 2px`,
                          backgroundColor: isPeak ? t.danger : t.accent,
                        }}
                      />
                      <span style={{ fontSize: 14, fontWeight: 700, color: t.inkMuted }}>{b.day}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 底部实时订单明细流 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 16, fontWeight: 900, color: t.inkSecondary }}>最新对公签约与回款动态</div>
              {feed.map((f, idx) => {
                const fp = spring({
                  frame: Math.max(0, frame - (cueFrames?.[idx] ?? (32 + idx * 8))),
                  fps,
                  config: { damping: 16, stiffness: 150 },
                });
                return (
                  <div
                    key={f.client + idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.3fr 1.2fr 140px 124px",
                      gap: 10,
                      alignItems: "center",
                      padding: "12px 16px",
                      borderRadius: t.radiusTag,
                      backgroundColor: t.surfaceSub,
                      border: `1px solid ${t.border}`,
                      opacity: fp,
                      transform: `translateX(${interpolate(fp, [0, 1], [18, 0])}px)`,
                    }}
                  >
                    <span style={{ fontSize: 18, fontWeight: 900, color: t.ink }}>{f.client}</span>
                    <span style={{ fontSize: 16, fontWeight: 600, color: t.inkSecondary }}>{f.plan}</span>
                    <span style={{ fontSize: 19, fontFamily: FONT_MONO, fontWeight: 900, color: t.accent, textAlign: "right" }}>
                      {f.amount}
                    </span>
                    <span
                      style={{
                        textAlign: "center",
                        padding: "4px 10px",
                        borderRadius: t.radiusTag,
                        backgroundColor: t.successSoft,
                        color: t.success,
                        fontSize: 14,
                        fontWeight: 900,
                      }}
                    >
                      {f.status}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </VGStage>
  );
};
