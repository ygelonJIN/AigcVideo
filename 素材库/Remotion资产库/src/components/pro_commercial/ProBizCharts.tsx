import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { vgBase, vgBox, vgFg, VGStage, VGTitle } from "../visual_charts/VG_Shared";

// ============================================================================
// P07: 高质感环形占比图 + 联动明细卡（成本结构 / 税负拆解 / 营收构成）
// ============================================================================
export const ProDonutBreakdownSchema = z.object({
  ...vgBase,
  title: z.string().default("传统小团队隐性成本占比拆解"),
  badge: z.string().default("DONUT BREAKDOWN"),
  centerValue: z.string().default("42.6万"),
  centerLabel: z.string().default("年度隐性损耗"),
  segments: z
    .array(
      z.object({
        label: z.string(),
        pct: z.number(),
        amount: z.string(),
        desc: z.string(),
      })
    )
    .default([
      { label: "外包返工与沟通内耗", pct: 38, amount: "16.2万", desc: "多头对接反复推翻" },
      { label: "税负架构不合理多缴", pct: 29, amount: "12.4万", desc: "缺进项与公私混用" },
      { label: "获客转化漏损", pct: 21, amount: "8.9万", desc: "缺乏标准化成交体系" },
      { label: "用工与合规滞纳风险", pct: 12, amount: "5.1万", desc: "合同缺口与社保争议" },
    ]),
  footnote: z.string().default("一站式企业化托管后，以上四项隐性成本可压缩 65% 以上"),

  cueFrames: z.array(z.number()).optional(),
});

export const ProDonutBreakdown: React.FC<z.infer<typeof ProDonutBreakdownSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  centerValue,
  centerLabel,
  segments,
  footnote,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const sweep = interpolate(frame, [6, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const centerPop = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 14, stiffness: 140 } });

  const radius = 148;
  const strokeW = 46;
  const circ = 2 * Math.PI * radius;
  const totalPct = Math.max(1, segments.reduce((acc, s) => acc + s.pct, 0));

  let cum = 0;
  const arcs = segments.map((s, idx) => {
    const frac = s.pct / totalPct;
    const len = frac * circ;
    const offset = -cum * circ;
    cum += frac;
    const color = idx === 0 ? t.danger : t.chart[idx % t.chart.length];
    return { ...s, len, offset, color };
  });

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "28px 30px 26px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            {/* 左侧环形图 */}
            <div style={{ position: "relative", width: 380, height: 380, flexShrink: 0 }}>
              <svg width="380" height="380" viewBox="0 0 380 380">
                <circle
                  cx="190"
                  cy="190"
                  r={radius}
                  fill="none"
                  stroke={t.surfaceSub}
                  strokeWidth={strokeW}
                />
                <g transform="rotate(-90 190 190)">
                  {arcs.map((a, idx) => {
                    const visibleLen = Math.max(0, a.len * sweep - 4);
                    return (
                      <circle
                        key={a.label + idx}
                        cx="190"
                        cy="190"
                        r={radius}
                        fill="none"
                        stroke={a.color}
                        strokeWidth={idx === 0 ? strokeW + 6 : strokeW}
                        strokeDasharray={`${visibleLen} ${circ}`}
                        strokeDashoffset={a.offset * sweep}
                        strokeLinecap="butt"
                      />
                    );
                  })}
                </g>
              </svg>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `scale(${centerPop})`,
                }}
              >
                <div style={{ fontSize: 17, fontWeight: 800, color: t.inkMuted }}>{centerLabel}</div>
                <div style={{ fontSize: 48, fontFamily: FONT_MONO, fontWeight: 900, color: t.ink, lineHeight: 1.1, marginTop: 4 }}>
                  {centerValue}
                </div>
              </div>
            </div>

            {/* 右侧高密度明细列 */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
              {arcs.map((a, idx) => {
                const rowP = spring({
                  frame: Math.max(0, frame - (cueFrames?.[idx] ?? (14 + idx * 8))),
                  fps,
                  config: { damping: 16, stiffness: 140 },
                });
                return (
                  <div
                    key={a.label + idx}
                    style={{
                      backgroundColor: t.surfaceSub,
                      borderRadius: t.radiusInner,
                      border: `1px solid ${idx === 0 ? t.danger : t.border}`,
                      padding: "13px 16px",
                      opacity: rowP,
                      transform: `translateX(${interpolate(rowP, [0, 1], [18, 0])}px)`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <span style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: a.color, display: "inline-block" }} />
                        <span style={{ fontSize: 19, fontWeight: 900, color: t.ink }}>{a.label}</span>
                      </div>
                      <span style={{ fontSize: 22, fontFamily: FONT_MONO, fontWeight: 900, color: a.color }}>
                        {a.pct}%
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 6 }}>
                      <span style={{ fontSize: 15, color: t.inkMuted, fontWeight: 600 }}>{a.desc}</span>
                      <span style={{ fontSize: 17, fontFamily: FONT_MONO, fontWeight: 800, color: t.inkSecondary }}>
                        {a.amount}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              marginTop: 20,
              padding: "13px 18px",
              borderRadius: t.radiusInner,
              backgroundColor: t.accentSoft,
              color: t.ink,
              fontSize: 18,
              fontWeight: 800,
              textAlign: "center",
            }}
          >
            {footnote}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P08: 多级桑基资金/转化流向图（营收 → 成本/税费 → 留存净利）
// ============================================================================
export const ProSankeyFlowSchema = z.object({
  ...vgBase,
  title: z.string().default("百万营收资金去向桑基拆解"),
  badge: z.string().default("SANKEY FLOW"),
  sourceLabel: z.string().default("年度总营收"),
  sourceValue: z.string().default("¥300万"),
  midNodes: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        weight: z.number(),
        isLoss: z.boolean(),
      })
    )
    .default([
      { label: "交付与人力支出", value: "¥114万", weight: 38, isLoss: false },
      { label: "综合税费与合规", value: "¥45万", weight: 15, isLoss: false },
      { label: "外包返工损耗", value: "¥36万", weight: 12, isLoss: true },
      { label: "企业留存净利", value: "¥105万", weight: 35, isLoss: false },
    ]),
  outcomes: z
    .array(
      z.object({
        label: z.string(),
        value: z.string(),
        pct: z.string(),
        tone: z.enum(["accent", "danger", "success"]),
      })
    )
    .default([
      { label: "正常经营运转", value: "¥159万", pct: "53%", tone: "accent" },
      { label: "可消除隐性损耗", value: "¥36万", pct: "12%", tone: "danger" },
      { label: "股东可分配净利", value: "¥105万", pct: "35%", tone: "success" },
    ]),
});

export const ProSankeyFlow: React.FC<z.infer<typeof ProSankeyFlowSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  sourceLabel,
  sourceValue,
  midNodes,
  outcomes,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];

  const flow1 = interpolate(frame, [8, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flow2 = interpolate(frame, [28, 58], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const totalW = Math.max(1, midNodes.reduce((a, b) => a + b.weight, 0));
  const topPad = 24;
  const usableH = 380;
  const gap = 14;
  const availH = usableH - gap * (midNodes.length - 1);

  let curLeftY = topPad;
  let curMidY = topPad;

  const midLayout = midNodes.map((n, idx) => {
    const h = (n.weight / totalW) * availH;
    const ly0 = curLeftY;
    const ly1 = ly0 + (n.weight / totalW) * usableH;
    curLeftY = ly1;
    const my0 = curMidY;
    const my1 = my0 + h;
    curMidY = my1 + gap;
    const color = n.isLoss ? t.danger : idx === midNodes.length - 1 ? t.success : t.chart[idx % t.chart.length];
    return { ...n, ly0, ly1, my0, my1, h, color };
  });

  // 右侧 3 个汇总去向节点布局
  const outH = [176, 68, 120];
  const outY = [topPad, topPad + 190, topPad + 272];

  const ribbonPath = (x0: number, y0Top: number, y0Bot: number, x1: number, y1Top: number, y1Bot: number) => {
    const cx = (x0 + x1) / 2;
    return `M ${x0} ${y0Top} C ${cx} ${y0Top}, ${cx} ${y1Top}, ${x1} ${y1Top} L ${x1} ${y1Bot} C ${cx} ${y1Bot}, ${cx} ${y0Bot}, ${x0} ${y0Bot} Z`;
  };

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "24px 24px 22px" }}>
          <svg width="888" height="440" viewBox="0 0 888 440" style={{ display: "block" }}>
            <defs>
              <clipPath id="sankey-clip-1">
                <rect x="164" y="0" width={206 * flow1} height="440" />
              </clipPath>
              <clipPath id="sankey-clip-2">
                <rect x="540" y="0" width={144 * flow2} height="440" />
              </clipPath>
            </defs>

            {/* 第一段桑基流带：左 → 中 */}
            <g clipPath="url(#sankey-clip-1)">
              {midLayout.map((m, idx) => (
                <path
                  key={`r1-${idx}`}
                  d={ribbonPath(164, m.ly0, m.ly1, 366, m.my0, m.my1)}
                  fill={m.color}
                  fillOpacity={0.28}
                  stroke={m.color}
                  strokeWidth="1.5"
                  strokeOpacity={0.65}
                />
              ))}
            </g>

            {/* 第二段桑基流带：中 → 右 */}
            <g clipPath="url(#sankey-clip-2)">
              {midLayout.map((m, idx) => {
                const targetIdx = m.isLoss ? 1 : idx === midLayout.length - 1 ? 2 : 0;
                const ty0 = targetIdx === 0 && idx === 1 ? outY[0] + 114 : outY[targetIdx];
                const ty1 =
                  targetIdx === 0 && idx === 0
                    ? outY[0] + 114
                    : outY[targetIdx] + outH[targetIdx];
                return (
                  <path
                    key={`r2-${idx}`}
                    d={ribbonPath(544, m.my0, m.my1, 680, ty0, ty1)}
                    fill={m.color}
                    fillOpacity={0.32}
                    stroke={m.color}
                    strokeWidth="1.5"
                    strokeOpacity={0.65}
                  />
                );
              })}
            </g>

            {/* 左侧源头节点 */}
            <rect x="8" y={topPad} width="156" height={usableH} rx={t.radiusInner} fill={t.surfaceDark} />
            <text x="86" y={topPad + 165} textAnchor="middle" fill={t.highlight} fontSize="16" fontWeight="800">
              {sourceLabel}
            </text>
            <text x="86" y={topPad + 206} textAnchor="middle" fill={t.onAccent} fontSize="34" fontFamily={FONT_MONO} fontWeight="900">
              {sourceValue}
            </text>

            {/* 中间 4 个流向节点 */}
            {midLayout.map((m, idx) => (
              <g key={`m-${idx}`}>
                <rect
                  x="366"
                  y={m.my0}
                  width="178"
                  height={Math.max(44, m.h)}
                  rx={t.radiusTag}
                  fill={t.surfaceSub}
                  stroke={m.color}
                  strokeWidth="2.5"
                />
                <text x="380" y={m.my0 + Math.max(44, m.h) / 2 - 4} fill={t.ink} fontSize="16" fontWeight="900">
                  {m.label}
                </text>
                <text x="380" y={m.my0 + Math.max(44, m.h) / 2 + 16} fill={m.color} fontSize="17" fontFamily={FONT_MONO} fontWeight="900">
                  {m.value}
                </text>
              </g>
            ))}

            {/* 右侧 3 个最终归宿节点 */}
            {outcomes.slice(0, 3).map((o, idx) => {
              const bg = o.tone === "danger" ? t.danger : o.tone === "success" ? t.success : t.accent;
              return (
                <g key={`o-${idx}`}>
                  <rect x="680" y={outY[idx]} width="200" height={outH[idx]} rx={t.radiusInner} fill={bg} />
                  <text x="698" y={outY[idx] + outH[idx] / 2 - 10} fill={t.onAccent} fontSize="16" fontWeight="800" opacity={0.9}>
                    {o.label}
                  </text>
                  <text x="698" y={outY[idx] + outH[idx] / 2 + 20} fill={t.onAccent} fontSize="26" fontFamily={FONT_MONO} fontWeight="900">
                    {o.value} ({o.pct})
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P09: 多维企业能力 / 合规体检雷达图（改造前 vs 改造后）
// ============================================================================
export const ProRadarCapabilitySchema = z.object({
  ...vgBase,
  title: z.string().default("企业化改造前后 6 维能力雷达对比"),
  badge: z.string().default("RADAR BENCHMARK"),
  beforeLabel: z.string().default("单干作坊期"),
  afterLabel: z.string().default("企业全包后"),
  axes: z
    .array(
      z.object({
        label: z.string(),
        before: z.number(),
        after: z.number(),
      })
    )
    .default([
      { label: "财税合规", before: 32, after: 94 },
      { label: "交付标准", before: 45, after: 90 },
      { label: "品牌溢价", before: 38, after: 88 },
      { label: "法务风控", before: 25, after: 92 },
      { label: "获客效率", before: 50, after: 86 },
      { label: "团队复制", before: 28, after: 89 },
    ]),
  scoreBefore: z.string().default("36 分"),
  scoreAfter: z.string().default("90 分"),
});

export const ProRadarCapability: React.FC<z.infer<typeof ProRadarCapabilitySchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  beforeLabel,
  afterLabel,
  axes,
  scoreBefore,
  scoreAfter,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];

  const pBefore = interpolate(frame, [6, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pAfter = interpolate(frame, [24, 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const cx = 440;
  const cy = 240;
  const maxR = 168;
  const count = axes.length;

  const pt = (idx: number, ratio: number): [number, number] => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const polyStr = (values: number[], prog: number) =>
    values
      .map((v, i) => {
        const [x, y] = pt(i, (v / 100) * prog);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "22px 26px 24px" }}>
          {/* 图例头 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <div style={{ display: "flex", gap: 22, fontSize: 19, fontWeight: 900 }}>
              <span style={{ color: t.danger }}>● {beforeLabel}</span>
              <span style={{ color: t.accent }}>● {afterLabel}</span>
            </div>
            <div style={{ fontSize: 17, fontFamily: FONT_MONO, color: t.inkMuted, fontWeight: 800 }}>
              6 DIMENSIONS / 100 MAX
            </div>
          </div>

          <svg width="880" height="480" viewBox="0 0 880 480" style={{ display: "block" }}>
            {/* 同心蛛网层 */}
            {[0.25, 0.5, 0.75, 1].map((lvl) => (
              <polygon
                key={lvl}
                points={axes.map((_, i) => pt(i, lvl).join(",")).join(" ")}
                fill="none"
                stroke={t.borderStrong}
                strokeWidth={lvl === 1 ? 2 : 1.2}
                strokeDasharray={lvl === 1 ? undefined : "5 5"}
              />
            ))}

            {/* 辐射轴线 + 顶点标签 */}
            {axes.map((ax, i) => {
              const [ex, ey] = pt(i, 1);
              const [lx, ly] = pt(i, 1.24);
              return (
                <g key={ax.label}>
                  <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={t.border} strokeWidth="1.5" />
                  <text
                    x={lx}
                    y={ly - 4}
                    textAnchor="middle"
                    fill={t.ink}
                    fontSize="20"
                    fontWeight="900"
                  >
                    {ax.label}
                  </text>
                  <text
                    x={lx}
                    y={ly + 18}
                    textAnchor="middle"
                    fill={t.accent}
                    fontSize="16"
                    fontFamily={FONT_MONO}
                    fontWeight="900"
                  >
                    {Math.round(ax.before)} → {Math.round(ax.after)}
                  </text>
                </g>
              );
            })}

            {/* 改造前多边形 */}
            <polygon
              points={polyStr(axes.map((a) => a.before), pBefore)}
              fill={t.danger}
              fillOpacity={0.18}
              stroke={t.danger}
              strokeWidth="3.5"
              strokeDasharray="8 6"
            />

            {/* 改造后多边形 */}
            <polygon
              points={polyStr(axes.map((a) => a.after), pAfter)}
              fill={t.accent}
              fillOpacity={0.26}
              stroke={t.accent}
              strokeWidth="4.5"
            />

            {/* 改造后顶点圆点 */}
            {axes.map((ax, i) => {
              const [vx, vy] = pt(i, (ax.after / 100) * pAfter);
              return <circle key={`dot-${i}`} cx={vx} cy={vy} r="6.5" fill={t.accent} stroke={t.surface} strokeWidth="2.5" />;
            })}
          </svg>

          {/* 底部综合得分跃升条 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr auto 1fr",
              alignItems: "center",
              gap: 16,
              padding: "14px 20px",
              borderRadius: t.radiusInner,
              backgroundColor: t.surfaceSub,
              border: `1px solid ${t.border}`,
            }}
          >
            <div>
              <div style={{ fontSize: 15, color: t.inkMuted, fontWeight: 700 }}>{beforeLabel} 综合评分</div>
              <div style={{ fontSize: 32, fontFamily: FONT_MONO, fontWeight: 900, color: t.danger }}>{scoreBefore}</div>
            </div>
            <div
              style={{
                padding: "6px 16px",
                borderRadius: t.radiusTag,
                backgroundColor: t.accent,
                color: vgFg(t),
                fontSize: 18,
                fontWeight: 900,
              }}
            >
              全面跃升 →
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 15, color: t.inkMuted, fontWeight: 700 }}>{afterLabel} 综合评分</div>
              <div style={{ fontSize: 32, fontFamily: FONT_MONO, fontWeight: 900, color: t.accent }}>{scoreAfter}</div>
            </div>
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P10: 多期堆叠成本 / 利润结构柱图（Q1–Q4 降本增效堆叠趋势）
// ============================================================================
export const ProStackedCostBarSchema = z.object({
  ...vgBase,
  title: z.string().default("四季度成本结构与净利堆叠演变"),
  badge: z.string().default("STACKED COST"),
  seriesLabels: z.tuple([z.string(), z.string(), z.string()]).default(["留存净利", "合规经营成本", "隐性返工损耗"]),
  quarters: z
    .array(
      z.object({
        name: z.string(),
        profit: z.number(),
        ops: z.number(),
        waste: z.number(),
        totalLabel: z.string(),
      })
    )
    .default([
      { name: "Q1 改造前", profit: 18, ops: 52, waste: 30, totalLabel: "净利率 18%" },
      { name: "Q2 建体系", profit: 27, ops: 55, waste: 18, totalLabel: "净利率 27%" },
      { name: "Q3 跑合规", profit: 36, ops: 56, waste: 8, totalLabel: "净利率 36%" },
      { name: "Q4 稳扩张", profit: 44, ops: 52, waste: 4, totalLabel: "净利率 44%" },
    ]),
  callout: z.string().default("隐性损耗 30% → 4%，净利率翻 2.4 倍"),

  cueFrames: z.array(z.number()).optional(),
});

export const ProStackedCostBar: React.FC<z.infer<typeof ProStackedCostBarSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  seriesLabels,
  quarters,
  callout,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const badgePop = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 14, stiffness: 150 } });
  const maxBarH = 320;

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "24px 28px 26px" }}>
          {/* 顶栏图例 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div style={{ display: "flex", gap: 20, fontSize: 18, fontWeight: 800 }}>
              <span style={{ color: t.accent }}>■ {seriesLabels[0]}</span>
              <span style={{ color: t.accentSecondary }}>■ {seriesLabels[1]}</span>
              <span style={{ color: t.danger }}>■ {seriesLabels[2]}</span>
            </div>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: t.inkMuted, fontWeight: 700 }}>100% STACKED</span>
          </div>

          {/* 堆叠柱状图主体 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${quarters.length}, 1fr)`,
              gap: 28,
              alignItems: "end",
              height: maxBarH + 74,
              padding: "0 14px",
              borderBottom: `2px solid ${t.borderStrong}`,
              paddingBottom: 14,
            }}
          >
            {quarters.map((q, idx) => {
              const p = interpolate(frame, [(cueFrames?.[idx] ?? (8 + idx * 8)), (cueFrames?.[idx] ?? (8 + idx * 8)) + 28], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const total = Math.max(1, q.profit + q.ops + q.waste);
              const hProfit = (q.profit / total) * maxBarH * p;
              const hOps = (q.ops / total) * maxBarH * p;
              const hWaste = (q.waste / total) * maxBarH * p;

              return (
                <div key={q.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      fontSize: 18,
                      fontFamily: FONT_MONO,
                      fontWeight: 900,
                      color: idx === quarters.length - 1 ? t.accent : t.inkSecondary,
                    }}
                  >
                    {q.totalLabel}
                  </div>
                  <div
                    style={{
                      width: 112,
                      display: "flex",
                      flexDirection: "column",
                      borderRadius: t.radiusTag,
                      overflow: "hidden",
                      border: `1px solid ${t.borderStrong}`,
                    }}
                  >
                    {/* 顶层：隐性损耗 */}
                    <div
                      style={{
                        height: hWaste,
                        backgroundColor: t.danger,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: vgFg(t),
                        fontSize: 15,
                        fontFamily: FONT_MONO,
                        fontWeight: 900,
                      }}
                    >
                      {q.waste >= 8 && p > 0.6 ? `${q.waste}%` : ""}
                    </div>
                    {/* 中层：合规经营成本 */}
                    <div
                      style={{
                        height: hOps,
                        backgroundColor: t.accentSecondary,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: vgFg(t),
                        fontSize: 15,
                        fontFamily: FONT_MONO,
                        fontWeight: 900,
                      }}
                    >
                      {p > 0.6 ? `${q.ops}%` : ""}
                    </div>
                    {/* 底层：留存净利 */}
                    <div
                      style={{
                        height: hProfit,
                        backgroundColor: t.accent,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: vgFg(t),
                        fontSize: 18,
                        fontFamily: FONT_MONO,
                        fontWeight: 900,
                      }}
                    >
                      {p > 0.5 ? `${q.profit}%` : ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* X 轴标签 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(${quarters.length}, 1fr)`,
              gap: 28,
              padding: "12px 14px 0",
              textAlign: "center",
            }}
          >
            {quarters.map((q) => (
              <div key={q.name} style={{ fontSize: 19, fontWeight: 900, color: t.ink }}>
                {q.name}
              </div>
            ))}
          </div>

          {/* 底部结论横幅 */}
          <div
            style={{
              marginTop: 18,
              padding: "14px 20px",
              borderRadius: t.radiusInner,
              backgroundColor: t.surfaceDark,
              color: t.onAccent,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transform: `scale(${interpolate(badgePop, [0, 1], [0.96, 1])})`,
              opacity: badgePop,
            }}
          >
            <span style={{ fontSize: 21, fontWeight: 900 }}>{callout}</span>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: t.highlight, fontWeight: 900 }}>OPTIMIZED</span>
          </div>
        </div>
      </div>
    </VGStage>
  );
};
