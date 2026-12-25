import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, ThemeIdSchema, ThemeTokens, THEMES } from "../../themes/tokens";

const EditorialBaseSchema = {
  theme: ThemeIdSchema.default("jack"),
  transparentBg: z.boolean().default(false),
  sourceText: z.string().default("来源：公开市场数据 / 财报整理"),
  cueFrames: z.array(z.number()).optional(),
};

const getCue = (cueFrames: number[] | undefined, idx: number, fallback: number) =>
  cueFrames && typeof cueFrames[idx] === "number" ? cueFrames[idx] : fallback;

/** 极细点阵纸感背景（对齐参考片杂志/演播室底纹，零笨重边框） */
const DotPaperStage: React.FC<{
  t: ThemeTokens;
  transparentBg: boolean;
  sourceText?: string;
  darkOverride?: boolean;
  children: React.ReactNode;
}> = ({ t, transparentBg, sourceText, darkOverride, children }) => {
  const isDark = darkOverride ?? t.isDark;
  const dotColor = isDark ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.08)";
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : isDark ? t.surfaceDark : t.paper,
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
      }}
    >
      {!transparentBg && (
        <>
          <AbsoluteFill
            style={{
              backgroundImage: `radial-gradient(${dotColor} 1.5px, transparent 1.5px)`,
              backgroundSize: "28px 28px",
              pointerEvents: "none",
            }}
          />
          <AbsoluteFill
            style={{
              background: isDark
                ? "radial-gradient(ellipse 80% 58% at 50% 48%, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0.52) 100%)"
                : "radial-gradient(ellipse 90% 65% at 50% 48%, rgba(255,255,255,0.2) 0%, rgba(0,0,0,0.06) 100%)",
              pointerEvents: "none",
            }}
          />
        </>
      )}
      {children}
      {sourceText && (
        <div
          style={{
            position: "absolute",
            right: 48,
            top: 1690,
            fontSize: 19,
            fontWeight: 600,
            fontFamily: FONT_MONO,
            color: isDark ? t.inkMuted : t.inkSecondary,
            opacity: 0.72,
            letterSpacing: 0.6,
            zIndex: 30,
          }}
        >
          {sourceText}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * NV01 · 3D 演播室股价/指标折线图 + 事件光带 + 底部勾选图例栏（复刻 02:53 / 05:00）
 * ========================================================================== */
export const NV01_StockEventChart3DSchema = z.object({
  ...EditorialBaseSchema,
  title: z.string().default("股价表现"),
  subtitle: z.string().default("Stock Prices"),
  tickerName: z.string().default("英伟达"),
  tickerCode: z.string().default("NVDA"),
  eventLabel: z.string().default("重大利空事件披露"),
  bandLabel: z.string().default("11/20 单日 -14%"),
  legends: z.array(z.string()).default(["英伟达 NVDA", "费城半导体指数", "纳斯达克指数", "英特尔"]),
});

export const NV01_StockEventChart3D: React.FC<z.infer<typeof NV01_StockEventChart3DSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  cueFrames,
  title,
  subtitle,
  tickerName,
  tickerCode,
  eventLabel,
  bandLabel,
  legends,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  // 真实 3D 透视推进：斜切入场 → 平滑拉近事件点
  const camP = interpolate(frame, [0, 96], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const rx = interpolate(camP, [0, 0.5, 1], [12, 6, 4]);
  const ry = interpolate(camP, [0, 0.5, 1], [-18, -8, -4]);
  const sc = interpolate(camP, [0, 0.5, 1], [0.88, 0.96, 1.02]);

  const drawMain = interpolate(frame, [4, getCue(cueFrames, 0, 56)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const evPop = spring({ frame: Math.max(0, frame - getCue(cueFrames, 1, 34)), fps, config: { damping: 14, stiffness: 150 } });
  const bandIn = spring({ frame: Math.max(0, frame - getCue(cueFrames, 2, 58)), fps, config: { damping: 16, stiffness: 130 } });

  // 图表几何（SVG 坐标）
  const W = 880;
  const H = 560;
  const mainPts = [
    [0, 180], [90, 148], [160, 165], [220, 198], [285, 290],
    [350, 240], [420, 265], [510, 320], [585, 365], [635, 482],
    [705, 308], [785, 355], [880, 318],
  ];
  const benchPts = [
    [0, 240], [160, 222], [350, 248], [510, 262], [635, 286], [785, 255], [880, 244],
  ];
  const toPath = (pts: number[][]) => pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const yTicks = [
    { val: "$200", y: 60 },
    { val: "$180", y: 185 },
    { val: "$160", y: 310 },
    { val: "$140", y: 435 },
    { val: "$120", y: 540 },
  ];
  const xTicks = [
    { label: "10/30", x: 110 },
    { label: "11/10", x: 350 },
    { label: "11/20", x: 635 },
  ];

  return (
    <DotPaperStage t={t} transparentBg={transparentBg} sourceText={sourceText}>
      <AbsoluteFill style={{ perspective: 1100, perspectiveOrigin: "50% 48%", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width: 990,
            paddingTop: 120,
            paddingBottom: 140,
            transformStyle: "preserve-3d",
            transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* 标题区（极简克制杂志风） */}
          <div style={{ fontSize: 58, fontWeight: 900, color: t.ink, letterSpacing: 2 }}>{title}</div>
          <div style={{ fontSize: 22, fontWeight: 600, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 1.5, marginBottom: 42 }}>
            {subtitle}
          </div>

          {/* 精密 SVG 折线舞台 */}
          <div style={{ position: "relative", width: W + 90, height: H + 56 }}>
            <svg width={W + 90} height={H + 56} viewBox={`0 0 ${W + 90} ${H + 56}`} style={{ overflow: "visible" }}>
              {/* 11/20 红色事件竖带高亮 */}
              <rect
                x={612}
                y={20}
                width={46}
                height={H - 20}
                fill={t.danger}
                opacity={bandIn * 0.22}
              />

              {/* 极细水平虚线刻度 */}
              {yTicks.map((yt) => (
                <g key={yt.val}>
                  <line x1={0} y1={yt.y} x2={W} y2={yt.y} stroke={t.inkMuted} strokeOpacity={0.28} strokeWidth={1.5} strokeDasharray="5 6" />
                  <text x={W + 16} y={yt.y + 6} fill={t.inkMuted} fontSize={20} fontWeight={600} fontFamily={FONT_MONO}>
                    {yt.val}
                  </text>
                </g>
              ))}

              {/* 底部 X 轴 */}
              <line x1={0} y1={H} x2={W} y2={H} stroke={t.inkMuted} strokeOpacity={0.55} strokeWidth={1.5} />
              {xTicks.map((xt) => (
                <text key={xt.label} x={xt.x} y={H + 34} textAnchor="middle" fill={xt.label === "11/20" ? t.danger : t.inkMuted} fontSize={20} fontWeight={xt.label === "11/20" ? 800 : 600} fontFamily={FONT_MONO}>
                  {xt.label}
                </text>
              ))}

              {/* 基准虚线 */}
              <path
                d={toPath(benchPts)}
                fill="none"
                stroke={t.inkMuted}
                strokeWidth={2.5}
                strokeDasharray="7 7"
                strokeOpacity={0.55 * drawMain}
              />

              {/* 主折线（带 pathLength 丝滑描画） */}
              <path
                d={toPath(mainPts)}
                fill="none"
                stroke={t.accent}
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - drawMain}
              />

              {/* 节点白芯圆点 */}
              {mainPts.map(([px, py], i) => {
                const showAt = i / (mainPts.length - 1);
                if (drawMain < showAt) return null;
                const isDip = i === 9;
                const isEv = i === 4;
                return (
                  <circle
                    key={i}
                    cx={px}
                    cy={py}
                    r={isDip || isEv ? 9 : 6.5}
                    fill={t.surface}
                    stroke={isDip || isEv ? t.danger : t.accent}
                    strokeWidth={3.5}
                  />
                );
              })}

              {/* 弯曲红箭头 + 事件注解 */}
              <g opacity={evPop} transform={`translate(0, ${interpolate(evPop, [0, 1], [-16, 0])})`}>
                <path d="M 332 168 Q 302 185 288 268" fill="none" stroke={t.danger} strokeWidth={3} strokeLinecap="round" />
                <polygon points="288,274 281,256 297,259" fill={t.danger} />
                <text x={342} y={162} fill={t.danger} fontSize={23} fontWeight={800} fontFamily={FONT_DISPLAY}>
                  {eventLabel}
                </text>
              </g>
            </svg>

            {/* 左侧起点标牌 */}
            <div style={{ position: "absolute", left: 0, top: 205, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: t.ink }}>{tickerName}</span>
              <span style={{ fontSize: 18, fontWeight: 700, fontFamily: FONT_MONO, color: t.inkMuted }}>{tickerCode}</span>
            </div>

            {/* 暴跌光带悬浮小标 */}
            <div
              style={{
                position: "absolute",
                left: 550,
                top: 492,
                padding: "8px 16px",
                borderRadius: 6,
                backgroundColor: t.danger,
                color: t.onAccent,
                fontSize: 20,
                fontWeight: 800,
                fontFamily: FONT_MONO,
                opacity: bandIn,
                transform: `translateY(${interpolate(bandIn, [0, 1], [12, 0])}px)`,
              }}
            >
              {bandLabel}
            </div>
          </div>

          {/* 底部极精致带勾选框图例栏 */}
          <div
            style={{
              marginTop: 34,
              padding: "16px 26px",
              borderRadius: 10,
              backgroundColor: t.surface,
              border: `1.5px solid ${t.borderStrong}`,
              boxShadow: `0 12px 30px rgba(0,0,0,0.08)`,
              display: "flex",
              alignItems: "center",
              gap: 28,
            }}
          >
            {legends.map((lg, i) => {
              const checked = i === 0;
              return (
                <div key={lg} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 4,
                      backgroundColor: checked ? t.accent : "transparent",
                      border: `2px solid ${checked ? t.accent : t.border}`,
                      color: t.onAccent,
                      fontSize: 15,
                      fontWeight: 900,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {checked ? "✓" : ""}
                  </div>
                  <span style={{ fontSize: 20, fontWeight: checked ? 900 : 600, color: checked ? t.ink : t.inkMuted }}>
                    {lg}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </DotPaperStage>
  );
};

/* ============================================================================
 * NV02 · 四节点循环融资拓扑 + 自动推拉摇移运镜（复刻 03:26 → 03:33 → 03:53）
 * ========================================================================== */
export const NV02_CircularFinanceGraphSchema = z.object({
  ...EditorialBaseSchema,
  nodeA: z.string().default("英伟达"),
  nodeB: z.string().default("模型公司"),
  nodeC: z.string().default("数据中心"),
  nodeD: z.string().default("新云厂商"),
  edgeAB: z.string().default("股权投资"),
  edgeBC: z.string().default("算力订单"),
  edgeCD: z.string().default("租金回报"),
  edgeDA: z.string().default("采购芯片"),
  riskLabel: z.string().default("租金担保 / 回租"),
});

export const NV02_CircularFinanceGraph: React.FC<z.infer<typeof NV02_CircularFinanceGraphSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  nodeA,
  nodeB,
  nodeC,
  nodeD,
  edgeAB,
  edgeBC,
  edgeCD,
  edgeDA,
  riskLabel,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];

  // 真实镜头自动追踪：右半特写 → 左半摇镜 → 拉远看全部 4 节点闭环
  const camX = interpolate(frame, [0, 38, 74, 110], [-210, -210, 210, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const camY = interpolate(frame, [0, 74, 110], [-60, 40, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const camScale = interpolate(frame, [0, 70, 110], [1.18, 1.12, 0.78], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const flow = (frame * 1.4) % 100;
  const dashOffset = -(frame * 2.2);

  const NodeBox: React.FC<{ x: number; y: number; title: string; sub: string; accent?: boolean }> = ({
    x,
    y,
    title,
    sub,
    accent,
  }) => (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        width={256}
        height={136}
        rx={14}
        fill={accent ? t.accent : t.surface}
        stroke={accent ? t.accent : t.borderStrong}
        strokeWidth={accent ? 3 : 2}
      />
      <text x={128} y={64} textAnchor="middle" fill={accent ? t.onAccent : t.ink} fontSize={36} fontWeight={900} fontFamily={FONT_DISPLAY}>
        {title}
      </text>
      <text x={128} y={102} textAnchor="middle" fill={accent ? t.highlight : t.inkMuted} fontSize={20} fontWeight={700} fontFamily={FONT_MONO}>
        {sub}
      </text>
    </g>
  );

  return (
    <DotPaperStage t={t} transparentBg={transparentBg} sourceText={sourceText}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `translate3d(${camX.toFixed(1)}px, ${camY.toFixed(1)}px, 0) scale(${camScale.toFixed(3)})` }}>
          <svg width={1180} height={860} viewBox="0 0 1180 860" style={{ overflow: "visible" }}>
            <defs>
              <marker id="nvArrow" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto">
                <path d="M0,1 L10,6 L0,11 Z" fill={t.accent} />
              </marker>
              <marker id="nvArrowRisk" markerWidth="12" markerHeight="12" refX="9" refY="6" orient="auto">
                <path d="M0,1 L10,6 L0,11 Z" fill={t.danger} />
              </marker>
            </defs>

            {/* 实线正交闭环路径 + 流动光点 */}
            <path d="M 346 188 L 834 188" fill="none" stroke={t.accent} strokeWidth={4} markerEnd="url(#nvArrow)" />
            <path d="M 962 256 L 962 560" fill="none" stroke={t.accent} strokeWidth={4} markerEnd="url(#nvArrow)" />
            <path d="M 834 630 L 346 630" fill="none" stroke={t.accent} strokeWidth={4} markerEnd="url(#nvArrow)" />
            <path d="M 218 560 L 218 256" fill="none" stroke={t.accent} strokeWidth={4} markerEnd="url(#nvArrow)" />

            {/* 红色虚线风险担保对角线 */}
            <path
              d="M 346 226 L 834 592"
              fill="none"
              stroke={t.danger}
              strokeWidth={3.5}
              strokeDasharray="12 10"
              strokeDashoffset={dashOffset}
              markerEnd="url(#nvArrowRisk)"
            />

            {/* 流动光点（持续生命力） */}
            <circle cx={346 + (488 * flow) / 100} cy={188} r={8} fill={t.highlight} />
            <circle cx={962} cy={256 + (304 * flow) / 100} r={8} fill={t.highlight} />
            <circle cx={834 - (488 * flow) / 100} cy={630} r={8} fill={t.highlight} />
            <circle cx={218} cy={560 - (304 * flow) / 100} r={8} fill={t.highlight} />

            {/* 路径标签 */}
            <rect x={515} y={144} width={150} height={38} rx={6} fill={t.surface} stroke={t.borderStrong} />
            <text x={590} y={170} textAnchor="middle" fill={t.accent} fontSize={22} fontWeight={800}>{edgeAB}</text>

            <rect x={984} y={390} width={150} height={38} rx={6} fill={t.surface} stroke={t.borderStrong} />
            <text x={1059} y={416} textAnchor="middle" fill={t.accent} fontSize={22} fontWeight={800}>{edgeBC}</text>

            <rect x={515} y={648} width={150} height={38} rx={6} fill={t.surface} stroke={t.borderStrong} />
            <text x={590} y={674} textAnchor="middle" fill={t.accent} fontSize={22} fontWeight={800}>{edgeCD}</text>

            <rect x={46} y={390} width={150} height={38} rx={6} fill={t.surface} stroke={t.borderStrong} />
            <text x={121} y={416} textAnchor="middle" fill={t.accent} fontSize={22} fontWeight={800}>{edgeDA}</text>

            <rect x={474} y={388} width={232} height={44} rx={8} fill={t.danger} />
            <text x={590} y={418} textAnchor="middle" fill={t.onAccent} fontSize={22} fontWeight={900}>{riskLabel}</text>

            {/* 4 个精密实体节点 */}
            <NodeBox x={90} y={120} title={nodeA} sub="SUPPLIER / INVESTOR" accent />
            <NodeBox x={834} y={120} title={nodeB} sub="AI LAB / BUYER" />
            <NodeBox x={834} y={562} title={nodeC} sub="DATA CENTER" />
            <NodeBox x={90} y={562} title={nodeD} sub="NEO-CLOUD" />
          </svg>
        </div>
      </AbsoluteFill>
    </DotPaperStage>
  );
};

/* ============================================================================
 * NV03 · 极简发光圆环概念章节卡（复刻 03:20 · 循环融资）
 * ========================================================================== */
export const NV03_HaloConceptTitleSchema = z.object({
  ...EditorialBaseSchema,
  title: z.string().default("循环融资"),
  enSub: z.string().default("Revolving financing"),
});

export const NV03_HaloConceptTitle: React.FC<z.infer<typeof NV03_HaloConceptTitleSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  title,
  enSub,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const enter = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 16, stiffness: 100 } });
  const rot = frame * 0.45;
  const breath = 1 + Math.sin(frame * 0.08) * 0.03;

  return (
    <DotPaperStage t={t} transparentBg={transparentBg} sourceText={sourceText} darkOverride>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 120 }}>
        {/* 细双环 */}
        <div
          style={{
            position: "absolute",
            width: 580,
            height: 580,
            borderRadius: "50%",
            border: `2px solid ${t.accentSecondary}`,
            opacity: 0.48 * enter,
            boxShadow: `0 0 80px ${t.accentGlow}, inset 0 0 60px ${t.accentGlow}`,
            transform: `scale(${(interpolate(enter, [0, 1], [0.7, 1]) * breath).toFixed(4)})`,
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 626,
            height: 626,
            borderRadius: "50%",
            border: `1.5px dashed ${t.highlight}`,
            opacity: 0.35 * enter,
            transform: `rotate(${rot}deg)`,
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
            opacity: enter,
            transform: `translateY(${interpolate(enter, [0, 1], [20, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 96, fontWeight: 900, color: t.onAccent, letterSpacing: 12, textShadow: `0 0 40px ${t.accentGlow}` }}>
            {title}
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, fontFamily: FONT_MONO, color: t.highlight, letterSpacing: 4 }}>
            {enSub}
          </div>
        </div>
      </AbsoluteFill>
    </DotPaperStage>
  );
};

/* ============================================================================
 * NV04 · 财经报道原文滚动阅读器（复刻 03:00 · 路透社/WSJ 排版）
 * ========================================================================== */
export const NV04_ReutersPressReaderSchema = z.object({
  ...EditorialBaseSchema,
  section: z.string().default("Business  ·  Finance  ·  Markets"),
  headline: z.string().default("Nvidia's accounting is a focus of US SEC investigation, sources say"),
  byline: z.string().default("By Chris Prentice and Alexandra Alper  ·  Updated November 25, 2026"),
  caption: z.string().default("核心关注点：循环融资、关联采购与应收账款确认方式"),
  bodyLine1: z.string().default("监管机构正在核查相关交易是否构成实质性回流收入，以及表外担保对财报透明度的影响。"),
  bodyLine2: z.string().default("市场担忧一旦算力投资周期放缓，高度绑定的链条可能触发连锁估值重定价。"),
});

export const NV04_ReutersPressReader: React.FC<z.infer<typeof NV04_ReutersPressReaderSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  cueFrames,
  section,
  headline,
  byline,
  caption,
  bodyLine1,
  bodyLine2,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const scrollY = interpolate(frame, [0, 120], [10, -48], { extrapolateRight: "clamp" });
  const hlW = interpolate(frame, [getCue(cueFrames, 0, 26), getCue(cueFrames, 0, 26) + 34], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  return (
    <DotPaperStage t={t} transparentBg={transparentBg} sourceText={sourceText}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 348 }}>
        <div
          style={{
            width: 960,
            borderRadius: 16,
            backgroundColor: t.surface,
            border: `1.5px solid ${t.borderStrong}`,
            boxShadow: `0 24px 70px rgba(0,0,0,0.16)`,
            overflow: "hidden",
            opacity: enter,
            transform: `translateY(${scrollY.toFixed(1)}px)`,
          }}
        >
          {/* 报头导航 */}
          <div style={{ padding: "20px 44px", borderBottom: `1.5px solid ${t.border}`, fontSize: 20, fontWeight: 700, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 1 }}>
            {section}
          </div>

          <div style={{ padding: "36px 44px 44px" }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: t.ink, lineHeight: 1.22, marginBottom: 18 }}>
              {headline}
            </div>
            <div style={{ fontSize: 20, fontWeight: 600, fontFamily: FONT_MONO, color: t.inkMuted, marginBottom: 28 }}>
              {byline}
            </div>

            {/* 媒体配图位 */}
            <div
              style={{
                width: "100%",
                height: 290,
                borderRadius: 10,
                background: `linear-gradient(145deg, ${t.accent} 0%, ${t.surfaceDark} 100%)`,
                display: "flex",
                alignItems: "flex-end",
                padding: 26,
                boxSizing: "border-box",
                marginBottom: 28,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 700, color: t.onAccent, opacity: 0.92 }}>{caption}</span>
            </div>

            <div style={{ fontSize: 28, lineHeight: 1.62, color: t.inkSecondary, marginBottom: 18, fontWeight: 600 }}>
              {bodyLine1}
            </div>
            <div style={{ position: "relative", display: "inline", padding: "6px 10px" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${hlW}%`, backgroundColor: t.highlight, opacity: 0.42, borderRadius: 4 }} />
              <span style={{ position: "relative", fontSize: 28, lineHeight: 1.62, color: t.ink, fontWeight: 900 }}>
                {bodyLine2}
              </span>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </DotPaperStage>
  );
};

/* ============================================================================
 * NV05 · 多事件时间轴下跌/拐点联动图（精密细线排版）
 * ========================================================================== */
export const NV05_TimelineDropEventsSchema = z.object({
  ...EditorialBaseSchema,
  title: z.string().default("关键节点时间线"),
  subtitle: z.string().default("EVENT TIMELINE · IMPACT TRACK"),
  events: z
    .array(z.object({ date: z.string(), title: z.string(), impact: z.string() }))
    .default([
      { date: "10/30", title: "传出资本开支放缓", impact: "-4.2%" },
      { date: "11/10", title: "高管减持公告披露", impact: "-6.8%" },
      { date: "11/20", title: "监管调查报道落地", impact: "-14.0%" },
    ]),
});

export const NV05_TimelineDropEvents: React.FC<z.infer<typeof NV05_TimelineDropEventsSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  cueFrames,
  title,
  subtitle,
  events,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const lineProg = interpolate(frame, [4, 72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <DotPaperStage t={t} transparentBg={transparentBg} sourceText={sourceText}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 392 }}>
        <div style={{ fontSize: 54, fontWeight: 900, color: t.ink, letterSpacing: 2 }}>{title}</div>
        <div style={{ fontSize: 20, fontWeight: 700, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 2.4, marginBottom: 68 }}>
          {subtitle}
        </div>

        <div style={{ position: "relative", width: 880, height: 640 }}>
          {/* 左侧精密竖线 */}
          <div style={{ position: "absolute", left: 164, top: 0, width: 3, height: `${lineProg * 100}%`, backgroundColor: t.accent }} />

          <div style={{ display: "flex", flexDirection: "column", gap: 68 }}>
            {events.map((ev, i) => {
              const p = spring({ frame: Math.max(0, frame - getCue(cueFrames, i, 10 + i * 24)), fps, config: { damping: 14, stiffness: 135 } });
              const isWorst = i === events.length - 1;
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 36,
                    opacity: p,
                    transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)`,
                  }}
                >
                  <div style={{ width: 130, textAlign: "right", fontSize: 32, fontWeight: 900, fontFamily: FONT_MONO, color: isWorst ? t.danger : t.inkMuted }}>
                    {ev.date}
                  </div>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      backgroundColor: t.surface,
                      border: `5px solid ${isWorst ? t.danger : t.accent}`,
                      flexShrink: 0,
                      zIndex: 2,
                    }}
                  />
                  <div
                    style={{
                      flex: 1,
                      padding: "24px 30px",
                      borderRadius: 12,
                      backgroundColor: t.surface,
                      borderLeft: `6px solid ${isWorst ? t.danger : t.accent}`,
                      boxShadow: `0 12px 32px rgba(0,0,0,0.09)`,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ fontSize: 30, fontWeight: 900, color: t.ink }}>{ev.title}</span>
                    <span style={{ fontSize: 34, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger }}>{ev.impact}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </DotPaperStage>
  );
};

/* ============================================================================
 * NV06 · 电影感中英双语压屏宣言（复刻 05:33 · Too Big To Fail）
 * ========================================================================== */
export const NV06_PosterStatementCinematicSchema = z.object({
  ...EditorialBaseSchema,
  enLine: z.string().default("TOO BIG TO FAIL"),
  zhLine: z.string().default("大而不能倒"),
  subLine: z.string().default("当单一巨头绑定整条算力链，风险就是系统性的"),
});

export const NV06_PosterStatementCinematic: React.FC<z.infer<typeof NV06_PosterStatementCinematicSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  enLine,
  zhLine,
  subLine,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const enIn = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 18, stiffness: 90 } });
  const zhIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 14, stiffness: 120 } });
  const ruleW = interpolate(frame, [26, 60], [0, 760], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <DotPaperStage t={t} transparentBg={transparentBg} sourceText={sourceText} darkOverride>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 140 }}>
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            fontFamily: FONT_MONO,
            color: t.highlight,
            letterSpacing: 12,
            opacity: enIn,
            transform: `scale(${interpolate(enIn, [0, 1], [1.14, 1])})`,
            marginBottom: 24,
            textAlign: "center",
          }}
        >
          {enLine}
        </div>
        <div
          style={{
            fontSize: 118,
            fontWeight: 900,
            color: t.onAccent,
            letterSpacing: 16,
            opacity: zhIn,
            transform: `translateY(${interpolate(zhIn, [0, 1], [28, 0])}px)`,
            textAlign: "center",
          }}
        >
          {zhLine}
        </div>
        <div style={{ width: ruleW, height: 3, backgroundColor: t.accentSecondary, marginTop: 36, marginBottom: 28, opacity: 0.8 }} />
        <div style={{ fontSize: 28, fontWeight: 700, color: t.inkMuted, textAlign: "center", maxWidth: 780, lineHeight: 1.5, opacity: zhIn }}>
          {subLine}
        </div>
      </AbsoluteFill>
    </DotPaperStage>
  );
};
