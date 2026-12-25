import React from "react";
import { Easing, Img, interpolate, OffthreadVideo, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import {
  CheckLegendBar,
  CropMarks,
  cueAt,
  Editorial3DCanvas,
  EditorialTitle,
  NV3DBaseSchema,
  ZFloat,
} from "./NV3D_Primitives";

/* ============================================================================
 * NV17 · 3D 双实体交易关系微卡
 * ========================================================================== */
export const NV17_DealPairEdgeCardSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("一笔交易的明面与暗线"),
  subtitle: z.string().default("DEAL STRUCTURE · TWO-WAY FLOW"),
  leftEntity: z.string().default("英伟达"),
  rightEntity: z.string().default("新云厂商"),
  topFlow: z.string().default("出钱投资 / 芯片供货"),
  bottomFlow: z.string().default("承诺采购 / 回流营收"),
  footnote: z.string().default("表面是独立大客户，底层存在高度资金耦合"),
});

export const NV17_DealPairEdgeCard: React.FC<z.infer<typeof NV17_DealPairEdgeCardSchema>> = ({
  theme, transparentBg, sourceText, cueFrames, title, subtitle, leftEntity, rightEntity, topFlow, bottomFlow, footnote,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p1 = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 135 } });
  const p2 = spring({ frame: Math.max(0, frame - cueAt(cueFrames, 0, 26)), fps, config: { damping: 14, stiffness: 135 } });
  const dash = -(frame * 2.4);

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="swing_rl" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} mb={52} />
      <div style={{ position: "relative", width: 920, height: 340, display: "flex", alignItems: "center", justifyContent: "space-between", transformStyle: "preserve-3d" }}>
        <ZFloat z={48} style={{ width: 256, height: 184, borderRadius: 16, backgroundColor: t.accent, border: `2px solid ${t.highlight}`, color: t.onAccent, boxShadow: `0 26px 56px rgba(0,0,0,0.28)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, opacity: p1 }}>
          <div style={{ fontSize: 42, fontWeight: 900 }}>{leftEntity}</div>
          <div style={{ fontSize: 16, fontWeight: 700, fontFamily: FONT_MONO, color: t.highlight }}>PARTY A</div>
        </ZFloat>

        <svg width={380} height={220} viewBox="0 0 380 220" style={{ overflow: "visible" }}>
          <path d="M 10 66 Q 190 4 370 66" fill="none" stroke={t.accent} strokeWidth={4.5} strokeDasharray="11 8" strokeDashoffset={dash} />
          <path d="M 370 154 Q 190 216 10 154" fill="none" stroke={t.danger} strokeWidth={4.5} strokeDasharray="11 8" strokeDashoffset={dash} opacity={p2} />
          <circle cx={10 + ((frame * 5) % 360)} cy={66 - Math.sin((((frame * 5) % 360) / 360) * Math.PI) * 32} r={7} fill={t.highlight} />
        </svg>

        <ZFloat z={66} style={{ position: "absolute", left: 320, top: 28, width: 280, padding: "10px 14px", borderRadius: 8, backgroundColor: t.surface, border: `2px solid ${t.accent}`, textAlign: "center", fontSize: 21, fontWeight: 900, color: t.accent, boxShadow: `0 14px 32px rgba(0,0,0,0.18)` }}>
          {topFlow}
        </ZFloat>
        <ZFloat z={66} style={{ position: "absolute", left: 320, bottom: 28, width: 280, padding: "10px 14px", borderRadius: 8, backgroundColor: t.danger, textAlign: "center", fontSize: 21, fontWeight: 900, color: t.onAccent, boxShadow: `0 14px 32px rgba(0,0,0,0.22)`, opacity: p2 }}>
          {bottomFlow}
        </ZFloat>

        <ZFloat z={48} style={{ width: 256, height: 184, borderRadius: 16, backgroundColor: t.surface, border: `2.5px solid ${t.borderStrong}`, color: t.ink, boxShadow: `0 26px 56px rgba(0,0,0,0.18)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, opacity: p1 }}>
          <div style={{ fontSize: 42, fontWeight: 900 }}>{rightEntity}</div>
          <div style={{ fontSize: 16, fontWeight: 700, fontFamily: FONT_MONO, color: t.inkMuted }}>PARTY B</div>
        </ZFloat>
      </div>

      <ZFloat z={30} style={{ marginTop: 48, padding: "16px 32px", borderRadius: 10, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, fontSize: 25, fontWeight: 800, color: t.inkSecondary, opacity: p2 }}>
        {footnote}
      </ZFloat>
      <CheckLegendBar t={t} items={[{ label: "显性股权/供货", color: t.accent, checked: true }, { label: "隐性采购回流", color: t.danger, checked: true }]} />
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV18 · 3D 表外担保风险桥梁图
 * ========================================================================== */
export const NV18_GuaranteeRiskBridgeSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("表外隐性担保 · 风险谁兜底"),
  subtitle: z.string().default("OFF-BALANCE-SHEET GUARANTEE"),
  topNode: z.string().default("银行 / 银团贷款方"),
  bridgeLabel: z.string().default("租金担保协议（表外或有负债）"),
  bottomNode: z.string().default("算力园区 / 承租方"),
  warning: z.string().default("⚠ 若租金断供，担保方须直接补差"),
});

export const NV18_GuaranteeRiskBridge: React.FC<z.infer<typeof NV18_GuaranteeRiskBridgeSchema>> = ({
  theme, transparentBg, sourceText, cueFrames, title, subtitle, topNode, bridgeLabel, bottomNode, warning,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - cueAt(cueFrames, 0, 14)), fps, config: { damping: 14, stiffness: 135 } });
  const wPop = spring({ frame: Math.max(0, frame - cueAt(cueFrames, 1, 44)), fps, config: { damping: 12, stiffness: 160 } });
  const pulse = 1 + Math.sin(frame * 0.2) * 0.03;

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="low_rise" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} mb={44} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, transformStyle: "preserve-3d" }}>
        <ZFloat z={30} style={{ width: 720, padding: "28px 36px", borderRadius: 14, backgroundColor: t.surface, border: `2px solid ${t.borderStrong}`, boxShadow: `0 20px 44px rgba(0,0,0,0.16)`, textAlign: "center", fontSize: 38, fontWeight: 900, color: t.ink }}>
          {topNode}
        </ZFloat>
        <div style={{ width: 4, height: 48, borderLeft: `4px dashed ${t.danger}`, opacity: p }} />
        <ZFloat z={68} style={{ padding: "20px 38px", borderRadius: 12, backgroundColor: t.danger, color: t.onAccent, boxShadow: `0 24px 56px rgba(0,0,0,0.3)`, fontSize: 28, fontWeight: 900, opacity: p, transform: `translateZ(68px) scale(${(interpolate(p, [0, 1], [0.84, 1]) * pulse).toFixed(3)})` }}>
          {bridgeLabel}
        </ZFloat>
        <div style={{ width: 4, height: 48, borderLeft: `4px dashed ${t.danger}`, opacity: p }} />
        <ZFloat z={36} style={{ width: 720, padding: "28px 36px", borderRadius: 14, backgroundColor: t.accent, border: `2px solid ${t.highlight}`, boxShadow: `0 22px 48px rgba(0,0,0,0.24)`, textAlign: "center", fontSize: 38, fontWeight: 900, color: t.onAccent }}>
          {bottomNode}
        </ZFloat>
        <ZFloat z={52} style={{ marginTop: 22, padding: "12px 26px", borderRadius: 8, backgroundColor: t.surfaceDark, border: `1.5px solid ${t.danger}`, color: t.highlight, fontSize: 22, fontWeight: 800, opacity: wPop }}>
          {warning}
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV19 · 3D 财经新闻头版滚动阅读卡（03:00 精工 3D 版）
 * ========================================================================== */
export const NV19_PressHeroScrollSchema = z.object({
  ...NV3DBaseSchema,
  nav: z.string().default("Business   ·   Technology   ·   Markets"),
  headline: z.string().default("AI chip giant faces fresh scrutiny over circular deals"),
  byline: z.string().default("By Markets Desk  ·  Updated Nov 25, 2026"),
  pullQuote: z.string().default("关联交易披露粒度正成为机构定价的核心分歧。"),
  bodySummary: z.string().default("监管问询聚焦三大核心：关联客户营收确认时点、算力园区租金担保披露，以及大额预付款对自由现金流的真实影响。"),
  imageUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  hollowMode: z.boolean().default(false),
});

export const NV19_PressHeroScroll: React.FC<z.infer<typeof NV19_PressHeroScrollSchema>> = ({
  theme, transparentBg, sourceText, nav, headline, byline, pullQuote, bodySummary, imageUrl, videoUrl, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const scrollY = interpolate(frame, [0, 110], [16, -34], { extrapolateRight: "clamp" });
  const qIn = spring({ frame: Math.max(0, frame - 34), fps, config: { damping: 14, stiffness: 140 } });

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="diag_tl" sourceText={sourceText}>
      <div style={{ position: "relative", width: 900, transformStyle: "preserve-3d", transform: `translateY(${scrollY.toFixed(1)}px)` }}>
        <div style={{ borderRadius: 14, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, boxShadow: `0 28px 68px rgba(0,0,0,0.2)`, overflow: "hidden" }}>
          <div style={{ padding: "18px 38px", borderBottom: `1.5px solid ${t.border}`, display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700, fontFamily: FONT_MONO, color: t.inkMuted }}>
            <span>{nav}</span>
            <span style={{ color: t.danger }}>BREAKING</span>
          </div>
          <div style={{ padding: "36px 40px 56px" }}>
            <div style={{ fontSize: 46, fontWeight: 900, color: t.ink, lineHeight: 1.2, marginBottom: 16 }}>{headline}</div>
            <div style={{ fontSize: 19, fontWeight: 600, fontFamily: FONT_MONO, color: t.inkMuted, marginBottom: 26 }}>{byline}</div>
            {videoUrl ? (
              <div style={{ position: "relative", width: "100%", height: 340, borderRadius: 10, overflow: "hidden", border: `1.5px solid ${t.border}` }}>
                <OffthreadVideo src={videoUrl} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            ) : imageUrl ? (
              <div style={{ position: "relative", width: "100%", height: 340, borderRadius: 10, overflow: "hidden", border: `1.5px solid ${t.border}` }}>
                <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            ) : hollowMode ? (
              <div style={{ position: "relative", width: "100%", height: 340, borderRadius: 10, backgroundColor: "transparent", border: `2px solid ${t.borderStrong}` }}>
                <CropMarks color={t.accent} size={16} />
              </div>
            ) : (
              <div style={{ width: "100%", padding: "28px 30px", borderRadius: 10, backgroundColor: t.surfaceSub, borderLeft: `6px solid ${t.accent}`, boxSizing: "border-box" }}>
                <div style={{ fontSize: 17, fontWeight: 800, fontFamily: FONT_MONO, color: t.accent, letterSpacing: 1.8, marginBottom: 14 }}>ARTICLE BRIEF</div>
                <div style={{ fontSize: 28, fontWeight: 700, color: t.inkSecondary, lineHeight: 1.62 }}>{bodySummary}</div>
              </div>
            )}
          </div>
        </div>
        <ZFloat z={64} style={{ position: "absolute", right: -18, bottom: -34, width: 580, borderRadius: 12, backgroundColor: t.surfaceDark, border: `2px solid ${t.highlight}`, boxShadow: `0 26px 60px rgba(0,0,0,0.34)`, padding: "22px 28px", opacity: qIn, transform: `translateZ(64px) translateY(${interpolate(qIn, [0, 1], [30, 0])}px)` }}>
          <div style={{ fontSize: 16, fontWeight: 800, fontFamily: FONT_MONO, color: t.highlight, marginBottom: 8 }}>● KEY LINE</div>
          <div style={{ fontSize: 27, fontWeight: 900, color: t.onAccent, lineHeight: 1.4 }}>{pullQuote}</div>
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV20 · 3D 权威信源单句引号放大卡
 * ========================================================================== */
export const NV20_PressQuoteZoomSchema = z.object({
  ...NV3DBaseSchema,
  quote: z.string().default("问题从来不是需求是否存在，而是谁在为今天的繁荣买单。"),
  attr: z.string().default("— 华尔街投行研究报告 · 2026 Q4"),
});

export const NV20_PressQuoteZoom: React.FC<z.infer<typeof NV20_PressQuoteZoomSchema>> = ({
  theme, transparentBg, sourceText, quote, attr,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 115 } });
  const barW = interpolate(frame, [20, 62], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="close_pull" sourceText={sourceText}>
      <div style={{ width: 880, position: "relative", transformStyle: "preserve-3d", padding: "64px 58px", borderRadius: 16, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, boxShadow: `0 28px 66px rgba(0,0,0,0.18)` }}>
        <ZFloat z={52} style={{ position: "absolute", left: 32, top: -38, fontSize: 150, fontWeight: 900, color: t.danger, lineHeight: 0.9 }}>“</ZFloat>
        <ZFloat z={30} style={{ fontSize: 52, fontWeight: 900, color: t.ink, lineHeight: 1.48, opacity: p }}>
          {quote}
        </ZFloat>
        <div style={{ width: `${barW}%`, height: 5, backgroundColor: t.danger, marginTop: 40, marginBottom: 22 }} />
        <ZFloat z={24} style={{ fontSize: 25, fontWeight: 800, fontFamily: FONT_MONO, color: t.inkMuted, opacity: p }}>{attr}</ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV21 · 3D 监管问询公函 + 立体砸章（translateZ 68px）
 * ========================================================================== */
export const NV21_FilingNoticeStampSchema = z.object({
  ...NV3DBaseSchema,
  docNo: z.string().default("FORM 8-K · SEC INQUIRY"),
  title: z.string().default("监管重点核查事项"),
  items: z.array(z.string()).default(["关联方收入确认时点", "算力租金担保或有负债", "应收账款周转天数变化", "海外渠道合规说明"]),
  stampText: z.string().default("重点核查"),
});

export const NV21_FilingNoticeStamp: React.FC<z.infer<typeof NV21_FilingNoticeStampSchema>> = ({
  theme, transparentBg, sourceText, cueFrames, docNo, title, items, stampText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const stamp = spring({ frame: Math.max(0, frame - cueAt(cueFrames, 0, 52)), fps, config: { damping: 9, stiffness: 210 } });

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="pitch_drop" sourceText={sourceText}>
      <div style={{ position: "relative", width: 880, transformStyle: "preserve-3d", borderRadius: 12, backgroundColor: t.surface, border: `2px solid ${t.borderStrong}`, boxShadow: `0 28px 66px rgba(0,0,0,0.2)`, padding: "48px 50px", boxSizing: "border-box" }}>
        <div style={{ fontSize: 18, fontWeight: 800, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 2, marginBottom: 14 }}>{docNo}</div>
        <div style={{ fontSize: 48, fontWeight: 900, color: t.ink, paddingBottom: 22, borderBottom: `2.5px solid ${t.ink}`, marginBottom: 30 }}>{title}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {items.map((it, i) => {
            const ip = spring({ frame: Math.max(0, frame - (6 + i * 10)), fps, config: { damping: 14, stiffness: 140 } });
            return (
              <div key={i} style={{ display: "flex", gap: 18, padding: "12px 16px", borderRadius: 8, backgroundColor: i === 1 ? t.dangerSoft : "transparent", fontSize: 30, fontWeight: 800, color: t.ink, opacity: ip }}>
                <span style={{ fontFamily: FONT_MONO, color: i === 1 ? t.danger : t.accent }}>0{i + 1}.</span>
                <span>{it}</span>
              </div>
            );
          })}
        </div>

        <ZFloat
          z={72}
          style={{
            position: "absolute",
            right: 40,
            bottom: 36,
            padding: "14px 30px",
            border: `5px solid ${t.stamp}`,
            borderRadius: 10,
            color: t.stamp,
            backgroundColor: t.surface,
            boxShadow: `0 20px 44px rgba(0,0,0,0.22)`,
            fontSize: 44,
            fontWeight: 900,
            letterSpacing: 4,
            opacity: stamp,
            transform: `translateZ(72px) rotate(-14deg) scale(${interpolate(stamp, [0, 1], [1.9, 1])})`,
          }}
        >
          {stampText}
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};
