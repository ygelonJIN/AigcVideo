import React from "react";
import { Easing, Img, interpolate, OffthreadVideo, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import {
  CropMarks,
  cueAt,
  Editorial3DCanvas,
  EditorialTitle,
  NV3DBaseSchema,
  ZFloat,
} from "./NV3D_Primitives";

/* ============================================================================
 * NV22 · 3D 双媒/正反观点报道错位并列卡
 * ========================================================================== */
export const NV22_DualHeadlineCompareSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("同一件事，两派截然不同的声音"),
  subtitle: z.string().default("BULL VS BEAR · PRESS SPLIT"),
  leftSource: z.string().default("质疑方视角 · BEAR CASE"),
  leftHeadline: z.string().default("关联采购放大景气，一旦周期拐头将现连锁反应"),
  rightSource: z.string().default("力挺方视角 · BULL CASE"),
  rightHeadline: z.string().default("生态投资换算力落地，本质是抢占下一代入口"),
});

export const NV22_DualHeadlineCompare: React.FC<z.infer<typeof NV22_DualHeadlineCompareSchema>> = ({
  theme, transparentBg, sourceText, cueFrames, title, subtitle, leftSource, leftHeadline, rightSource, rightHeadline,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p1 = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 135 } });
  const p2 = spring({ frame: Math.max(0, frame - cueAt(cueFrames, 0, 22)), fps, config: { damping: 14, stiffness: 135 } });
  const vsScale = 1 + Math.sin(frame * 0.2) * 0.08;

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="diag_br" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} mb={40} />
      <div style={{ width: 900, display: "flex", flexDirection: "column", gap: 34, position: "relative", transformStyle: "preserve-3d" }}>
        <ZFloat z={36} style={{ borderRadius: 14, backgroundColor: t.surface, borderLeft: `8px solid ${t.danger}`, boxShadow: `0 22px 54px rgba(0,0,0,0.16)`, padding: "32px 38px", opacity: p1, transform: `translateZ(36px) translateX(${interpolate(p1, [0, 1], [-64, -12])}px)` }}>
          <div style={{ fontSize: 18, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, marginBottom: 12 }}>{leftSource}</div>
          <div style={{ fontSize: 34, fontWeight: 900, color: t.ink, lineHeight: 1.4 }}>{leftHeadline}</div>
        </ZFloat>

        <ZFloat z={76} style={{ alignSelf: "center", width: 82, height: 82, borderRadius: "50%", backgroundColor: t.highlight, color: t.onHighlight, fontSize: 30, fontWeight: 900, fontFamily: FONT_MONO, display: "flex", alignItems: "center", justifyContent: "center", margin: "-46px 0", boxShadow: `0 18px 40px rgba(0,0,0,0.28)`, transform: `translateZ(76px) scale(${vsScale.toFixed(3)})` }}>
          VS
        </ZFloat>

        <ZFloat z={52} style={{ borderRadius: 14, backgroundColor: t.surface, borderLeft: `8px solid ${t.accent}`, boxShadow: `0 24px 58px rgba(0,0,0,0.2)`, padding: "32px 38px", opacity: p2, transform: `translateZ(52px) translateX(${interpolate(p2, [0, 1], [64, 12])}px)` }}>
          <div style={{ fontSize: 18, fontWeight: 900, fontFamily: FONT_MONO, color: t.accent, marginBottom: 12 }}>{rightSource}</div>
          <div style={{ fontSize: 34, fontWeight: 900, color: t.ink, lineHeight: 1.4 }}>{rightHeadline}</div>
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV23 · 3D 暗点阵广播监视框（01:53 / 02:13 精工 3D 版）
 * ========================================================================== */
export const NV23_DotMatteMediaFrameSchema = z.object({
  ...NV3DBaseSchema,
  tag: z.string().default("B-ROLL · LIVE"),
  caption: z.string().default("资料画面：国会听证会发言现场"),
  imageUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  hollowMode: z.boolean().default(false),
});

export const NV23_DotMatteMediaFrame: React.FC<z.infer<typeof NV23_DotMatteMediaFrameSchema>> = ({
  theme, transparentBg, sourceText, tag, caption, imageUrl, videoUrl, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const sc = interpolate(frame, [0, 110], [0.98, 1.04]);

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} dark rig="dolly_left" sourceText={sourceText}>
      <div style={{ position: "relative", width: 920, height: 520, transformStyle: "preserve-3d", borderRadius: 14, border: `2px solid ${t.borderStrong}`, background: hollowMode ? "transparent" : `linear-gradient(155deg, ${t.surfaceSub} 0%, ${t.bgCanvas} 100%)`, boxShadow: `0 34px 90px rgba(0,0,0,0.58)`, overflow: "hidden", transform: `scale(${sc.toFixed(4)})` }}>
        {videoUrl ? (
          <OffthreadVideo src={videoUrl} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : imageUrl ? (
          <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : null}
        <CropMarks color={t.highlight} size={22} />
        <ZFloat z={52} style={{ position: "absolute", left: 26, top: 24, padding: "8px 16px", borderRadius: 6, backgroundColor: t.danger, color: t.onAccent, fontSize: 18, fontWeight: 900, fontFamily: FONT_MONO }}>
          ● {tag}
        </ZFloat>
        <ZFloat z={42} style={{ position: "absolute", left: 26, bottom: 24, fontSize: 28, fontWeight: 900, color: t.onAccent, textShadow: "0 4px 16px rgba(0,0,0,0.65)" }}>
          {caption}
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV24 · 3D 人物发声 + 悬浮名牌金句卡（支持真图/真视频，无媒资自动纯排版无占位字）
 * ========================================================================== */
export const NV24_SplitSpeakerQuoteSchema = z.object({
  ...NV3DBaseSchema,
  speaker: z.string().default("Sam Altman"),
  role: z.string().default("AI 头部实验室 CEO"),
  quote: z.string().default("公开力挺：算力供应链远比外界想象的更稳固。"),
  contextLine: z.string().default("公开论坛发言摘录 · 算力与产业生态专场"),
  imageUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  hollowMode: z.boolean().default(false),
});

export const NV24_SplitSpeakerQuote: React.FC<z.infer<typeof NV24_SplitSpeakerQuoteSchema>> = ({
  theme, transparentBg, sourceText, speaker, role, quote, contextLine, imageUrl, videoUrl, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14, stiffness: 130 } });

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} dark rig="dolly_right" sourceText={sourceText}>
      <div style={{ position: "relative", width: 900, transformStyle: "preserve-3d" }}>
        <div style={{ height: 420, borderRadius: 14, background: hollowMode ? "transparent" : `linear-gradient(155deg, ${t.accent} 0%, ${t.surfaceDark} 100%)`, border: `2px solid ${t.borderStrong}`, boxShadow: `0 30px 70px rgba(0,0,0,0.48)`, overflow: "hidden", position: "relative", display: "flex", flexDirection: "column", justifyContent: "center", padding: imageUrl || videoUrl || hollowMode ? 0 : "0 48px", boxSizing: "border-box" }}>
          {videoUrl ? (
            <OffthreadVideo src={videoUrl} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : imageUrl ? (
            <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : hollowMode ? null : (
            <>
              <div style={{ fontSize: 132, fontWeight: 900, color: t.highlight, lineHeight: 0.7, opacity: 0.85, marginBottom: 12 }}>“</div>
              <div style={{ fontSize: 40, fontWeight: 900, color: t.onAccent, lineHeight: 1.42 }}>{quote}</div>
              <div style={{ marginTop: 18, fontSize: 20, fontWeight: 700, fontFamily: FONT_MONO, color: t.highlight, opacity: 0.9 }}>{contextLine}</div>
            </>
          )}
          <CropMarks color={t.onAccent} size={18} />
        </div>
        <ZFloat z={64} style={{ marginTop: -44, marginLeft: 32, marginRight: 32, borderRadius: 12, backgroundColor: t.surface, border: `2px solid ${t.highlight}`, boxShadow: `0 24px 60px rgba(0,0,0,0.34)`, padding: "26px 32px", opacity: p }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: imageUrl || videoUrl || hollowMode ? 10 : 0 }}>
            <span style={{ fontSize: 34, fontWeight: 900, color: t.ink }}>{speaker}</span>
            <span style={{ fontSize: 19, fontWeight: 800, fontFamily: FONT_MONO, color: t.accent }}>{role}</span>
          </div>
          {(imageUrl || videoUrl || hollowMode) && (
            <div style={{ fontSize: 28, fontWeight: 800, color: t.inkSecondary, lineHeight: 1.48 }}>{quote}</div>
          )}
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV25 · 3D 新闻现场地点/时间角标叠窗
 * ========================================================================== */
export const NV25_EventBadgeSpotlightSchema = z.object({
  ...NV3DBaseSchema,
  location: z.string().default("华盛顿 · 国会山"),
  date: z.string().default("2026 / 11 / 20"),
  headline: z.string().default("新一轮算力与出口政策听证"),
});

export const NV25_EventBadgeSpotlight: React.FC<z.infer<typeof NV25_EventBadgeSpotlightSchema>> = ({
  theme, transparentBg, sourceText, location, date, headline,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 140 } });

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} dark rig="swing_lr" sourceText={sourceText}>
      <div style={{ position: "relative", width: 920, height: 520, transformStyle: "preserve-3d", borderRadius: 14, background: `linear-gradient(155deg, ${t.surfaceSub} 0%, ${t.bgCanvas} 100%)`, border: `2px solid ${t.borderStrong}`, boxShadow: `0 30px 80px rgba(0,0,0,0.5)` }}>
        <CropMarks color={t.onAccent} size={18} />
        <ZFloat z={62} style={{ position: "absolute", left: 30, top: 28, display: "flex", gap: 12, opacity: p }}>
          <span style={{ padding: "8px 18px", backgroundColor: t.surface, color: t.ink, borderRadius: 6, fontSize: 22, fontWeight: 900, boxShadow: `0 12px 26px rgba(0,0,0,0.28)` }}>{location}</span>
          <span style={{ padding: "8px 18px", backgroundColor: t.danger, color: t.onAccent, borderRadius: 6, fontSize: 22, fontWeight: 900, fontFamily: FONT_MONO }}>{date}</span>
        </ZFloat>
        <ZFloat z={48} style={{ position: "absolute", left: 30, right: 30, bottom: 28, fontSize: 40, fontWeight: 900, color: t.onAccent, opacity: p }}>
          {headline}
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV26 · 3D 电影感中英双语压屏宣言（05:33 精工 3D 分层版）
 * ========================================================================== */
export const NV26_CinemaBigStatementSchema = z.object({
  ...NV3DBaseSchema,
  enLine: z.string().default("TOO BIG TO FAIL"),
  zhLine: z.string().default("大而不能倒"),
  subLine: z.string().default("当单一巨头绑定整条算力链，风险就是系统性的"),
});

export const NV26_CinemaBigStatement: React.FC<z.infer<typeof NV26_CinemaBigStatementSchema>> = ({
  theme, transparentBg, sourceText, enLine, zhLine, subLine,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const enIn = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 18, stiffness: 95 } });
  const zhIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 14, stiffness: 120 } });
  const ruleW = interpolate(frame, [26, 62], [0, 740], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} dark rig="hero_hold" sourceText={sourceText}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transformStyle: "preserve-3d" }}>
        <ZFloat z={24} style={{ fontSize: 64, fontWeight: 900, fontFamily: FONT_MONO, color: t.highlight, letterSpacing: 12, opacity: enIn, marginBottom: 22 }}>
          {enLine}
        </ZFloat>
        <ZFloat z={70} style={{ fontSize: 122, fontWeight: 900, color: t.onAccent, letterSpacing: 16, opacity: zhIn, textShadow: `0 22px 58px ${t.accentGlow}` }}>
          {zhLine}
        </ZFloat>
        <div style={{ width: ruleW, height: 3, backgroundColor: t.accentSecondary, marginTop: 34, marginBottom: 26 }} />
        <ZFloat z={32} style={{ fontSize: 28, fontWeight: 700, color: t.inkMuted, textAlign: "center", maxWidth: 780, opacity: zhIn }}>
          {subLine}
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};
