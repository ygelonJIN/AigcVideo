import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import {
  WD3DWorld,
  WDBaseSchema,
  WDEditorialTag,
  WDStage,
  clamp01,
  mix,
  useWDCueProgress,
  useWDCueSpring,
} from "./WD_Kit";

/* ============================================================================
 * A155 · WDNestedDealBubbles（套娃收购体量对比球 · 2.5D）
 * ========================================================================== */
const BubblePairSchema = z.object({
  buyer: z.string(),
  buyerSub: z.string().default(""),
  target: z.string(),
  targetSub: z.string().default(""),
  amount: z.string(),
  unit: z.string().default("亿"),
  outerSize: z.number().default(460),
  innerSize: z.number().default(290),
  tone: z.enum(["accent", "danger", "secondary"]).default("accent"),
});

export const WDNestedDealBubblesSchema = z.object({
  ...WDBaseSchema,
  eyebrow: z.string().default("SCALE COMPARE · 2.5D"),
  title: z.string().default("历史级收购体量对比"),
  left: BubblePairSchema.default({
    buyer: "头部巨头 A",
    buyerSub: "Acquirer",
    target: "标的公司 A",
    targetSub: "Target Co.",
    amount: "687",
    unit: "亿",
    outerSize: 470,
    innerSize: 300,
    tone: "accent",
  }),
  right: BubblePairSchema.default({
    buyer: "资本方 B",
    buyerSub: "Buyer",
    target: "平台资产 B",
    targetSub: "Asset B",
    amount: "440",
    unit: "亿",
    outerSize: 360,
    innerSize: 220,
    tone: "secondary",
  }),
  caption: z.string().default("同口径现金对价示意 · 单位：美元"),
});

export const WDNestedDealBubbles: React.FC<
  z.infer<typeof WDNestedDealBubblesSchema>
> = ({ theme, transparentBg, cueFrames, eyebrow, title, left, right, caption }) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const tagIn = useWDCueProgress(cueFrames, 0, 0, 14);
  const leftOuter = useWDCueSpring(cueFrames, 0, 4, { damping: 14, stiffness: 110 });
  const leftInner = useWDCueSpring(cueFrames, 1, 16, { damping: 13, stiffness: 120 });
  const leftBadge = useWDCueSpring(cueFrames, 1, 26, { damping: 12, stiffness: 150 });
  const rightOuter = useWDCueSpring(cueFrames, 2, 34, { damping: 14, stiffness: 110 });
  const rightInner = useWDCueSpring(cueFrames, 2, 46, { damping: 13, stiffness: 120 });
  const rightBadge = useWDCueSpring(cueFrames, 2, 56, { damping: 12, stiffness: 150 });

  const orbitP = interpolate(frame, [0, 95], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const rx = mix(15, 5, orbitP) + Math.sin(frame / 26) * 1.4;
  const ry = mix(-16, 6, orbitP) + Math.cos(frame / 32) * 1.8;

  const toneColor = (tone: "accent" | "danger" | "secondary") =>
    tone === "danger" ? t.danger : tone === "secondary" ? t.accentSecondary : t.accent;

  const renderPair = (
    pair: z.infer<typeof BubblePairSchema>,
    outerP: number,
    innerP: number,
    badgeP: number,
    cx: number,
    bottomY: number,
  ) => {
    const col = toneColor(pair.tone);
    const outerR = pair.outerSize / 2;
    const innerR = pair.innerSize / 2;
    return (
      <div
        style={{
          position: "absolute",
          left: cx - outerR,
          top: bottomY - pair.outerSize,
          width: pair.outerSize,
          height: pair.outerSize + 88,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: outerR * 0.14,
            top: pair.outerSize - 10,
            width: pair.outerSize * 0.72,
            height: 44,
            borderRadius: "50%",
            background: "radial-gradient(ellipse, rgba(0,0,0,0.48) 0%, transparent 72%)",
            transform: `translateZ(-40px) scale(${mix(0.3, 1, outerP)})`,
            opacity: clamp01(outerP),
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: pair.outerSize,
            height: pair.outerSize,
            borderRadius: "50%",
            background: `radial-gradient(circle at 38% 22%, ${col} 0%, ${t.surfaceDark} 90%)`,
            border: `2.5px solid ${t.borderStrong}`,
            boxShadow: `0 28px 64px rgba(0,0,0,0.46), inset 0 4px 18px rgba(255,255,255,0.22)`,
            transform: `translateZ(0px) scale(${mix(0.4, 1, outerP)})`,
            opacity: clamp01(outerP * 1.4),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: Math.max(28, outerR * 0.22),
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 18, letterSpacing: 3, opacity: 0.72, color: t.onAccent, fontFamily: FONT_MONO }}>
            {pair.buyerSub}
          </div>
          <div
            style={{
              marginTop: 6,
              fontSize: Math.round(pair.outerSize * 0.095),
              fontWeight: 900,
              color: t.onAccent,
              letterSpacing: 1,
            }}
          >
            {pair.buyer}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: outerR - innerR,
            top: pair.outerSize - pair.innerSize - 18,
            width: pair.innerSize,
            height: pair.innerSize,
            borderRadius: "50%",
            background: `radial-gradient(circle at 36% 18%, ${t.highlight} 0%, ${col} 50%, ${t.surfaceDark} 100%)`,
            border: `2.5px solid rgba(255,255,255,0.6)`,
            boxShadow: `0 24px 48px rgba(0,0,0,0.58), inset 0 3px 10px rgba(255,255,255,0.45)`,
            transform: `translateZ(${mix(0, 74, innerP)}px) translateY(${mix(44, 0, innerP)}px) scale(${mix(0.35, 1, innerP)})`,
            opacity: clamp01(innerP * 1.4),
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            padding: 16,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: Math.round(pair.innerSize * 0.145), fontWeight: 900, color: t.onAccent }}>
            {pair.target}
          </div>
          {pair.targetSub && (
            <div style={{ marginTop: 6, fontSize: 16, color: t.onAccent, opacity: 0.82, fontFamily: FONT_MONO }}>
              {pair.targetSub}
            </div>
          )}
        </div>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: pair.outerSize - 32,
            transform: `translateX(-50%) translateZ(${mix(20, 128, badgeP)}px) translateY(${mix(24, 0, badgeP)}px) scale(${mix(0.78, 1, badgeP)})`,
            opacity: clamp01(badgeP * 1.5),
            padding: "12px 26px",
            borderRadius: t.radiusTag,
            backgroundColor: t.surfaceDark,
            border: `2px solid ${t.highlight}`,
            boxShadow: `0 20px 44px rgba(0,0,0,0.62)`,
            display: "inline-flex",
            alignItems: "baseline",
            gap: 4,
            whiteSpace: "nowrap",
          }}
        >
          <span style={{ fontSize: 28, fontWeight: 800, color: t.highlight, fontFamily: FONT_MONO }}>$</span>
          <span style={{ fontSize: 58, fontWeight: 900, color: t.highlight, fontFamily: FONT_MONO, lineHeight: 1 }}>
            {pair.amount}
          </span>
          <span style={{ fontSize: 28, fontWeight: 800, color: t.onAccent }}>{pair.unit}</span>
        </div>
      </div>
    );
  };

  return (
    <WDStage t={t} transparentBg={transparentBg}>
      <div style={{ opacity: tagIn, transform: `translateY(${mix(-18, 0, tagIn)}px)` }}>
        <WDEditorialTag t={t} eyebrow={eyebrow} title={title} top={412} left={48} />
      </div>
      <WD3DWorld rotateX={rx} rotateY={ry} perspective={1350} origin="50% 50%">
        {renderPair(left, leftOuter, leftInner, leftBadge, 330, 1080)}
        {renderPair(right, rightOuter, rightInner, rightBadge, 790, 1080)}
      </WD3DWorld>
      <div
        style={{
          position: "absolute",
          left: 48,
          right: 48,
          top: 1236,
          textAlign: "center",
          fontSize: 24,
          color: t.inkMuted,
          opacity: clamp01(rightBadge),
        }}
      >
        {caption}
      </div>
    </WDStage>
  );
};

/* ============================================================================
 * A156 · WDDualClassEquityPie（AB股投票权拆分饼图 · 3D 挤压圆盘）
 * ========================================================================== */
export const WDDualClassEquityPieSchema = z.object({
  ...WDBaseSchema,
  eyebrow: z.string().default("EQUITY STRUCTURE · 3D"),
  title: z.string().default("同股不同权 · 控制权拆解"),
  watermark: z.string().default("EQUITY"),
  aLabel: z.string().default("A 类股"),
  aBadge: z.string().default("有投票权"),
  aStartPct: z.number().default(6),
  aEndPct: z.number().default(3),
  bLabel: z.string().default("B 类股"),
  bBadge: z.string().default("无投票权"),
  conclusion: z.string().default("仅用极少股份，撬动全盘话语权"),
});

export const WDDualClassEquityPie: React.FC<
  z.infer<typeof WDDualClassEquityPieSchema>
> = ({
  theme,
  transparentBg,
  cueFrames,
  eyebrow,
  title,
  watermark,
  aLabel,
  aBadge,
  aStartPct,
  aEndPct,
  bLabel,
  bBadge,
  conclusion,
}) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const pieIn = useWDCueSpring(cueFrames, 0, 2, { damping: 15, stiffness: 110 });
  const aReveal = useWDCueProgress(cueFrames, 1, 18, 20);
  const shiftP = useWDCueProgress(cueFrames, 2, 54, 18);
  const conclIn = useWDCueProgress(cueFrames, 2, 68, 14);

  const aPct = mix(aStartPct, aEndPct, shiftP);
  const bPct = 100 - aPct;

  const cx = 540;
  const cy = 840;
  const r = 248;
  const aAngleDeg = (aPct / 100) * 360;
  const aRad = (aAngleDeg - 90) * (Math.PI / 180);
  const xEnd = cx + r * Math.cos(aRad);
  const yEnd = cy + r * Math.sin(aRad);
  const largeArc = aAngleDeg > 180 ? 1 : 0;
  const slicePath = `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${xEnd} ${yEnd} Z`;

  const tiltX = mix(54, 34, clamp01(pieIn)) + Math.sin(frame / 28) * 1.6;
  const tiltZ = mix(-14, -4, aReveal) + Math.cos(frame / 36) * 1.2;

  const extrudeLayers = Array.from({ length: 10 }, (_, i) => -(i + 1) * 4);
  const aElevateZ = mix(8, 52, aReveal) + Math.sin(frame / 12) * 3 * shiftP;

  return (
    <WDStage t={t} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          top: 560,
          left: -20,
          right: -20,
          textAlign: "center",
          fontSize: 210,
          fontWeight: 900,
          letterSpacing: 16,
          fontFamily: FONT_MONO,
          color: t.isDark ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.04)",
          userSelect: "none",
          pointerEvents: "none",
        }}
      >
        {watermark}
      </div>

      <WDEditorialTag t={t} eyebrow={eyebrow} title={title} top={412} left={48} />

      <WD3DWorld rotateX={tiltX} rotateZ={tiltZ} perspective={1250} origin="50% 44%">
        <div
          style={{
            position: "absolute",
            left: cx - r - 12,
            top: cy - r - 12,
            width: (r + 12) * 2,
            height: (r + 12) * 2,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(0,0,0,0.52) 0%, transparent 72%)",
            transform: `translateZ(-58px) scale(${mix(0.6, 1.04, pieIn)})`,
            opacity: clamp01(pieIn),
          }}
        />
        {extrudeLayers.map((zVal, idx) => (
          <svg
            key={zVal}
            width={1080}
            height={1920}
            style={{
              position: "absolute",
              inset: 0,
              overflow: "visible",
              transform: `translateZ(${zVal}px)`,
              opacity: clamp01(pieIn * 1.3),
            }}
          >
            <circle
              cx={cx}
              cy={cy}
              r={r * mix(0.65, 1, pieIn)}
              fill={idx % 2 === 0 ? t.surfaceDark : t.deviceBezel}
            />
          </svg>
        ))}
        <svg
          width={1080}
          height={1920}
          style={{
            position: "absolute",
            inset: 0,
            overflow: "visible",
            transform: "translateZ(0px)",
            opacity: clamp01(pieIn * 1.4),
          }}
        >
          <defs>
            <radialGradient id="wdPieDarkApproved" cx="35%" cy="28%" r="82%">
              <stop offset="0%" stopColor={t.surfaceSub} />
              <stop offset="100%" stopColor={t.surfaceDark} />
            </radialGradient>
          </defs>
          <circle
            cx={cx}
            cy={cy}
            r={r * mix(0.65, 1, pieIn)}
            fill="url(#wdPieDarkApproved)"
            stroke={t.borderStrong}
            strokeWidth={2.5}
          />
        </svg>
        {[0, 1, 2, 3, 4, 5].map((layer) => (
          <svg
            key={`a-${layer}`}
            width={1080}
            height={1920}
            style={{
              position: "absolute",
              inset: 0,
              overflow: "visible",
              transform: `translateZ(${Math.round((layer / 5) * aElevateZ)}px)`,
              opacity: mix(0.35, 1, aReveal),
            }}
          >
            <path
              d={slicePath}
              fill={layer === 5 ? t.highlight : t.accent}
              stroke={layer === 5 ? t.onAccent : "none"}
              strokeWidth={layer === 5 ? 2.5 : 0}
            />
          </svg>
        ))}
      </WD3DWorld>

      <div
        style={{
          position: "absolute",
          left: 730,
          top: 560,
          opacity: aReveal,
          transform: `translateY(${mix(16, 0, aReveal)}px)`,
          textAlign: "right",
          width: 290,
        }}
      >
        <div style={{ fontSize: 48, fontWeight: 900, color: t.highlight, lineHeight: 1.05 }}>{aLabel}</div>
        <div
          style={{
            marginTop: 8,
            display: "inline-block",
            padding: "6px 14px",
            borderRadius: t.radiusTag,
            backgroundColor: t.highlight,
            color: t.onHighlight,
            fontSize: 24,
            fontWeight: 900,
          }}
        >
          {aBadge}
        </div>
        <div
          style={{
            marginTop: 14,
            fontSize: 82,
            fontWeight: 900,
            color: t.highlight,
            fontFamily: FONT_MONO,
            lineHeight: 1,
          }}
        >
          {Math.round(aPct)}%
        </div>
      </div>

      <div style={{ position: "absolute", left: 60, top: 900, opacity: clamp01(pieIn), width: 280 }}>
        <div style={{ fontSize: 42, fontWeight: 800, color: t.inkMuted }}>{bLabel}</div>
        <div style={{ marginTop: 10, fontSize: 74, fontWeight: 900, color: t.inkSecondary, fontFamily: FONT_MONO, lineHeight: 1 }}>
          {Math.round(bPct)}%
        </div>
        <div
          style={{
            marginTop: 10,
            display: "inline-block",
            padding: "5px 12px",
            borderRadius: t.radiusTag,
            backgroundColor: t.surfaceSub,
            border: `1px solid ${t.border}`,
            color: t.inkMuted,
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          {bBadge}
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          top: 1170,
          opacity: conclIn,
          transform: `translateY(${mix(18, 0, conclIn)}px)`,
          padding: "20px 30px",
          borderRadius: t.radiusInner,
          backgroundColor: t.surfaceDark,
          borderLeft: `6px solid ${t.highlight}`,
          boxShadow: t.cardShadow,
          fontSize: 32,
          fontWeight: 800,
          color: t.onAccent,
          textAlign: "center",
        }}
      >
        {conclusion}
      </div>
    </WDStage>
  );
};

/* ============================================================================
 * A157 · WDCapitalHubNetwork（资本杠杆星图 / 蛇吞象融资网 · 2.5D 倾斜沙盘）
 * ========================================================================== */
export const WDCapitalHubNetworkSchema = z.object({
  ...WDBaseSchema,
  eyebrow: z.string().default("CAPITAL FLOW · 2.5D"),
  title: z.string().default("杠杆融资星图 · 蛇吞象"),
  controller: z.string().default("实控人"),
  hubName: z.string().default("收购平台"),
  hubBadge: z.string().default("壳公司"),
  targetName: z.string().default("标的巨头"),
  debtNodes: z.array(z.string()).default(["商业银行 A", "银团授信 B", "私人信贷 C"]),
  equityNodes: z.array(z.string()).default(["主权基金 A", "产业资本 B", "PE 财团 C"]),
});

export const WDCapitalHubNetwork: React.FC<
  z.infer<typeof WDCapitalHubNetworkSchema>
> = ({
  theme,
  transparentBg,
  cueFrames,
  eyebrow,
  title,
  controller,
  hubName,
  hubBadge,
  targetName,
  debtNodes,
  equityNodes,
}) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const hubIn = useWDCueSpring(cueFrames, 0, 0, { damping: 14, stiffness: 120 });
  const debtIn = useWDCueProgress(cueFrames, 1, 18, 20);
  const equityIn = useWDCueProgress(cueFrames, 2, 42, 20);
  const arrowIn = useWDCueProgress(cueFrames, 2, 60, 18);

  const settle = interpolate(frame, [0, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const worldRX = mix(30, 16, settle) + Math.sin(frame / 28) * 1.4;
  const worldRY = mix(-8, 4, settle) + Math.cos(frame / 34) * 1.6;

  const cx = 540;
  const cy = 890;
  const dashOffset = -(frame * 2.4) % 36;
  const leftYs = [700, 890, 1080];
  const rightYs = [700, 890, 1080];
  const leftX = 162;
  const rightX = 918;

  return (
    <WDStage t={t} transparentBg={transparentBg}>
      <WDEditorialTag t={t} eyebrow={eyebrow} title={title} top={404} left={48} />

      <WD3DWorld rotateX={worldRX} rotateY={worldRY} perspective={1280} origin="50% 50%">
        <div
          style={{
            position: "absolute",
            left: cx - 340,
            top: cy - 300,
            width: 680,
            height: 600,
            borderRadius: "50%",
            border: `2px dashed ${t.borderStrong}`,
            background: `radial-gradient(circle, ${t.accentGlow} 0%, transparent 68%)`,
            opacity: 0.35 * clamp01(hubIn),
            transform: "translateZ(-30px)",
          }}
        />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", transform: "translateZ(0px)" }}>
          <defs>
            <marker id="wdArrowApproved" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill={t.highlight} />
            </marker>
          </defs>
          {debtNodes.slice(0, 3).map((_, i) => (
            <g key={`d-${i}`} opacity={debtIn}>
              <line x1={leftX + 86} y1={leftYs[i]} x2={cx - 122} y2={cy} stroke={t.accentSecondary} strokeWidth={18} strokeOpacity={0.14} strokeLinecap="round" />
              <line x1={leftX + 86} y1={leftYs[i]} x2={cx - 122} y2={cy} stroke={t.accentSecondary} strokeWidth={5} strokeDasharray="16 14" strokeDashoffset={dashOffset} strokeLinecap="round" />
            </g>
          ))}
          {equityNodes.slice(0, 3).map((_, i) => (
            <g key={`e-${i}`} opacity={equityIn}>
              <line x1={rightX - 86} y1={rightYs[i]} x2={cx + 122} y2={cy} stroke={t.highlight} strokeWidth={18} strokeOpacity={0.14} strokeLinecap="round" />
              <line x1={rightX - 86} y1={rightYs[i]} x2={cx + 122} y2={cy} stroke={t.highlight} strokeWidth={5} strokeDasharray="16 14" strokeDashoffset={-dashOffset} strokeLinecap="round" />
            </g>
          ))}
          <line x1={cx} y1={630} x2={cx} y2={746} stroke={t.highlight} strokeWidth={14} markerEnd="url(#wdArrowApproved)" opacity={clamp01(hubIn)} />
          <line x1={cx} y1={1026} x2={cx} y2={1138} stroke={t.highlight} strokeWidth={16} markerEnd="url(#wdArrowApproved)" opacity={arrowIn} />
        </svg>

        <div
          style={{
            position: "absolute",
            left: cx - 82,
            top: 520,
            width: 164,
            height: 112,
            borderRadius: t.radiusCard,
            backgroundColor: t.surfaceDark,
            border: `3px solid ${t.highlight}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 34,
            fontWeight: 900,
            color: t.onAccent,
            boxShadow: `0 20px 44px rgba(0,0,0,0.52)`,
            transform: `translateZ(68px) scale(${mix(0.7, 1, hubIn)})`,
            opacity: clamp01(hubIn * 1.4),
          }}
        >
          {controller}
        </div>
        <div
          style={{
            position: "absolute",
            left: cx - 128,
            top: cy - 128,
            width: 256,
            height: 256,
            borderRadius: "50%",
            background: `radial-gradient(circle at 38% 30%, ${t.highlight} 0%, ${t.accent} 70%, ${t.surfaceDark} 100%)`,
            border: `5px solid ${t.onAccent}`,
            boxShadow: `0 0 68px ${t.accentGlow}, 0 28px 60px rgba(0,0,0,0.56)`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `translateZ(60px) scale(${mix(0.5, 1, hubIn)})`,
            opacity: clamp01(hubIn * 1.5),
          }}
        >
          <div style={{ fontSize: 44, fontWeight: 900, color: t.onAccent, textShadow: "0 2px 10px rgba(0,0,0,0.35)" }}>
            {hubName}
          </div>
          <div
            style={{
              marginTop: 8,
              padding: "4px 14px",
              borderRadius: t.radiusTag,
              backgroundColor: t.surfaceDark,
              color: t.highlight,
              fontSize: 20,
              fontWeight: 900,
            }}
          >
            {hubBadge}
          </div>
        </div>
        {debtNodes.slice(0, 3).map((label, i) => (
          <div
            key={`dn-${i}`}
            style={{
              position: "absolute",
              left: leftX - 88,
              top: leftYs[i] - 80,
              width: 176,
              height: 160,
              borderRadius: "50%",
              background: `radial-gradient(circle at 35% 30%, ${t.accentSecondary} 0%, ${t.surfaceDark} 96%)`,
              border: `2.5px solid ${t.accentSecondary}`,
              boxShadow: `0 18px 36px rgba(0,0,0,0.48)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: 12,
              boxSizing: "border-box",
              opacity: clamp01(debtIn * 1.2),
              transform: `translateZ(36px) translateX(${mix(-30, 0, debtIn)}px)`,
            }}
          >
            <div style={{ fontSize: 16, color: t.onAccent, opacity: 0.72, fontFamily: FONT_MONO }}>DEBT</div>
            <div style={{ marginTop: 4, fontSize: 26, fontWeight: 900, color: t.onAccent, lineHeight: 1.15 }}>{label}</div>
          </div>
        ))}
        {equityNodes.slice(0, 3).map((label, i) => (
          <div
            key={`en-${i}`}
            style={{
              position: "absolute",
              left: rightX - 88,
              top: rightYs[i] - 80,
              width: 176,
              height: 160,
              borderRadius: "50%",
              background: `radial-gradient(circle at 35% 30%, ${t.accent} 0%, ${t.surfaceDark} 96%)`,
              border: `2.5px solid ${t.highlight}`,
              boxShadow: `0 18px 36px rgba(0,0,0,0.48)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              padding: 12,
              boxSizing: "border-box",
              opacity: clamp01(equityIn * 1.2),
              transform: `translateZ(36px) translateX(${mix(30, 0, equityIn)}px)`,
            }}
          >
            <div style={{ fontSize: 16, color: t.highlight, opacity: 0.9, fontFamily: FONT_MONO }}>EQUITY</div>
            <div style={{ marginTop: 4, fontSize: 26, fontWeight: 900, color: t.onAccent, lineHeight: 1.15 }}>{label}</div>
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            left: cx - 180,
            top: 1146,
            width: 360,
            height: 116,
            borderRadius: t.radiusPill,
            background: `linear-gradient(135deg, ${t.surfaceSub} 0%, ${t.surfaceDark} 100%)`,
            border: `3px solid ${t.accentSecondary}`,
            boxShadow: `0 22px 48px rgba(0,0,0,0.52)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 40,
            fontWeight: 900,
            color: t.onAccent,
            opacity: arrowIn,
            transform: `translateZ(74px) translateY(${mix(24, 0, arrowIn)}px)`,
          }}
        >
          {targetName}
        </div>
      </WD3DWorld>
    </WDStage>
  );
};

/* ============================================================================
 * A158 · WDDebtEquitySplitMatrix（债股融资拆解双栏矩阵 · 2.5D）
 * ========================================================================== */
export const WDDebtEquitySplitMatrixSchema = z.object({
  ...WDBaseSchema,
  eyebrow: z.string().default("CAPITAL SPLIT · 2.5D"),
  title: z.string().default("收购资金从哪来？"),
  debtTitle: z.string().default("债权融资 · 债"),
  debtAmount: z.string().default("$540亿"),
  debtSources: z.array(z.string()).default(["银行 A", "银团 B", "私募债 C"]),
  equityTitle: z.string().default("股权融资 · 股"),
  equityAmount: z.string().default("$400亿"),
  equitySources: z.array(z.string()).default(["家族基金", "主权资本", "财团跟投"]),
  stampText: z.string().default("强力兜底担保"),
});

export const WDDebtEquitySplitMatrix: React.FC<
  z.infer<typeof WDDebtEquitySplitMatrixSchema>
> = ({
  theme,
  transparentBg,
  cueFrames,
  eyebrow,
  title,
  debtTitle,
  debtAmount,
  debtSources,
  equityTitle,
  equityAmount,
  equitySources,
  stampText,
}) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const leftIn = useWDCueSpring(cueFrames, 0, 8, { damping: 14, stiffness: 110 });
  const rightIn = useWDCueSpring(cueFrames, 1, 28, { damping: 14, stiffness: 110 });
  const stampIn = useWDCueSpring(cueFrames, 2, 58, { damping: 11, stiffness: 180 });
  const worldRX = 10 + Math.sin(frame / 30) * 1.1;
  const worldRY = Math.cos(frame / 36) * 2.0;

  return (
    <WDStage t={t} transparentBg={transparentBg}>
      <WDEditorialTag t={t} eyebrow={eyebrow} title={title} top={412} left={48} />

      <WD3DWorld rotateX={worldRX} rotateY={worldRY} perspective={1300} origin="50% 50%">
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            top: 575,
            display: "flex",
            gap: 28,
            transformStyle: "preserve-3d",
          }}
        >
          <div
            style={{
              flex: 1,
              height: 520,
              borderRadius: t.radiusCard + 4,
              backgroundColor: t.surface,
              border: `2px solid ${t.accentSecondary}`,
              boxShadow: t.isDark ? "0 24px 56px rgba(0,0,0,0.48)" : "0 18px 40px rgba(0,0,0,0.1)",
              padding: 32,
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transform: `translateZ(${mix(0, 28, leftIn)}px) rotateY(8deg)`,
              opacity: clamp01(leftIn * 1.3),
            }}
          >
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color: t.inkMuted }}>{debtTitle}</div>
              <div style={{ marginTop: 12, fontSize: 72, fontWeight: 900, color: t.accentSecondary, fontFamily: FONT_MONO, lineHeight: 1 }}>
                {debtAmount}
              </div>
              <div style={{ marginTop: 18, height: 14, borderRadius: 99, backgroundColor: t.surfaceSub, overflow: "hidden" }}>
                <div style={{ width: `${Math.round(57 * clamp01(leftIn))}%`, height: "100%", backgroundColor: t.accentSecondary }} />
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {debtSources.slice(0, 3).map((s, i) => (
                <div
                  key={i}
                  style={{
                    padding: "12px 20px",
                    borderRadius: t.radiusPill,
                    backgroundColor: t.accentSoft,
                    border: `1.5px solid ${t.accentSecondary}`,
                    color: t.isDark ? t.onAccent : t.ink,
                    fontSize: 24,
                    fontWeight: 800,
                  }}
                >
                  {s}
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              flex: 1,
              height: 520,
              borderRadius: t.radiusCard + 4,
              backgroundColor: t.surface,
              border: `2.5px solid ${t.isDark ? t.highlight : t.accent}`,
              boxShadow: `0 28px 60px ${t.accentGlow}`,
              padding: 32,
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              transform: `translateZ(${mix(0, 56, rightIn)}px) rotateY(-8deg)`,
              opacity: clamp01(rightIn * 1.3),
            }}
          >
            <div>
              <div style={{ fontSize: 26, fontWeight: 800, color: t.accent }}>{equityTitle}</div>
              <div
                style={{
                  marginTop: 12,
                  fontSize: 72,
                  fontWeight: 900,
                  color: t.isDark ? t.highlight : t.accent,
                  fontFamily: FONT_MONO,
                  lineHeight: 1,
                }}
              >
                {equityAmount}
              </div>
              <div style={{ marginTop: 18, height: 14, borderRadius: 99, backgroundColor: t.surfaceSub, overflow: "hidden" }}>
                <div style={{ width: `${Math.round(43 * clamp01(rightIn))}%`, height: "100%", backgroundColor: t.isDark ? t.highlight : t.accent }} />
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {equitySources.slice(0, 3).map((s, i) => (
                <div
                  key={i}
                  style={{
                    padding: "12px 20px",
                    borderRadius: t.radiusPill,
                    backgroundColor: t.isDark ? t.surfaceDark : t.accentSoft,
                    border: `1.5px solid ${t.isDark ? t.highlight : t.accent}`,
                    color: t.isDark ? t.highlight : t.accent,
                    fontSize: 24,
                    fontWeight: 800,
                  }}
                >
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 160,
            right: 160,
            top: 1126,
            padding: "20px 36px",
            borderRadius: t.radiusTag,
            backgroundColor: t.danger,
            color: "#FFFFFF",
            fontSize: 42,
            fontWeight: 900,
            letterSpacing: 6,
            textAlign: "center",
            boxShadow: "0 22px 48px rgba(0,0,0,0.34)",
            transform: `translateZ(96px) rotateZ(-2deg) scale(${mix(1.7, 1, stampIn)})`,
            opacity: clamp01(stampIn * 1.6),
          }}
        >
          {stampText}
        </div>
      </WD3DWorld>
    </WDStage>
  );
};
