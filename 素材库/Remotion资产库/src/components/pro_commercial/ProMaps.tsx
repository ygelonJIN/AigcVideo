import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeTokens } from "../../themes/tokens";
import { vgBase, vgBox, vgFg, VGStage, VGTitle } from "../visual_charts/VG_Shared";

/**
 * 精准经纬度投影工具（覆盖中国陆地 73°E–135°E, 18°N–54°N，映射到 viewBox 0 0 860 620）
 */
const projectChina = (lon: number, lat: number): [number, number] => {
  const x = ((lon - 73) / (135.5 - 73)) * 780 + 40;
  const y = ((53.8 - lat) / (53.8 - 17.5)) * 540 + 36;
  return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
};

const CITY_COORDS: Record<string, [number, number]> = {
  北京: projectChina(116.4, 39.9),
  上海: projectChina(121.5, 31.2),
  深圳: projectChina(114.1, 22.5),
  广州: projectChina(113.3, 23.1),
  杭州: projectChina(120.2, 30.3),
  成都: projectChina(104.1, 30.7),
  武汉: projectChina(114.3, 30.6),
  西安: projectChina(108.9, 34.3),
  重庆: projectChina(106.5, 29.6),
  南京: projectChina(118.8, 32.1),
  苏州: projectChina(120.6, 31.3),
  天津: projectChina(117.2, 39.1),
  郑州: projectChina(113.6, 34.7),
  长沙: projectChina(112.9, 28.2),
  沈阳: projectChina(123.4, 41.8),
  青岛: projectChina(120.4, 36.1),
  厦门: projectChina(118.1, 24.5),
  海口: projectChina(110.3, 20.0),
  昆明: projectChina(102.7, 25.0),
  乌鲁木齐: projectChina(87.6, 43.8),
  哈尔滨: projectChina(126.6, 45.8),
};

const getCityXY = (city: string, fallbackIdx = 0): [number, number] => {
  if (CITY_COORDS[city]) return CITY_COORDS[city];
  const keys = Object.keys(CITY_COORDS);
  return CITY_COORDS[keys[fallbackIdx % keys.length]];
};

/**
 * 规范中国地图矢量底图（含完整大陆轮廓、7大经济区区块、海南岛、台湾岛与右下角南海诸岛规范小框）
 */
const CHINA_REGIONS: Array<{ id: string; name: string; d: string; labelPos: [number, number] }> = [
  {
    id: "northwest",
    name: "西北",
    d: "M 62 210 L 118 158 L 195 142 L 265 170 L 340 198 L 415 210 L 458 265 L 442 332 L 368 345 L 290 315 L 205 322 L 122 308 L 76 266 Z",
    labelPos: [255, 248],
  },
  {
    id: "southwest",
    name: "西南",
    d: "M 122 308 L 205 322 L 290 315 L 368 345 L 442 332 L 478 355 L 490 420 L 456 472 L 395 488 L 352 458 L 295 426 L 210 402 L 146 364 Z",
    labelPos: [345, 405],
  },
  {
    id: "northeast",
    name: "东北",
    d: "M 618 112 L 668 62 L 732 76 L 792 108 L 788 154 L 748 188 L 716 232 L 670 236 L 642 204 L 615 162 Z",
    labelPos: [712, 148],
  },
  {
    id: "north",
    name: "华北",
    d: "M 415 210 L 495 178 L 575 150 L 618 112 L 615 162 L 642 204 L 670 236 L 635 270 L 598 292 L 548 308 L 495 298 L 458 265 Z",
    labelPos: [555, 238],
  },
  {
    id: "central",
    name: "华中",
    d: "M 458 265 L 495 298 L 548 308 L 598 292 L 612 346 L 595 415 L 540 436 L 490 420 L 478 355 L 442 332 Z",
    labelPos: [536, 368],
  },
  {
    id: "east",
    name: "华东",
    d: "M 598 292 L 635 270 L 672 288 L 692 338 L 704 388 L 668 438 L 622 452 L 595 415 L 612 346 Z",
    labelPos: [648, 368],
  },
  {
    id: "south",
    name: "华南",
    d: "M 456 472 L 490 420 L 540 436 L 595 415 L 622 452 L 668 438 L 645 486 L 585 516 L 520 526 L 468 506 Z",
    labelPos: [558, 480],
  },
];

// 海南岛与台湾岛矢量轮廓
const HAINAN_PATH = "M 508 548 L 530 542 L 538 558 L 524 574 L 506 566 Z";
const TAIWAN_PATH = "M 696 446 L 708 442 L 714 468 L 704 494 L 693 486 L 691 462 Z";

const ChinaBaseSvg: React.FC<{
  t: ThemeTokens;
  regionOpacities?: Record<string, number>;
  highlightRegions?: string[];
  children?: React.ReactNode;
}> = ({ t, regionOpacities = {}, highlightRegions = [], children }) => {
  return (
    <svg width="860" height="580" viewBox="0 0 860 600" style={{ display: "block" }}>
      {/* 经纬网格底线 */}
      {[120, 240, 360, 480].map((y) => (
        <line key={`h-${y}`} x1="20" y1={y} x2="840" y2={y} stroke={t.gridColor} strokeWidth="1.5" strokeDasharray="4 6" />
      ))}
      {[180, 340, 500, 660].map((x) => (
        <line key={`v-${x}`} x1={x} y1="20" x2={x} y2="580" stroke={t.gridColor} strokeWidth="1.5" strokeDasharray="4 6" />
      ))}

      {/* 七大区版图 */}
      {CHINA_REGIONS.map((reg) => {
        const isHot = highlightRegions.includes(reg.name) || highlightRegions.includes(reg.id);
        const op = regionOpacities[reg.name] ?? regionOpacities[reg.id] ?? (isHot ? 0.34 : 0.14);
        return (
          <g key={reg.id}>
            <path
              d={reg.d}
              fill={isHot ? t.accent : t.accentSecondary}
              fillOpacity={op}
              stroke={isHot ? t.accent : t.borderStrong}
              strokeWidth={isHot ? 2.5 : 1.6}
              strokeLinejoin="round"
            />
          </g>
        );
      })}

      {/* 海南岛 & 台湾岛 */}
      <path d={HAINAN_PATH} fill={t.accentSecondary} fillOpacity={0.22} stroke={t.borderStrong} strokeWidth="1.6" />
      <path d={TAIWAN_PATH} fill={t.accentSecondary} fillOpacity={0.26} stroke={t.borderStrong} strokeWidth="1.6" />

      {/* 右下角规范南海诸岛小框 */}
      <g transform="translate(744, 466)">
        <rect
          x="0"
          y="0"
          width="88"
          height="112"
          rx="4"
          fill={t.surfaceSub}
          fillOpacity={0.85}
          stroke={t.borderStrong}
          strokeWidth="1.5"
        />
        <path
          d="M 18 18 L 28 24 L 34 46 L 26 76 L 44 92 L 64 82 L 72 52 L 66 26"
          fill="none"
          stroke={t.inkMuted}
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        <circle cx="46" cy="48" r="2.2" fill={t.inkMuted} />
        <circle cx="52" cy="64" r="2" fill={t.inkMuted} />
        <circle cx="38" cy="68" r="2" fill={t.inkMuted} />
        <text x="44" y="106" textAnchor="middle" fill={t.inkMuted} fontSize="11" fontWeight="700">
          南海诸岛
        </text>
      </g>

      {children}
    </svg>
  );
};

// ============================================================================
// P01: 中国跨区业务流向飞线图（异地用工 / 总部设分公司 / 全国供应链）
// ============================================================================
export const ProChinaRouteMapSchema = z.object({
  ...vgBase,
  title: z.string().default("全国跨区用工与业务流向网络"),
  badge: z.string().default("GEO NETWORK"),
  hubCity: z.string().default("杭州"),
  hubTag: z.string().default("总部中枢"),
  routes: z
    .array(
      z.object({
        to: z.string(),
        label: z.string(),
        value: z.string(),
      })
    )
    .default([
      { to: "北京", label: "华北分公司", value: "38人" },
      { to: "深圳", label: "华南交付中心", value: "52人" },
      { to: "成都", label: "西南研发驻点", value: "29人" },
      { to: "武汉", label: "华中运营仓", value: "24人" },
      { to: "西安", label: "西北服务点", value: "16人" },
    ]),
  summaryMetrics: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .default([
      { label: "覆盖核心城市", value: "6 城" },
      { label: "跨区合规主体", value: "159 人" },
      { label: "社保个税直缴", value: "100%" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const ProChinaRouteMap: React.FC<z.infer<typeof ProChinaRouteMapSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  hubCity,
  hubTag,
  routes,
  summaryMetrics,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const [hx, hy] = getCityXY(hubCity, 0);
  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const pulse = (Math.sin(frame * 0.16) + 1) / 2;

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transformStyle: "preserve-3d" }}>
        <div style={{ transform: "translateZ(30px)" }}>
          <VGTitle title={title} badge={badge} t={t} />
        </div>
        <div
          style={{
            ...vgBox(t),
            padding: "20px 24px 22px",
            transformStyle: "preserve-3d",
            transform: `translateY(${interpolate(cardIn, [0, 1], [24, 0])}px)`,
            opacity: cardIn,
          }}
        >
          {/* 顶栏图例 */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 12,
              borderBottom: `1px solid ${t.border}`,
              marginBottom: 8,
              transform: "translateZ(20px)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span
                style={{
                  display: "inline-block",
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  backgroundColor: t.danger,
                }}
              />
              <span style={{ fontSize: 20, fontWeight: 800, color: t.ink }}>
                {hubCity} {hubTag}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 18, color: t.inkSecondary, fontWeight: 700 }}>
              <span>● 跨区协同节点 ({routes.length})</span>
            </div>
          </div>

          {/* 地图 + 飞线层（浮层 Z 轴分离） */}
          <div style={{ display: "flex", justifyContent: "center", transform: "translateZ(26px)" }}>
            <ChinaBaseSvg t={t} highlightRegions={["华东", "华南", "华北"]}>
              {routes.map((rt, idx) => {
                const [tx, ty] = getCityXY(rt.to, idx + 1);
                const mx = (hx + tx) / 2;
                const my = Math.min(hy, ty) - 48 - (idx % 2) * 26;
                const d = `M ${hx} ${hy} Q ${mx} ${my} ${tx} ${ty}`;
                const startF = cueFrames?.[idx] ?? (12 + idx * 8);
                const prog = interpolate(frame, [startF, startF + 26], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const nodePop = spring({
                  frame: Math.max(0, frame - (startF + 18)),
                  fps,
                  config: { damping: 14, stiffness: 150 },
                });

                // 沿二次贝塞尔曲线计算流光点位置
                const u = prog < 1 ? prog : ((frame - startF) % 48) / 48;
                const px = (1 - u) * (1 - u) * hx + 2 * (1 - u) * u * mx + u * u * tx;
                const py = (1 - u) * (1 - u) * hy + 2 * (1 - u) * u * my + u * u * ty;

                return (
                  <g key={rt.to}>
                    {/* 飞线主弧 */}
                    <path
                      d={d}
                      fill="none"
                      stroke={t.accent}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray="600"
                      strokeDashoffset={600 * (1 - prog)}
                      opacity={0.85}
                    />
                    {/* 飞行光点 */}
                    {prog > 0.05 && (
                      <circle cx={px} cy={py} r="5.5" fill={t.highlight} stroke={t.accent} strokeWidth="2" />
                    )}
                    {/* 目标城市节点 */}
                    <g transform={`translate(${tx}, ${ty}) scale(${nodePop})`}>
                      <circle cx="0" cy="0" r={10 + pulse * 5} fill={t.accent} fillOpacity={0.18} />
                      <circle cx="0" cy="0" r="6" fill={t.accent} stroke={t.surface} strokeWidth="2.5" />
                      {/* 城市信息铭牌 */}
                      <rect
                        x={tx > hx ? 12 : -144}
                        y="-22"
                        width="132"
                        height="44"
                        rx={t.radiusTag}
                        fill={t.surface}
                        stroke={t.borderStrong}
                        strokeWidth="1.5"
                      />
                      <text
                        x={tx > hx ? 22 : -134}
                        y="-3"
                        fill={t.ink}
                        fontSize="16"
                        fontWeight="900"
                      >
                        {rt.to} {rt.value}
                      </text>
                      <text
                        x={tx > hx ? 22 : -134}
                        y="14"
                        fill={t.inkMuted}
                        fontSize="12"
                        fontWeight="700"
                      >
                        {rt.label}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* 总部枢纽高亮 */}
              <g transform={`translate(${hx}, ${hy})`}>
                <circle cx="0" cy="0" r={16 + pulse * 8} fill={t.danger} fillOpacity={0.22} />
                <circle cx="0" cy="0" r="9" fill={t.danger} stroke={t.surface} strokeWidth="3" />
                <rect x="14" y="-16" width="96" height="32" rx={t.radiusTag} fill={t.danger} />
                <text x="62" y="5" textAnchor="middle" fill={t.onAccent} fontSize="16" fontWeight="900">
                  {hubCity} 总部
                </text>
              </g>
            </ChinaBaseSvg>
          </div>

          {/* 底部三栏摘要指标 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 14,
              marginTop: 10,
              paddingTop: 14,
              borderTop: `1px solid ${t.border}`,
            }}
          >
            {summaryMetrics.map((m, i) => {
              const mp = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? (38 + i * 6))), fps, config: { damping: 16, stiffness: 140 } });
              return (
                <div
                  key={m.label}
                  style={{
                    backgroundColor: t.surfaceSub,
                    borderRadius: t.radiusInner,
                    padding: "12px 16px",
                    border: `1px solid ${t.border}`,
                    opacity: mp,
                    transform: `translateY(${interpolate(mp, [0, 1], [12, 0])}px)`,
                  }}
                >
                  <div style={{ fontSize: 16, fontWeight: 700, color: t.inkMuted }}>{m.label}</div>
                  <div style={{ fontSize: 30, fontWeight: 900, fontFamily: FONT_MONO, color: t.accent, marginTop: 4 }}>
                    {m.value}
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
// P02: 中国区域热力与政策/网点分布排行榜
// ============================================================================
export const ProChinaRegionalHeatSchema = z.object({
  ...vgBase,
  title: z.string().default("全国各区域企业合规落地热度"),
  badge: z.string().default("REGIONAL HEAT"),
  regions: z
    .array(
      z.object({
        name: z.string(),
        intensity: z.number(),
        metric: z.string(),
      })
    )
    .default([
      { name: "华东", intensity: 0.92, metric: "38%" },
      { name: "华南", intensity: 0.78, metric: "27%" },
      { name: "华北", intensity: 0.62, metric: "16%" },
      { name: "西南", intensity: 0.48, metric: "11%" },
      { name: "华中", intensity: 0.36, metric: "8%" },
    ]),
  topCities: z
    .array(
      z.object({
        city: z.string(),
        tag: z.string(),
        value: z.string(),
        pct: z.number(),
      })
    )
    .default([
      { city: "上海 / 杭州", tag: "长三角数字园区", value: "142 家", pct: 92 },
      { city: "深圳 / 广州", tag: "大湾区跨境与外包", value: "108 家", pct: 74 },
      { city: "北京 / 天津", tag: "京津冀总部架构", value: "76 家", pct: 54 },
      { city: "成都 / 重庆", tag: "西南灵活用工池", value: "51 家", pct: 38 },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const ProChinaRegionalHeat: React.FC<z.infer<typeof ProChinaRegionalHeatSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  regions,
  topCities,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const heatProg = interpolate(frame, [6, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const regionOpacities: Record<string, number> = {};
  const hotNames: string[] = [];
  for (const r of regions) {
    regionOpacities[r.name] = 0.12 + r.intensity * 0.62 * heatProg;
    if (r.intensity >= 0.5) hotNames.push(r.name);
  }

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "18px 24px 22px" }}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <ChinaBaseSvg t={t} regionOpacities={regionOpacities} highlightRegions={hotNames}>
              {CHINA_REGIONS.map((reg, idx) => {
                const match = regions.find((r) => r.name === reg.name);
                if (!match) return null;
                const pop = spring({
                  frame: Math.max(0, frame - (cueFrames?.[idx] ?? (14 + idx * 5))),
                  fps,
                  config: { damping: 14, stiffness: 150 },
                });
                return (
                  <g key={reg.id} transform={`translate(${reg.labelPos[0]}, ${reg.labelPos[1]}) scale(${pop})`}>
                    <rect
                      x="-44"
                      y="-20"
                      width="88"
                      height="40"
                      rx={t.radiusTag}
                      fill={match.intensity >= 0.7 ? t.accent : t.surface}
                      stroke={t.borderStrong}
                      strokeWidth="1.5"
                    />
                    <text
                      x="0"
                      y="-2"
                      textAnchor="middle"
                      fill={match.intensity >= 0.7 ? t.onAccent : t.ink}
                      fontSize="14"
                      fontWeight="900"
                    >
                      {reg.name}
                    </text>
                    <text
                      x="0"
                      y="14"
                      textAnchor="middle"
                      fill={match.intensity >= 0.7 ? t.onAccent : t.accent}
                      fontSize="14"
                      fontWeight="900"
                      fontFamily={FONT_MONO}
                    >
                      {match.metric}
                    </text>
                  </g>
                );
              })}
            </ChinaBaseSvg>
          </div>

          {/* 下方 Top-4 重点城市排行榜 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginTop: 8,
              paddingTop: 14,
              borderTop: `1px solid ${t.border}`,
            }}
          >
            {topCities.map((c, idx) => {
              const barP = interpolate(frame, [26 + idx * 7, 56 + idx * 7], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <div
                  key={c.city}
                  style={{
                    backgroundColor: t.surfaceSub,
                    borderRadius: t.radiusInner,
                    padding: "12px 16px",
                    border: `1px solid ${t.border}`,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontSize: 19, fontWeight: 900, color: t.ink }}>
                      0{idx + 1} {c.city}
                    </span>
                    <span style={{ fontSize: 20, fontWeight: 900, fontFamily: FONT_MONO, color: t.accent }}>
                      {c.value}
                    </span>
                  </div>
                  <div style={{ fontSize: 14, color: t.inkMuted, marginTop: 2, marginBottom: 8 }}>{c.tag}</div>
                  <div style={{ height: 8, borderRadius: 4, backgroundColor: t.border, overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${c.pct * barP}%`,
                        backgroundColor: idx === 0 ? t.danger : t.accent,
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
// P03: 总分架构·跨城主体三流合一协同拓扑卡
// ============================================================================
export const ProCityBranchNetworkSchema = z.object({
  ...vgBase,
  title: z.string().default("跨城多主体三流合一合规架构"),
  badge: z.string().default("ENTITY TOPOLOGY"),
  hqName: z.string().default("深圳控股总部（品牌与收款）"),
  hqMeta: z.string().default("一般纳税人 / 统一签署客户主合同"),
  branches: z
    .array(
      z.object({
        city: z.string(),
        role: z.string(),
        taxTag: z.string(),
        flowLabel: z.string(),
      })
    )
    .default([
      { city: "杭州", role: "技术研发子公司", taxTag: "高新减免 15%", flowLabel: "软件服务协议" },
      { city: "武汉", role: "交付与客服中心", taxTag: "本地社保直缴", flowLabel: "内部结算专票" },
      { city: "海口", role: "园区采购主体", taxTag: "综合税负优化", flowLabel: "真实业务台账" },
    ]),
  footerRule: z.string().default("合同流 / 资金流 / 发票流 100% 匹配留痕"),
});

export const ProCityBranchNetwork: React.FC<z.infer<typeof ProCityBranchNetworkSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  hqName,
  hqMeta,
  branches,
  footerRule,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const hqPop = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 15, stiffness: 130 } });
  const lineProg = interpolate(frame, [16, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "26px 26px 24px" }}>
          {/* 顶部控股总部节点 */}
          <div
            style={{
              backgroundColor: t.surfaceDark,
              color: t.onAccent,
              borderRadius: t.radiusInner,
              padding: "20px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transform: `scale(${interpolate(hqPop, [0, 1], [0.94, 1])})`,
              opacity: hqPop,
            }}
          >
            <div>
              <div style={{ fontSize: 15, fontFamily: FONT_MONO, color: t.highlight, fontWeight: 800, letterSpacing: 1 }}>
                HEADQUARTERS / 主体中枢
              </div>
              <div style={{ fontSize: 28, fontWeight: 900, marginTop: 4 }}>{hqName}</div>
              <div style={{ fontSize: 17, opacity: 0.82, marginTop: 4 }}>{hqMeta}</div>
            </div>
            <div
              style={{
                padding: "8px 16px",
                borderRadius: t.radiusTag,
                backgroundColor: t.highlight,
                color: t.onHighlight,
                fontSize: 18,
                fontWeight: 900,
              }}
            >
              风控总控
            </div>
          </div>

          {/* 连接线 SVG（三叉分支 + 流向光点） */}
          <svg width="884" height="86" viewBox="0 0 884 86" style={{ display: "block" }}>
            {[146, 442, 738].map((tx, idx) => {
              const d = `M 442 0 L 442 32 L ${tx} 32 L ${tx} 86`;
              return (
                <g key={tx}>
                  <path
                    d={d}
                    fill="none"
                    stroke={t.accent}
                    strokeWidth="3.5"
                    strokeDasharray="420"
                    strokeDashoffset={420 * (1 - lineProg)}
                  />
                  {lineProg > 0.7 && (
                    <polygon points={`${tx - 7},76 ${tx + 7},76 ${tx},86`} fill={t.accent} />
                  )}
                  <rect
                    x={tx - 64}
                    y="40"
                    width="128"
                    height="26"
                    rx={t.radiusTag}
                    fill={t.accentSoft}
                    stroke={t.borderStrong}
                    strokeWidth="1"
                  />
                  <text
                    x={tx}
                    y="58"
                    textAnchor="middle"
                    fill={t.accent}
                    fontSize="14"
                    fontWeight="800"
                  >
                    {branches[idx]?.flowLabel || "三流一致"}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* 3 列异地分支主体卡 */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
            {branches.slice(0, 3).map((b, idx) => {
              const bp = spring({
                frame: Math.max(0, frame - (32 + idx * 8)),
                fps,
                config: { damping: 14, stiffness: 140 },
              });
              return (
                <div
                  key={b.city + idx}
                  style={{
                    backgroundColor: t.surfaceSub,
                    border: `1px solid ${t.borderStrong}`,
                    borderRadius: t.radiusInner,
                    padding: "18px 18px 20px",
                    opacity: bp,
                    transform: `translateY(${interpolate(bp, [0, 1], [18, 0])}px)`,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span
                      style={{
                        padding: "4px 12px",
                        borderRadius: t.radiusTag,
                        backgroundColor: t.accent,
                        color: vgFg(t),
                        fontSize: 16,
                        fontWeight: 900,
                      }}
                    >
                      {b.city}
                    </span>
                    <span style={{ fontSize: 14, fontFamily: FONT_MONO, color: t.inkMuted, fontWeight: 800 }}>
                      NODE 0{idx + 1}
                    </span>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: t.ink, lineHeight: 1.25 }}>{b.role}</div>
                  <div
                    style={{
                      marginTop: "auto",
                      padding: "8px 12px",
                      borderRadius: t.radiusTag,
                      backgroundColor: t.surface,
                      border: `1px solid ${t.border}`,
                      fontSize: 16,
                      fontWeight: 800,
                      color: t.danger,
                    }}
                  >
                    {b.taxTag}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 底部合规结论条 */}
          <div
            style={{
              marginTop: 18,
              padding: "14px 20px",
              borderRadius: t.radiusInner,
              backgroundColor: t.accentSoft,
              border: `1px solid ${t.borderStrong}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 20, fontWeight: 900, color: t.ink }}>{footerRule}</span>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, fontWeight: 900, color: t.accent }}>VERIFIED</span>
          </div>
        </div>
      </div>
    </VGStage>
  );
};
