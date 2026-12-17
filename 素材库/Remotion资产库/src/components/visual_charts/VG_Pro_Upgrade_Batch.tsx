import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES } from "../../themes/tokens";
import { HollowCutoutStage, vgBase, vgFg, VGPhoto, VGStage, VGTitle } from "./VG_Shared";

// A147: 纯居中 B-roll 媒体卡（垂直居中在 410-1300 舞台区，上方与下方留白可自由叠加 07-Stage-TopBottom-Cue 独立挂件）
export const VGBrollCenteredStageSchema = z.object({
  ...vgBase,
  videoUrl: z.string().default(""),
  imageUrl: z.string().default(""),
  badge: z.string().default("现场实拍"),
  caption: z.string().default(""),
  height: z.number().min(360).max(660).default(540),
  hollowMode: z.boolean().default(false),
  cueFrames: z.array(z.number()).optional(),
});

export const VGBrollCenteredStage: React.FC<z.infer<typeof VGBrollCenteredStageSchema>> = ({
  theme, transparentBg, videoUrl, imageUrl, badge, caption, height, hollowMode, cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pCard = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 0)), fps, config: { damping: 14, stiffness: 120 } });

  const winW = 936;
  const winH = height;
  const winX = (1080 - winW) / 2;
  const winY = Math.round(410 + (890 - winH) / 2); // 严格垂直居中在 410-1300 舞台区

  const mediaBox = (
    <div
      style={{
        position: "absolute",
        left: winX,
        top: winY,
        width: winW,
        height: winH,
        borderRadius: t.radiusCard,
        border: `${t.borderWidth}px solid ${t.borderStrong}`,
        boxShadow: t.cardShadow,
        overflow: "hidden",
        transform: `scale(${interpolate(pCard, [0, 1], [0.95, 1])})`,
        opacity: pCard,
      }}
    >
      {!hollowMode && (
        videoUrl?.trim() ? (
          <OffthreadVideo src={videoUrl} muted style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        ) : imageUrl?.trim() ? (
          <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        ) : (
          <VGPhoto variant="shop" t={t} />
        )
      )}
      {badge && (
        <div style={{ position: "absolute", top: 20, left: 20, padding: "8px 18px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: vgFg(t), fontSize: 24, fontWeight: 900, fontFamily: FONT_DISPLAY }}>
          {badge}
        </div>
      )}
      {caption && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "40px 26px 22px", background: "linear-gradient(to top, rgba(0,0,0,0.84), rgba(0,0,0,0))", color: "#FFFFFF", fontSize: 30, fontWeight: 800, fontFamily: FONT_DISPLAY }}>
          {caption}
        </div>
      )}
    </div>
  );

  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a147-hollow-mask" holes={[{ x: winX, y: winY, width: winW, height: winH }]}>
        {mediaBox}
      </HollowCutoutStage>
    );
  }

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      {mediaBox}
    </VGStage>
  );
};

// A148: 上方挂件 · 眉标 + 主标题条（专放居中组件上方 410-535px，支持一屏多组件叠加）
export const VGTopEyebrowHeadlineSchema = z.object({
  ...vgBase,
  transparentBg: z.boolean().default(true),
  eyebrow: z.string().default("核心拆解"),
  title: z.string().default("表面有备案，实际根本没进过工地"),
  align: z.enum(["left", "center", "right"]).default("left"),
  tone: z.enum(["highlight", "accent", "danger"]).default("highlight"),
  cueFrames: z.array(z.number()).optional(),
});

export const VGTopEyebrowHeadline: React.FC<z.infer<typeof VGTopEyebrowHeadlineSchema>> = ({
  theme, transparentBg, eyebrow, title, align, tone, cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 0)), fps, config: { damping: 14, stiffness: 130 } });

  const alignItems = align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";
  const tagBg = tone === "danger" ? t.danger : tone === "highlight" ? t.highlight : t.accent;
  const tagFg = tone === "highlight" ? t.onHighlight : "#FFFFFF";

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 416,
          display: "flex",
          flexDirection: "column",
          alignItems,
          gap: 10,
          opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [14, 0])}px)`,
        }}
      >
        {eyebrow && (
          <div style={{ padding: "6px 16px", borderRadius: t.radiusTag, backgroundColor: tagBg, color: tagFg, fontSize: 22, fontWeight: 900, fontFamily: FONT_DISPLAY }}>
            {eyebrow}
          </div>
        )}
        {title && (
          <div style={{ fontSize: 38, fontWeight: 900, color: t.onVideo, textAlign: align, lineHeight: 1.25, fontFamily: FONT_DISPLAY, textShadow: "0 4px 18px rgba(0,0,0,0.55)" }}>
            {title}
          </div>
        )}
      </div>
    </VGStage>
  );
};

// A152: 上方挂件 · 痛点提问横幅（专放居中组件上方 410-535px）
export const VGTopQuestionBannerSchema = z.object({
  ...vgBase,
  transparentBg: z.boolean().default(true),
  badge: z.string().default("核查焦点"),
  question: z.string().default("三百九十块买职工社保，真合规吗？"),
  subTag: z.string().default("必查三要素"),
  align: z.enum(["left", "center", "right"]).default("center"),
  cueFrames: z.array(z.number()).optional(),
});

export const VGTopQuestionBanner: React.FC<z.infer<typeof VGTopQuestionBannerSchema>> = ({
  theme, transparentBg, badge, question, subTag, align, cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 0)), fps, config: { damping: 14, stiffness: 130 } });
  const justifyContent = align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 422,
          display: "flex",
          justifyContent,
          opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [14, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "16px 24px",
            borderRadius: t.radiusInner,
            backgroundColor: t.surface,
            border: `1px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
            maxWidth: "100%",
          }}
        >
          {badge && (
            <span style={{ flexShrink: 0, padding: "6px 12px", borderRadius: t.radiusTag, backgroundColor: t.accent, color: "#FFFFFF", fontSize: 22, fontWeight: 900, fontFamily: FONT_DISPLAY }}>
              {badge}
            </span>
          )}
          <span style={{ fontSize: 30, fontWeight: 900, color: t.ink, fontFamily: FONT_DISPLAY }}>{question}</span>
          {subTag && (
            <span style={{ flexShrink: 0, padding: "6px 12px", borderRadius: t.radiusTag, backgroundColor: t.highlight, color: t.onHighlight, fontSize: 20, fontWeight: 900, fontFamily: FONT_DISPLAY }}>
              {subTag}
            </span>
          )}
        </div>
      </div>
    </VGStage>
  );
};

// A153: 下方挂件 · 结论金句条（专放居中组件下方 1155-1285px，可对齐避让小窗）
export const VGBottomCalloutBarSchema = z.object({
  ...vgBase,
  transparentBg: z.boolean().default(true),
  badge: z.string().default("风险提示"),
  text: z.string().default("一旦大数据核查对不上，缴费年限直接清零"),
  align: z.enum(["left", "center", "right"]).default("left"),
  tone: z.enum(["danger", "accent", "highlight"]).default("danger"),
  cueFrames: z.array(z.number()).optional(),
});

export const VGBottomCalloutBar: React.FC<z.infer<typeof VGBottomCalloutBarSchema>> = ({
  theme, transparentBg, badge, text, align, tone, cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 12)), fps, config: { damping: 14, stiffness: 120 } });
  const justifyContent = align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";
  const badgeBg = tone === "danger" ? t.danger : tone === "highlight" ? t.highlight : t.accent;
  const badgeFg = tone === "highlight" ? t.onHighlight : "#FFFFFF";

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 1168,
          display: "flex",
          justifyContent,
          opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "16px 22px",
            borderRadius: t.radiusInner,
            backgroundColor: t.surface,
            border: `1px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
            maxWidth: "100%",
          }}
        >
          {badge && (
            <span style={{ flexShrink: 0, padding: "6px 12px", borderRadius: t.radiusTag, backgroundColor: badgeBg, color: badgeFg, fontSize: 22, fontWeight: 900, fontFamily: FONT_DISPLAY }}>
              {badge}
            </span>
          )}
          {text && (
            <span style={{ fontSize: 28, fontWeight: 800, color: t.ink, lineHeight: 1.35, fontFamily: FONT_DISPLAY }}>
              {text}
            </span>
          )}
        </div>
      </div>
    </VGStage>
  );
};

// A154: 下方挂件 · 核心数字重锤条（专放居中组件下方 1155-1285px，突出金额/倍数/天数对比）
export const VGBottomMetricPillSchema = z.object({
  ...vgBase,
  transparentBg: z.boolean().default(true),
  label: z.string().default("15年累计沉没成本"),
  value: z.string().default("¥70,200+"),
  unit: z.string().default("元"),
  subtext: z.string().default("钱退不回 · 办不了退休"),
  align: z.enum(["left", "center", "right"]).default("center"),
  tone: z.enum(["danger", "highlight", "accent"]).default("danger"),
  cueFrames: z.array(z.number()).optional(),
});

export const VGBottomMetricPill: React.FC<z.infer<typeof VGBottomMetricPillSchema>> = ({
  theme, transparentBg, label, value, unit, subtext, align, tone, cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 12)), fps, config: { damping: 14, stiffness: 120 } });
  const justifyContent = align === "left" ? "flex-start" : align === "right" ? "flex-end" : "center";
  const valColor = tone === "danger" ? t.danger : tone === "highlight" ? t.highlight : t.accentSecondary;

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 72,
          right: 72,
          top: 1160,
          display: "flex",
          justifyContent,
          opacity: p,
          transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 20,
            padding: "16px 26px",
            borderRadius: t.radiusInner,
            backgroundColor: t.surfaceDark,
            border: `1px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 20, fontWeight: 700, color: t.inkSecondary, fontFamily: FONT_DISPLAY }}>{label}</span>
            <span style={{ fontSize: 22, fontWeight: 700, color: t.inkMuted, fontFamily: FONT_DISPLAY }}>{subtext}</span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
            <span style={{ fontSize: 44, fontWeight: 900, color: valColor, fontFamily: FONT_MONO }}>{value}</span>
            {unit && <span style={{ fontSize: 22, fontWeight: 800, color: t.inkSecondary, fontFamily: FONT_DISPLAY }}>{unit}</span>}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A149: 全屏大字冲击短镜（1.5-2.5s 转折重锤，可透明叠在实拍上或深蓝底上）
export const VGImpactHeadlineSchema = z.object({
  ...vgBase,
  transparentBg: z.boolean().default(true),
  eyebrow: z.string().default("一旦被认定虚构参保"),
  headline: z.string().default("直接清零"),
  subline: z.string().default("钱退不回 · 退休也办不了"),
  tone: z.enum(["danger", "highlight", "accent"]).default("danger"),
  cueFrames: z.array(z.number()).optional(),
});

export const VGImpactHeadline: React.FC<z.infer<typeof VGImpactHeadlineSchema>> = ({
  theme, transparentBg, eyebrow, headline, subline, tone, cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 0)), fps, config: { damping: 12, stiffness: 160 } });
  const pSub = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 10)), fps, config: { damping: 14, stiffness: 130 } });

  const pillBg = tone === "danger" ? t.danger : tone === "highlight" ? t.highlight : t.accent;
  const pillFg = tone === "highlight" ? t.onHighlight : "#FFFFFF";

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "410px 64px 620px" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, transform: `scale(${interpolate(p, [0, 1], [1.22, 1])})`, opacity: p }}>
          {eyebrow && (
            <div style={{ fontSize: 34, fontWeight: 800, color: t.highlight, letterSpacing: 2, fontFamily: FONT_DISPLAY, textShadow: "0 4px 16px rgba(0,0,0,0.6)" }}>
              {eyebrow}
            </div>
          )}
          <div style={{ fontSize: 128, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.05, textAlign: "center", fontFamily: FONT_DISPLAY, textShadow: "0 14px 40px rgba(0,0,0,0.65)" }}>
            {headline}
          </div>
          {subline && (
            <div style={{ padding: "14px 30px", borderRadius: t.radiusPill, backgroundColor: pillBg, color: pillFg, fontSize: 32, fontWeight: 900, fontFamily: FONT_DISPLAY, opacity: pSub, transform: `translateY(${interpolate(pSub, [0, 1], [14, 0])}px)`, boxShadow: t.cardShadow }}>
              {subline}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </VGStage>
  );
};

// A150: 《华纳》风体量/金额对比圆泡（直观展示大小悬殊，如 390元 vs 15年70200元）
export const VGBubbleCompareSchema = z.object({
  ...vgBase,
  title: z.string().default("看似每月只花三百九，实际风险有多大？"),
  leftLabel: z.string().default("每月代缴成本"),
  leftValue: z.string().default("¥390"),
  leftSub: z.string().default("号称三渠道可查"),
  leftRadius: z.number().min(80).max(220).default(118),
  rightLabel: z.string().default("15年累计沉没"),
  rightValue: z.string().default("¥70,200+"),
  rightSub: z.string().default("查实清零 · 退不了休"),
  rightRadius: z.number().min(120).max(280).default(225),
  cueFrames: z.array(z.number()).optional(),
});

export const VGBubbleCompare: React.FC<z.infer<typeof VGBubbleCompareSchema>> = ({
  theme, transparentBg, title, leftLabel, leftValue, leftSub, leftRadius, rightLabel, rightValue, rightSub, rightRadius, cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p1 = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 4)), fps, config: { damping: 13, stiffness: 120 } });
  const p2 = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 22)), fps, config: { damping: 12, stiffness: 110 } });

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: "420px 56px 630px", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "center" }}>
        <VGTitle title={title} t={t} />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 44, width: "100%", flex: 1 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${p1})`, opacity: p1 }}>
            <div
              style={{
                width: leftRadius * 2,
                height: leftRadius * 2,
                borderRadius: "50%",
                background: `radial-gradient(circle at 32% 28%, ${t.accentSecondary}, ${t.accent})`,
                border: `2px solid ${t.border}`,
                boxShadow: t.cardShadow,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: 16,
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 700, color: "#FFFFFF", opacity: 0.9, fontFamily: FONT_DISPLAY }}>{leftLabel}</div>
              <div style={{ fontSize: 46, fontWeight: 900, color: "#FFFFFF", fontFamily: FONT_MONO, marginTop: 4 }}>{leftValue}</div>
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: t.inkSecondary, fontFamily: FONT_DISPLAY }}>{leftSub}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `scale(${p2})`, opacity: p2 }}>
            <div
              style={{
                width: rightRadius * 2,
                height: rightRadius * 2,
                borderRadius: "50%",
                background: `radial-gradient(circle at 32% 28%, ${t.danger}, ${t.surfaceDark})`,
                border: `3px solid ${t.highlight}`,
                boxShadow: t.cardShadow,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: 24,
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 800, color: t.highlight, fontFamily: FONT_DISPLAY }}>{rightLabel}</div>
              <div style={{ fontSize: 64, fontWeight: 900, color: "#FFFFFF", fontFamily: FONT_MONO, marginTop: 6 }}>{rightValue}</div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: t.danger, fontFamily: FONT_DISPLAY }}>{rightSub}</div>
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A151: 《华纳》风文件/法规原文高亮放大镜（镜头慢推 + 荧光笔动态刷出核心条款 + 批注标）
export const VGDocHighlightZoomSchema = z.object({
  ...vgBase,
  sourceLabel: z.string().default("社保稽核认定标准 · 节选"),
  lineBefore: z.string().default("用人单位与劳动者建立劳动关系，应当核查考勤记录、工资流水与实际工作场所。"),
  highlightClause: z.string().default("未实际提供劳动、未接受单位管理而虚构参保的，依法不予认定并清退。"),
  lineAfter: z.string().default("情节严重涉及骗保的，将纳入联合惩戒名单。"),
  calloutTag: z.string().default("红线条款 · 挂证必查"),
  cueFrames: z.array(z.number()).optional(),
});

export const VGDocHighlightZoom: React.FC<z.infer<typeof VGDocHighlightZoomSchema>> = ({
  theme, transparentBg, sourceLabel, lineBefore, highlightClause, lineAfter, calloutTag, cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pCard = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 0)), fps, config: { damping: 14, stiffness: 120 } });
  const swipe = interpolate(frame, [(cueFrames?.[1] ?? 18), (cueFrames?.[1] ?? 18) + 22], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, 105], [1.0, 1.06], { extrapolateRight: "clamp" });
  const pTag = spring({ frame: Math.max(0, frame - (cueFrames?.[2] ?? 36)), fps, config: { damping: 13, stiffness: 140 } });

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "420px 56px 620px" }}>
        <div
          style={{
            width: "100%",
            padding: "40px 42px",
            borderRadius: t.radiusCard,
            backgroundColor: t.paper,
            color: t.paperInk,
            boxShadow: t.cardShadow,
            border: `2px solid ${t.borderStrong}`,
            transform: `scale(${zoom * interpolate(pCard, [0, 1], [0.94, 1])})`,
            opacity: pCard,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${t.border}`, paddingBottom: 16 }}>
            <span style={{ fontSize: 24, fontWeight: 800, color: t.paperInk, opacity: 0.65, fontFamily: FONT_MONO }}>{sourceLabel}</span>
            <span style={{ padding: "6px 14px", borderRadius: t.radiusTag, backgroundColor: t.danger, color: "#FFFFFF", fontSize: 22, fontWeight: 900, opacity: pTag, transform: `scale(${pTag})` }}>
              {calloutTag}
            </span>
          </div>

          <div style={{ fontSize: 32, lineHeight: 1.65, fontWeight: 600, fontFamily: FONT_DISPLAY, color: t.paperInk }}>
            <span style={{ opacity: 0.55 }}>{lineBefore}</span>{" "}
            <span
              style={{
                fontWeight: 900,
                backgroundImage: `linear-gradient(90deg, ${t.highlight} ${swipe}%, transparent ${swipe}%)`,
                padding: "2px 6px",
                borderRadius: 4,
              }}
            >
              {highlightClause}
            </span>{" "}
            <span style={{ opacity: 0.55 }}>{lineAfter}</span>
          </div>
        </div>
      </AbsoluteFill>
    </VGStage>
  );
};
