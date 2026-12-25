import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES } from "../../themes/tokens";
import {
  CheckLegendBar,
  cueAt,
  Editorial3DCanvas,
  EditorialTitle,
  NV3DBaseSchema,
  ZFloat,
} from "./NV3D_Primitives";

/* ============================================================================
 * NV12 · 3D 股价区间拖选跌幅卡（01:13 / 01:40 精工 3D 版）
 * ========================================================================== */
export const NV12_StockRangeDrawdownSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("股价表现"),
  subtitle: z.string().default("RANGE DRAWDOWN ANALYSIS"),
  rangeLabel: z.string().default("11/06 – 11/16 · 区间涨跌幅"),
  ticker: z.string().default("英伟达 NVDA"),
  drawdown: z.string().default("-16.34%"),
});

export const NV12_StockRangeDrawdown: React.FC<z.infer<typeof NV12_StockRangeDrawdownSchema>> = ({
  theme, transparentBg, sourceText, title, subtitle, rangeLabel, ticker, drawdown,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const dragP = interpolate(frame, [10, 66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const pop = spring({ frame: Math.max(0, frame - 46), fps, config: { damping: 14, stiffness: 150 } });
  const W = 860;
  const H = 490;
  const xStart = 210;
  const xEnd = xStart + 430 * dragP;
  const pts = [[0, 128], [105, 148], [210, 118], [320, 206], [430, 248], [540, 316], [640, 398], [740, 274], [860, 306]];
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const yTicks = [{ v: "$210", y: 80 }, { v: "$190", y: 190 }, { v: "$170", y: 300 }, { v: "$150", y: 410 }];

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="dolly_left" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} />
      <div style={{ position: "relative", width: W + 64, height: H + 46, transformStyle: "preserve-3d" }}>
        <svg width={W + 64} height={H + 46} viewBox={`0 0 ${W + 64} ${H + 46}`} style={{ overflow: "visible" }}>
          {yTicks.map((yt) => (
            <g key={yt.v}>
              <line x1={0} y1={yt.y} x2={W} y2={yt.y} stroke={t.inkMuted} strokeOpacity={0.28} strokeDasharray="5 6" strokeWidth={1.5} />
              <text x={W + 14} y={yt.y + 6} fill={t.inkMuted} fontSize={19} fontWeight={700} fontFamily={FONT_MONO}>{yt.v}</text>
            </g>
          ))}
          <line x1={0} y1={H - 20} x2={W} y2={H - 20} stroke={t.inkMuted} strokeWidth={1.5} />
          <rect x={xStart} y={40} width={Math.max(0, xEnd - xStart)} height={H - 60} fill={t.accentSoft} opacity={0.78} />
          <line x1={xStart} y1={40} x2={xStart} y2={H - 20} stroke={t.accent} strokeWidth={2.5} strokeDasharray="6 5" />
          <line x1={xEnd} y1={40} x2={xEnd} y2={H - 20} stroke={t.danger} strokeWidth={2.5} strokeDasharray="6 5" />
          <path d={d} fill="none" stroke={t.accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          {pts.map(([px, py], i) => (
            <circle key={i} cx={px} cy={py} r={i === 2 || i === 6 ? 9 : 5.5} fill={t.surface} stroke={i === 6 ? t.danger : t.accent} strokeWidth={3.5} />
          ))}
          <g transform={`translate(${xEnd}, ${interpolate(dragP, [0, 1], [140, 380])})`}>
            <polygon points="0,0 20,14 11,16 15,28 9,30 5,18 0,24" fill={t.ink} stroke={t.surface} strokeWidth={2} />
          </g>
          <text x={210} y={H + 14} textAnchor="middle" fill={t.inkMuted} fontSize={19} fontWeight={700} fontFamily={FONT_MONO}>11/06</text>
          <text x={640} y={H + 14} textAnchor="middle" fill={t.danger} fontSize={19} fontWeight={900} fontFamily={FONT_MONO}>11/16</text>
        </svg>

        <ZFloat
          z={60}
          style={{
            position: "absolute",
            left: 26,
            top: 230,
            width: 344,
            borderRadius: 12,
            backgroundColor: t.surface,
            border: `2px solid ${t.borderStrong}`,
            boxShadow: `0 28px 64px rgba(0,0,0,0.24)`,
            padding: "20px 24px",
            opacity: pop,
            transform: `translateZ(60px) translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 700, fontFamily: FONT_MONO, color: t.inkMuted, marginBottom: 10 }}>{rangeLabel}</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: 24, fontWeight: 900, color: t.ink }}>{ticker}</span>
            <span style={{ fontSize: 40, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger }}>{drawdown}</span>
          </div>
          <div style={{ marginTop: 10, height: 4, borderRadius: 2, backgroundColor: t.dangerSoft }}>
            <div style={{ width: `${dragP * 100}%`, height: "100%", borderRadius: 2, backgroundColor: t.danger }} />
          </div>
        </ZFloat>
      </div>
      <CheckLegendBar t={t} items={[{ label: "英伟达 NVDA", color: t.accent, checked: true }, { label: "费城半导体指数", color: t.inkMuted, checked: false }, { label: "纳斯达克", color: t.inkMuted, checked: false }]} />
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV13 · 3D 单日事件悬停 Tooltip 卡（01:20 精工 3D 版）
 * ========================================================================== */
export const NV13_StockEventTooltipCardSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("股价表现"),
  subtitle: z.string().default("EVENT SHOCK · SINGLE DAY"),
  dateTag: z.string().default("英伟达 NVDA · 11月9日"),
  eventName: z.string().default("突发利空披露"),
  pct: z.string().default("-4.27%"),
  desc: z.string().default("情绪短期受挫，机构资金快速观望离场"),
});

export const NV13_StockEventTooltipCard: React.FC<z.infer<typeof NV13_StockEventTooltipCardSchema>> = ({
  theme, transparentBg, sourceText, title, subtitle, dateTag, eventName, pct, desc,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const cardIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 150 } });
  const draw = interpolate(frame, [4, 58], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const pulse = 1 + Math.sin(frame * 0.22) * 0.16;
  const W = 860;
  const H = 490;
  const pts = [[0, 118], [150, 140], [310, 130], [450, 214], [590, 316], [730, 378], [860, 412]];
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="dolly_right" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} />
      <div style={{ position: "relative", width: W + 64, height: H + 40, transformStyle: "preserve-3d" }}>
        <svg width={W + 64} height={H + 40} viewBox={`0 0 ${W + 64} ${H + 40}`} style={{ overflow: "visible" }}>
          {[90, 200, 310, 420].map((y) => (
            <line key={y} x1={0} y1={y} x2={W} y2={y} stroke={t.inkMuted} strokeOpacity={0.25} strokeDasharray="5 6" />
          ))}
          <rect x={426} y={36} width={48} height={H - 56} fill={t.danger} opacity={0.2} />
          <line x1={450} y1={36} x2={450} y2={H - 20} stroke={t.danger} strokeDasharray="5 5" strokeWidth={2} />
          <path d={d} fill="none" stroke={t.accent} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          <circle cx={450} cy={214} r={20 * pulse} fill="none" stroke={t.danger} strokeWidth={2.5} opacity={0.75} />
          <circle cx={450} cy={214} r={10} fill={t.danger} stroke={t.surface} strokeWidth={3.5} />
          <text x={450} y={H + 14} textAnchor="middle" fill={t.danger} fontSize={20} fontWeight={900} fontFamily={FONT_MONO}>11/09</text>
        </svg>

        <ZFloat
          z={68}
          style={{
            position: "absolute",
            left: 18,
            top: 96,
            width: 382,
            borderRadius: 14,
            backgroundColor: t.surface,
            border: `2px solid ${t.borderStrong}`,
            boxShadow: `0 30px 70px rgba(0,0,0,0.28)`,
            padding: "24px 26px",
            opacity: cardIn,
            transform: `translateZ(68px) translateY(${interpolate(cardIn, [0, 1], [28, 0])}px)`,
          }}
        >
          <div style={{ fontSize: 17, fontWeight: 700, fontFamily: FONT_MONO, color: t.inkMuted, marginBottom: 8 }}>{dateTag}</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: t.ink, marginBottom: 14 }}>{eventName}</div>
          <div style={{ display: "inline-block", padding: "8px 18px", borderRadius: 6, border: `2.5px solid ${t.ink}`, fontSize: 38, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, marginBottom: 14 }}>{pct}</div>
          <div style={{ fontSize: 21, fontWeight: 600, color: t.inkSecondary, lineHeight: 1.48 }}>{desc}</div>
        </ZFloat>
      </div>
      <CheckLegendBar t={t} items={[{ label: "英伟达 NVDA", color: t.accent, checked: true }, { label: "事件日标注", color: t.danger, checked: true }]} />
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV14 · 3D 多事件连续打钉复盘图（01:26 / 01:33 精工 3D 版）
 * ========================================================================== */
export const NV14_StockMultiPinSequenceSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("连环事件冲击复盘"),
  subtitle: z.string().default("MULTI-EVENT IMPACT TIMELINE"),
  pins: z
    .array(z.object({ label: z.string(), date: z.string(), x: z.number(), y: z.number() }))
    .default([
      { label: "① 传闻发酵", date: "11/06", x: 200, y: 150 },
      { label: "② 监管问询", date: "11/10", x: 440, y: 248 },
      { label: "③ 出口收紧", date: "11/16", x: 680, y: 368 },
    ]),
});

export const NV14_StockMultiPinSequence: React.FC<z.infer<typeof NV14_StockMultiPinSequenceSchema>> = ({
  theme, transparentBg, sourceText, cueFrames, title, subtitle, pins,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const draw = interpolate(frame, [2, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const pts = [[0, 110], [110, 128], [200, 150], [320, 208], [440, 248], [560, 294], [680, 368], [790, 260], [880, 290]];
  const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="swing_lr" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} />
      <div style={{ position: "relative", width: 880, height: 470, transformStyle: "preserve-3d" }}>
        <svg width={880} height={470} viewBox="0 0 880 470" style={{ overflow: "visible" }}>
          {[100, 220, 340, 440].map((y) => (
            <line key={y} x1={0} y1={y} x2={880} y2={y} stroke={t.inkMuted} strokeOpacity={0.22} strokeDasharray="5 6" />
          ))}
          <path d={d} fill="none" stroke={t.accent} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
          {pins.map((pin, i) => {
            const p = spring({ frame: Math.max(0, frame - cueAt(cueFrames, i, 10 + i * 22)), fps, config: { damping: 14, stiffness: 150 } });
            const c = i === 2 ? t.danger : i === 1 ? t.highlight : t.accentSecondary;
            return (
              <g key={i} opacity={p}>
                <rect x={pin.x - 18} y={36} width={36} height={396} fill={c} opacity={0.18} />
                <line x1={pin.x} y1={pin.y} x2={pin.x} y2={pin.y - 84} stroke={c} strokeWidth={2.5} strokeDasharray="4 4" />
                <circle cx={pin.x} cy={pin.y} r={9.5} fill={c} stroke={t.surface} strokeWidth={3} />
                <text x={pin.x} y={456} textAnchor="middle" fill={t.inkMuted} fontSize={19} fontWeight={700} fontFamily={FONT_MONO}>{pin.date}</text>
              </g>
            );
          })}
        </svg>

        {pins.map((pin, i) => {
          const p = spring({ frame: Math.max(0, frame - cueAt(cueFrames, i, 10 + i * 22)), fps, config: { damping: 13, stiffness: 150 } });
          const c = i === 2 ? t.danger : i === 1 ? t.highlight : t.accentSecondary;
          return (
            <ZFloat
              key={i}
              z={44 + i * 8}
              style={{
                position: "absolute",
                left: pin.x - 98,
                top: pin.y - 138,
                width: 196,
                padding: "10px 12px",
                borderRadius: 8,
                backgroundColor: t.surface,
                border: `2px solid ${c}`,
                boxShadow: `0 16px 36px rgba(0,0,0,0.2)`,
                textAlign: "center",
                fontSize: 21,
                fontWeight: 900,
                color: t.ink,
                opacity: p,
              }}
            >
              {pin.label}
            </ZFloat>
          );
        })}
      </div>
      <CheckLegendBar t={t} items={[{ label: "消息面", color: t.accentSecondary, checked: true }, { label: "监管面", color: t.highlight, checked: true }, { label: "政策面", color: t.danger, checked: true }]} />
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV15 · 3D 双陀螺光环概念章节卡（03:20 精工 3D 版）
 * ========================================================================== */
export const NV15_RevolvingHaloChapterSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("循环融资"),
  enSub: z.string().default("Revolving financing"),
});

export const NV15_RevolvingHaloChapter: React.FC<z.infer<typeof NV15_RevolvingHaloChapterSchema>> = ({
  theme, transparentBg, sourceText, title, enSub,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const enter = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 16, stiffness: 100 } });
  const r1 = frame * 0.7;
  const r2 = -frame * 0.45;

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} dark rig="hero_hold" sourceText={sourceText}>
      <div style={{ position: "relative", width: 720, height: 720, display: "flex", alignItems: "center", justifyContent: "center", transformStyle: "preserve-3d" }}>
        <div style={{ position: "absolute", width: 580, height: 580, borderRadius: "50%", border: `2.5px solid ${t.accentSecondary}`, opacity: 0.65 * enter, boxShadow: `0 0 80px ${t.accentGlow}, inset 0 0 50px ${t.accentGlow}`, transform: `translateZ(0px) rotateX(62deg) rotateZ(${r1}deg)` }} />
        <div style={{ position: "absolute", width: 640, height: 640, borderRadius: "50%", border: `2px dashed ${t.highlight}`, opacity: 0.5 * enter, transform: `translateZ(20px) rotateY(54deg) rotateZ(${r2}deg)` }} />
        <div style={{ position: "absolute", width: 500, height: 500, borderRadius: "50%", border: `1.5px solid ${t.onAccent}`, opacity: 0.25 * enter, transform: `translateZ(-20px)` }} />
        <ZFloat z={58} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: enter }}>
          <div style={{ fontSize: 102, fontWeight: 900, color: t.onAccent, letterSpacing: 14, fontFamily: FONT_DISPLAY, textShadow: `0 12px 44px ${t.accentGlow}` }}>{title}</div>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: FONT_MONO, color: t.highlight, letterSpacing: 5 }}>{enSub}</div>
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV16 · 3D 四节点循环拓扑自动推拉摇移（03:26→03:53 精工 3D 版）
 * ========================================================================== */
export const NV16_TopologyFocusZoomSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("四方循环融资闭环"),
  subtitle: z.string().default("CIRCULAR FINANCING TOPOLOGY"),
  nodeA: z.string().default("英伟达"),
  nodeB: z.string().default("模型公司"),
  nodeC: z.string().default("数据中心"),
  nodeD: z.string().default("新云厂商"),
  riskLabel: z.string().default("担保 / 回租"),
});

export const NV16_TopologyFocusZoom: React.FC<z.infer<typeof NV16_TopologyFocusZoomSchema>> = ({
  theme, transparentBg, sourceText, title, subtitle, nodeA, nodeB, nodeC, nodeD, riskLabel,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const camX = interpolate(frame, [0, 36, 72, 112], [-150, -150, 150, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const camSc = interpolate(frame, [0, 70, 112], [1.14, 1.08, 0.94], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const flow = (frame * 1.45) % 100;
  const dash = -(frame * 2.4);

  const NodeBox: React.FC<{ x: number; y: number; label: string; sub: string; act?: boolean }> = ({ x, y, label, sub, act }) => (
    <ZFloat
      z={act ? 56 : 34}
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 248,
        height: 128,
        borderRadius: 14,
        backgroundColor: act ? t.accent : t.surface,
        border: `2.5px solid ${act ? t.highlight : t.borderStrong}`,
        boxShadow: `0 22px 48px rgba(0,0,0,0.22)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
      }}
    >
      <div style={{ fontSize: 34, fontWeight: 900, color: act ? t.onAccent : t.ink }}>{label}</div>
      <div style={{ fontSize: 17, fontWeight: 700, fontFamily: FONT_MONO, color: act ? t.highlight : t.inkMuted }}>{sub}</div>
    </ZFloat>
  );

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="diag_tl" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} mb={28} />
      <div style={{ position: "relative", width: 920, height: 640, transformStyle: "preserve-3d", transform: `translate3d(${camX.toFixed(1)}px, 0, 0) scale(${camSc.toFixed(3)})` }}>
        <svg width={920} height={640} viewBox="0 0 920 640" style={{ overflow: "visible" }}>
          <defs>
            <marker id="nv3dArr" markerWidth="11" markerHeight="11" refX="9" refY="5.5" orient="auto">
              <path d="M0,1 L9,5.5 L0,10 Z" fill={t.accent} />
            </marker>
          </defs>
          <path d="M 278 124 L 642 124" fill="none" stroke={t.accent} strokeWidth={4} markerEnd="url(#nv3dArr)" />
          <path d="M 766 188 L 766 432" fill="none" stroke={t.accent} strokeWidth={4} markerEnd="url(#nv3dArr)" />
          <path d="M 642 496 L 278 496" fill="none" stroke={t.accent} strokeWidth={4} markerEnd="url(#nv3dArr)" />
          <path d="M 154 432 L 154 188" fill="none" stroke={t.accent} strokeWidth={4} markerEnd="url(#nv3dArr)" />
          <path d="M 278 158 L 642 462" fill="none" stroke={t.danger} strokeWidth={3.5} strokeDasharray="12 10" strokeDashoffset={dash} />
          <circle cx={278 + (364 * flow) / 100} cy={124} r={8} fill={t.highlight} />
          <circle cx={766} cy={188 + (244 * flow) / 100} r={8} fill={t.highlight} />
          <circle cx={642 - (364 * flow) / 100} cy={496} r={8} fill={t.highlight} />
          <circle cx={154} cy={432 - (244 * flow) / 100} r={8} fill={t.highlight} />
        </svg>
        <NodeBox x={30} y={60} label={nodeA} sub="INVESTOR" act />
        <NodeBox x={642} y={60} label={nodeB} sub="AI LAB" />
        <NodeBox x={642} y={432} label={nodeC} sub="DATA CENTER" />
        <NodeBox x={30} y={432} label={nodeD} sub="NEO-CLOUD" />
        <ZFloat z={72} style={{ position: "absolute", left: 348, top: 286, width: 224, padding: "12px 0", borderRadius: 8, backgroundColor: t.danger, color: t.onAccent, textAlign: "center", fontSize: 22, fontWeight: 900, boxShadow: `0 18px 42px rgba(0,0,0,0.3)` }}>
          {riskLabel}
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};
