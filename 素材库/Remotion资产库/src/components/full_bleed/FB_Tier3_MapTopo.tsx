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
 * FB-A130 · 跨区业务流向飞线图
 * ========================================================================== */
export const FB_A130_ChinaRouteMapSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("跨区域业务辐射飞线网"),
  subtitle: z.string().default("NATIONAL HUB & ROUTE DISPATCH"),
  hub: z.string().default("上海总部"),
  cities: z.array(z.object({ name: z.string(), x: z.number(), y: z.number(), metric: z.string() })).default([
    { name: "北京", x: 560, y: 150, metric: "38家" },
    { name: "成都", x: 250, y: 390, metric: "24家" },
    { name: "广州", x: 520, y: 510, metric: "42家" },
    { name: "深圳", x: 600, y: 540, metric: "51家" },
    { name: "杭州", x: 660, y: 360, metric: "33家" },
  ]),
});

export const FB_A130_ChinaRouteMap: React.FC<z.infer<typeof FB_A130_ChinaRouteMapSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, hub, cities,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const hubX = 720, hubY = 310;
  const firstCue = cueFrames?.[0] ?? 4;
  const secondCue = cueFrames?.[1] ?? firstCue + 42;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_bl_push"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <svg width="960" height="660" viewBox="0 0 960 660" style={{ position: "absolute", left: 60, top: 560, overflow: "visible" }}>
          <ellipse cx="490" cy="340" rx="410" ry="260" fill={t.surfaceSub} fillOpacity={0.35} stroke={t.borderStrong} strokeWidth={2} strokeDasharray="8 8" />
          {cities.map((c, i) => {
            const cx = (hubX + c.x) / 2;
            const cy = Math.min(hubY, c.y) - 60;
            const d = `M ${hubX} ${hubY} Q ${cx} ${cy} ${c.x} ${c.y}`;
            // 逐个吃满 cueFrames：前一半随 firstCue 起飞，后一半随 secondCue 依次点亮，保留干净定格
            const nodeStart =
              cueFrames && typeof cueFrames[i] === "number"
                ? cueFrames[i]
                : i < Math.ceil(cities.length / 2)
                ? firstCue + i * 16
                : secondCue + (i - Math.ceil(cities.length / 2)) * 16;
            const p = spring({ frame: Math.max(0, frame - nodeStart), fps, config: { damping: 14, stiffness: 130 } });
            const draw = interpolate(frame, [nodeStart, nodeStart + 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <g key={i}>
                <path d={d} fill="none" stroke={t.accent} strokeWidth={4} strokeDasharray={600} strokeDashoffset={600 * (1 - draw)} />
                <circle cx={c.x} cy={c.y} r={10 * p} fill={t.highlight} />
                <text x={c.x - 16} y={c.y + 8} fill={t.ink} fontSize={24} fontWeight={900} textAnchor="end" opacity={p}>{c.name}</text>
                <text x={c.x - 16} y={c.y + 34} fill={t.highlight} fontSize={19} fontFamily={FONT_MONO} fontWeight={800} textAnchor="end" opacity={p}>{c.metric}</text>
              </g>
            );
          })}
          <circle cx={hubX} cy={hubY} r={22} fill={t.accent} stroke={t.highlight} strokeWidth={5} />
          <text x={hubX + 30} y={hubY + 8} fill={t.highlight} fontSize={28} fontWeight={900}>{hub}</text>
        </svg>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A131 · 七大区热力排行榜
 * ========================================================================== */
export const FB_A131_ChinaRegionalHeatSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("重点区域热力与 Top4 排行"),
  subtitle: z.string().default("REGIONAL HEAT & TOP RANKING"),
  regions: z.array(z.object({ name: z.string(), val: z.number(), label: z.string() })).default([
    { name: "华东区（沪苏浙）", val: 92, label: "412家" },
    { name: "华南区（广深莞）", val: 78, label: "328家" },
    { name: "华北区（京津冀）", val: 64, label: "265家" },
    { name: "西南区（成渝）", val: 52, label: "194家" },
  ]),
});

export const FB_A131_ChinaRegionalHeat: React.FC<z.infer<typeof FB_A131_ChinaRegionalHeatSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, regions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_tl_drop"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 68, right: 68, top: 585, display: "flex", flexDirection: "column", gap: 36 }}>
          {regions.map((r, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? i * 9)), fps, config: { damping: 14, stiffness: 120 } });
            return (
              <div key={i} style={{ padding: "24px 28px", borderRadius: t.radiusInner, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                  <span style={{ fontSize: 30, fontWeight: 900, color: t.ink }}>0{i + 1} · {r.name}</span>
                  <span style={{ fontSize: 34, fontWeight: 900, fontFamily: FONT_MONO, color: t.accentSecondary }}>{r.label}</span>
                </div>
                <div style={{ width: "100%", height: 28, borderRadius: 6, backgroundColor: t.surfaceSub, overflow: "hidden" }}>
                  <div style={{ width: `${r.val * p}%`, height: "100%", background: `linear-gradient(90deg, ${t.accent} 0%, ${t.accentSecondary} 100%)`, borderRadius: 6 }} />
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
 * FB-A137 · 双层股权穿透与风险隔离防火墙
 * ========================================================================== */
export const FB_A137_EquityPenetrationGraphSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("双层股权穿透与风险隔离防火墙"),
  subtitle: z.string().default("HOLDING STRUCTURE & RISK FIREWALL"),
  topNode: z.string().default("家族/创始人持股平台"),
  midNode: z.string().default("防火墙控股母公司"),
  bottomNodes: z.array(z.string()).default(["业务运营公司 A", "品牌 IP 持有公司", "资产隔离主体"]),
});

export const FB_A137_EquityPenetrationGraph: React.FC<z.infer<typeof FB_A137_EquityPenetrationGraphSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, topNode, midNode, bottomNodes,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p0 = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 4)), fps, config: { damping: 14 } });
  const p1 = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 18)), fps, config: { damping: 14 } });
  const p2 = spring({ frame: Math.max(0, frame - 30), fps, config: { damping: 14 } });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "top_pullback"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 585, display: "flex", flexDirection: "column", alignItems: "center", gap: 42 }}>
          <div style={{ padding: "26px 56px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `2px solid ${t.highlight}`, color: t.highlight, fontSize: 32, fontWeight: 900, boxShadow: `0 0 32px ${t.accentGlow}`, opacity: p0, transform: `translateZ(36px) scale(${p0})` }}>{topNode}</div>
          <div style={{ width: 4, height: 48, backgroundColor: t.highlight, opacity: p1 }} />
          <div style={{ padding: "26px 60px", borderRadius: t.radiusCard, backgroundColor: t.accent, color: t.onAccent, fontSize: 34, fontWeight: 900, boxShadow: `0 0 32px ${t.accentGlow}`, opacity: p1, transform: `translateZ(20px) scale(${p1})` }}>{midNode}</div>
          <div style={{ width: "78%", height: 3, backgroundColor: t.accentSecondary, opacity: p2 }} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 24, width: "100%", opacity: p2 }}>
            {bottomNodes.slice(0, 3).map((b, i) => (
              <div key={i} style={{ padding: "28px 18px", borderRadius: t.radiusInner, backgroundColor: t.surfaceSub, border: `2px solid ${t.borderStrong}`, color: t.ink, fontSize: 25, fontWeight: 900, textAlign: "center" }}>{b}</div>
            ))}
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * FB-A141 · 30 天分阶段甘特排期图
 * ========================================================================== */
export const FB_A141_MilestoneGanttSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("30 天企业化全包落地甘特排期"),
  subtitle: z.string().default("30-DAY EXECUTION TIMELINE"),
  tasks: z.array(z.object({ label: z.string(), start: z.number(), span: z.number() })).default([
    { label: "财税合规诊断", start: 0, span: 28 },
    { label: "架构与合同重塑", start: 18, span: 36 },
    { label: "SOP 流程上线", start: 40, span: 38 },
    { label: "数据看板交付", start: 66, span: 34 },
  ]),
});

export const FB_A141_MilestoneGantt: React.FC<z.infer<typeof FB_A141_MilestoneGanttSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, tasks,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_br_sweep"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 60, right: 60, top: 585, display: "flex", flexDirection: "column", gap: 38 }}>
          {tasks.map((task, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? i * 9)), fps, config: { damping: 14 } });
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: 900, color: t.ink }}>
                  <span>{task.label}</span>
                  <span style={{ fontFamily: FONT_MONO, color: t.accentSecondary }}>W{i + 1}</span>
                </div>
                <div style={{ position: "relative", width: "100%", height: 52, borderRadius: 8, backgroundColor: t.surfaceSub, border: `1px solid ${t.border}` }}>
                  <div style={{ position: "absolute", left: `${task.start}%`, width: `${task.span * p}%`, top: 0, bottom: 0, borderRadius: 8, background: `linear-gradient(90deg, ${t.accent} 0%, ${t.accentSecondary} 100%)`, boxShadow: `0 0 24px ${t.accentGlow}` }} />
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
 * FB-A157 · 资本杠杆星图 / 蛇吞象融资网
 * ========================================================================== */
export const FB_A157_CapitalHubNetworkSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("杠杆融资星图 · 蛇吞象"),
  subtitle: z.string().default("LEVERAGED FINANCING NETWORK"),
  hubName: z.string().default("收购平台"),
  targetName: z.string().default("标的巨头"),
  debtNodes: z.array(z.string()).default(["商业银行 A", "银团授信 B", "私人信贷 C"]),
  equityNodes: z.array(z.string()).default(["主权基金 A", "产业资本 B", "PE 财团 C"]),
});

export const FB_A157_CapitalHubNetwork: React.FC<z.infer<typeof FB_A157_CapitalHubNetworkSchema>> = ({
  theme, transparentBg, sourceText, showSafeGuides, tiltIntensity, cueFrames, rig,
  title, subtitle, hubName, targetName, debtNodes, equityNodes,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 4)), fps, config: { damping: 14 } });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "top_pullback"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} />
        <div style={{ position: "absolute", left: 56, right: 56, top: 580, display: "grid", gridTemplateColumns: "1fr 1.2fr 1fr", alignItems: "center", gap: 28 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {debtNodes.slice(0, 3).map((n, i) => (
              <div key={i} style={{ padding: "24px 20px", borderRadius: t.radiusInner, backgroundColor: t.surface, border: `2px solid ${t.accentSecondary}`, color: t.ink, fontSize: 24, fontWeight: 900, textAlign: "center", opacity: p }}>{n}</div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, transform: "translateZ(36px)" }}>
            <div style={{ width: "100%", padding: "40px 24px", borderRadius: t.radiusCard, backgroundColor: t.accent, color: t.onAccent, fontSize: 36, fontWeight: 900, textAlign: "center", boxShadow: `0 0 40px ${t.accentGlow}`, border: `2px solid ${t.highlight}` }}>{hubName}</div>
            <div style={{ width: 4, height: 52, backgroundColor: t.highlight }} />
            <div style={{ width: "100%", padding: "32px 24px", borderRadius: t.radiusCard, backgroundColor: t.surfaceDark, color: t.highlight, fontSize: 34, fontWeight: 900, textAlign: "center", border: `2px solid ${t.highlight}` }}>{targetName}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {equityNodes.slice(0, 3).map((n, i) => (
              <div key={i} style={{ padding: "24px 20px", borderRadius: t.radiusInner, backgroundColor: t.surface, border: `2px solid ${t.highlight}`, color: t.highlight, fontSize: 24, fontWeight: 900, textAlign: "center", opacity: p }}>{n}</div>
            ))}
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};
