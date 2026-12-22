import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES, ThemeTokens } from "../../themes/tokens";
import { HollowCutoutStage, vgBase, vgBox, vgFg, VGPhoto, VGStage, VGTitle, VG_SHADOW } from "./VG_Shared";

/** 通用 B-roll 媒体槽：优先 videoUrl，其次 imageUrl，均空时回退可演示高质感模拟画面 */
const VGMedia: React.FC<{
  videoUrl?: string;
  imageUrl?: string;
  variant?: "dashboard" | "before" | "after" | "shop" | "mobile";
  t: ThemeTokens;
  style?: React.CSSProperties;
}> = ({ videoUrl, imageUrl, variant = "dashboard", t, style }) => {
  if (videoUrl && videoUrl.trim()) {
    return <OffthreadVideo src={videoUrl} muted style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", ...style }} />;
  }
  if (imageUrl && imageUrl.trim()) {
    return <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", ...style }} />;
  }
  return <VGPhoto variant={variant} t={t} style={style} />;
};

// A111: 全屏 B-roll 容器（可控压暗+暗角，专供上层透明图表覆盖；hollowMode: true 时仅输出透明暗角与角标覆盖在下层 BrollTrack 上）
export const VGBrollFullscreenDimSchema = z.object({
  ...vgBase,
  videoUrl: z.string().default(""),
  imageUrl: z.string().default(""),
  dimOpacity: z.number().min(0).max(0.9).default(0.45),
  zoomEnd: z.number().min(1).max(1.25).default(1.06),
  cornerTag: z.string().default(""),
  cueFrames: z.array(z.number()).optional(),
  hollowMode: z.boolean().default(false),
});
export const VGBrollFullscreenDim: React.FC<z.infer<typeof VGBrollFullscreenDimSchema>> = ({
  theme, transparentBg, videoUrl, imageUrl, dimOpacity, zoomEnd, cornerTag, cueFrames, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const sc = interpolate(frame, [0, 105], [1, zoomEnd], { extrapolateRight: "clamp" });
  return (
    <VGStage theme={theme} transparentBg={hollowMode ? true : transparentBg}>
      {!hollowMode && (
        <AbsoluteFill style={{ transform: `scale(${sc})` }}>
          <VGMedia videoUrl={videoUrl} imageUrl={imageUrl} variant="shop" t={t} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${dimOpacity})` }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.65) 100%)" }} />
      {cornerTag && (
        <div style={{ position: "absolute", top: 410, left: 72, padding: "8px 18px", borderRadius: t.radiusPill, backgroundColor: t.surfaceDark, border: `1px solid ${t.borderStrong}`, color: "#FFFFFF", fontSize: 20, fontWeight: 800, fontFamily: FONT_MONO }}>
          {cornerTag}
        </div>
      )}
    </VGStage>
  );
};

// A112: Picture-in-Card 圆角悬浮媒体卡（hollowMode: true 时中间视窗透明镂空，直接透出下层 BrollTrack）
export const VGBrollRoundedCardSchema = z.object({
  ...vgBase,
  videoUrl: z.string().default(""),
  imageUrl: z.string().default(""),
  badge: z.string().default("现场实拍"),
  caption: z.string().default("一线运营真实流程切片"),
  height: z.number().min(360).max(740).default(580),
  cueFrames: z.array(z.number()).optional(),
  hollowMode: z.boolean().default(false),
});
export const VGBrollRoundedCard: React.FC<z.infer<typeof VGBrollRoundedCardSchema>> = ({
  theme, transparentBg, videoUrl, imageUrl, badge, caption, height, cueFrames, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 0)), fps, config: { damping: 14, stiffness: 120 } });

  if (hollowMode) {
    const winW = 936;
    const winH = height;
    const winX = (1080 - winW) / 2;
    const winY = 460;
    const sc = interpolate(p, [0, 1], [0.95, 1]);
    return (
      <HollowCutoutStage t={t} maskId="a112-hollow-mask" holes={[{ x: winX, y: winY, width: winW, height: winH }]}>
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
            transform: `scale(${sc})`,
            opacity: p,
          }}
        >
          <div style={{ position: "absolute", top: 22, left: 22, padding: "10px 22px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: vgFg(t), fontSize: 26, fontWeight: 900 }}>
            {badge}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "48px 28px 24px", background: "linear-gradient(to top, rgba(0,0,0,0.82), rgba(0,0,0,0))", color: "#FFFFFF", fontSize: 32, fontWeight: 800 }}>
            {caption}
          </div>
        </div>
      </HollowCutoutStage>
    );
  }

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, transform: `scale(${interpolate(p, [0, 1], [0.92, 1])})`, opacity: p }}>
        <div style={{ ...vgBox(t), height, position: "relative" }}>
          <VGMedia videoUrl={videoUrl} imageUrl={imageUrl} variant="after" t={t} />
          <div style={{ position: "absolute", top: 22, left: 22, padding: "10px 22px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: vgFg(t), fontSize: 26, fontWeight: 900 }}>
            {badge}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "48px 28px 24px", background: "linear-gradient(to top, rgba(0,0,0,0.82), rgba(0,0,0,0))", color: "#FFFFFF", fontSize: 32, fontWeight: 800 }}>
            {caption}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A113: 双画面 B-roll 上下/左右分屏对比
export const VGBrollSplitCompareSchema = z.object({
  ...vgBase,
  leftVideoUrl: z.string().default(""),
  leftImageUrl: z.string().default(""),
  rightVideoUrl: z.string().default(""),
  rightImageUrl: z.string().default(""),
  leftLabel: z.string().default("改造前 · 手工作坊"),
  rightLabel: z.string().default("改造后 · 标准化系统"),
  layout: z.enum(["vertical", "horizontal"]).default("horizontal"),
  hollowMode: z.boolean().default(false),
});
export const VGBrollSplitCompare: React.FC<z.infer<typeof VGBrollSplitCompareSchema>> = ({
  theme, transparentBg, leftVideoUrl, leftImageUrl, rightVideoUrl, rightImageUrl, leftLabel, rightLabel, layout, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  const isVert = layout === "vertical";
  if (hollowMode) {
    const holes = isVert
      ? [
          { x: 72, y: 425, width: 936, height: 330 },
          { x: 72, y: 773, width: 936, height: 330 },
        ]
      : [
          { x: 72, y: 460, width: 459, height: 580 },
          { x: 549, y: 460, width: 459, height: 580 },
        ];
    const items = [
      { lbl: leftLabel, bg: t.danger, hole: holes[0] },
      { lbl: rightLabel, bg: t.accent, hole: holes[1] },
    ];
    return (
      <HollowCutoutStage t={t} maskId="a113-hollow-mask" holes={holes}>
        {items.map((item, i) => (
          <div key={i} style={{ position: "absolute", left: item.hole.x, top: item.hole.y, width: item.hole.width, height: item.hole.height, borderRadius: t.radiusCard, overflow: "hidden", border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, opacity: p }}>
            <div style={{ position: "absolute", top: 18, left: 18, padding: "8px 18px", borderRadius: t.radiusPill, backgroundColor: item.bg, color: vgFg(t), fontSize: 22, fontWeight: 900 }}>
              {item.lbl}
            </div>
          </div>
        ))}
      </HollowCutoutStage>
    );
  }
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ width: 936, display: "flex", flexDirection: isVert ? "column" : "row", gap: 18, opacity: p }}>
        {[
          { v: leftVideoUrl, im: leftImageUrl, lbl: leftLabel, variant: "before" as const, bg: t.danger },
          { v: rightVideoUrl, im: rightImageUrl, lbl: rightLabel, variant: "after" as const, bg: t.accent },
        ].map((item, i) => (
          <div key={i} style={{ flex: 1, height: isVert ? 330 : 580, borderRadius: t.radiusCard, overflow: "hidden", border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, position: "relative" }}>
            <VGMedia videoUrl={item.v} imageUrl={item.im} variant={item.variant} t={t} />
            <div style={{ position: "absolute", top: 18, left: 18, padding: "8px 18px", borderRadius: t.radiusPill, backgroundColor: item.bg, color: vgFg(t), fontSize: 22, fontWeight: 900 }}>
              {item.lbl}
            </div>
          </div>
        ))}
      </div>
    </VGStage>
  );
};

// A114: 多镜头 B-roll 轮播切换框
export const VGBrollMultiCutGridSchema = z.object({
  ...vgBase,
  title: z.string().default("多场景真实案例切片"),
  mediaUrls: z.array(z.string()).default(["", "", "", ""]),
  labels: z.array(z.string()).default(["01 获客链路", "02 交付SOP", "03 复购系统", "04 团队复制"]),
  framesPerCut: z.number().min(15).max(60).default(26),
  hollowMode: z.boolean().default(false),
});
export const VGBrollMultiCutGrid: React.FC<z.infer<typeof VGBrollMultiCutGridSchema>> = ({
  theme, transparentBg, title, mediaUrls, labels, framesPerCut, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const count = Math.max(1, labels.length);
  const active = Math.min(count - 1, Math.floor(frame / framesPerCut) % count);
  const localF = frame % framesPerCut;
  const sc = interpolate(localF, [0, framesPerCut], [1.0, 1.07]);
  const url = mediaUrls[active] || "";
  const isVid = /\.(mp4|mov|webm)$/i.test(url);
  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a114-hollow-mask" holes={[{ x: 72, y: 515, width: 936, height: 540 }]}>
        <div style={{ position: "absolute", left: 72, top: 410, width: 936, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <VGTitle title={title} badge={`CUT 0${active + 1} / 0${count}`} t={t} />
          <div style={{ width: 936, height: 540, borderRadius: t.radiusCard, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", bottom: 20, left: 20, right: 20, display: "flex", gap: 10 }}>
              {labels.map((lb, idx) => (
                <div key={idx} style={{ flex: 1, padding: "10px 8px", borderRadius: t.radiusInner, backgroundColor: idx === active ? t.accent : "rgba(0,0,0,0.68)", color: idx === active ? vgFg(t) : "#FFFFFF", fontSize: 19, fontWeight: 800, textAlign: "center" }}>
                  {lb}
                </div>
              ))}
            </div>
          </div>
        </div>
      </HollowCutoutStage>
    );
  }
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <VGTitle title={title} badge={`CUT 0${active + 1} / 0${count}`} t={t} />
        <div style={{ ...vgBox(t), height: 540, position: "relative" }}>
          <div style={{ width: "100%", height: "100%", transform: `scale(${sc})` }}>
            <VGMedia videoUrl={isVid ? url : ""} imageUrl={!isVid ? url : ""} variant={active % 2 === 0 ? "after" : "dashboard"} t={t} />
          </div>
          <div style={{ position: "absolute", bottom: 20, left: 20, right: 20, display: "flex", gap: 10 }}>
            {labels.map((lb, idx) => (
              <div key={idx} style={{ flex: 1, padding: "10px 8px", borderRadius: t.radiusInner, backgroundColor: idx === active ? t.accent : "rgba(0,0,0,0.68)", color: idx === active ? vgFg(t) : "#FFFFFF", fontSize: 19, fontWeight: 800, textAlign: "center" }}>
                {lb}
              </div>
            ))}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A115: 横向胶片式 B-roll 连续切片展示带
export const VGBrollFilmstripScrollSchema = z.object({
  ...vgBase,
  title: z.string().default("全国交付现场连续实拍"),
  items: z.array(z.object({ imageUrl: z.string().default(""), label: z.string() })).default([
    { imageUrl: "", label: "华东门店" },
    { imageUrl: "", label: "系统后台" },
    { imageUrl: "", label: "团队培训" },
    { imageUrl: "", label: "复盘看板" },
  ]),
  hollowMode: z.boolean().default(false),
});
export const VGBrollFilmstripScroll: React.FC<z.infer<typeof VGBrollFilmstripScrollSchema>> = ({
  theme, transparentBg, title, items, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const tx = interpolate(frame, [0, 105], [0, -520], { extrapolateRight: "clamp" });
  const list = [...items, ...items];
  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a115-hollow-mask" holes={[{ x: 0, y: 560, width: 1080, height: 348, radius: 0 }]}>
        <div style={{ position: "absolute", left: 0, top: 486, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: t.isDark ? "#FFFFFF" : t.ink, textShadow: t.isDark ? VG_SHADOW : "none" }}>{title}</div>
          <div style={{ width: "100%", height: 348, borderTop: `2px solid ${t.borderStrong}`, borderBottom: `2px solid ${t.borderStrong}`, position: "relative" }}>
            <div style={{ position: "absolute", bottom: 16, left: 48, display: "flex", gap: 24, transform: `translateX(${tx}px)` }}>
              {list.map((it, idx) => (
                <div key={idx} style={{ width: 380, flexShrink: 0 }}>
                  <span style={{ padding: "6px 14px", borderRadius: t.radiusTag, backgroundColor: t.accent, color: vgFg(t), fontSize: 19, fontWeight: 800 }}>
                    {it.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </HollowCutoutStage>
    );
  }
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: (transparentBg || t.isDark) ? "#FFFFFF" : t.ink, textShadow: (transparentBg || t.isDark) ? VG_SHADOW : "none" }}>{title}</div>
        <div style={{ width: "100%", overflow: "hidden", padding: "14px 0", backgroundColor: t.surfaceDark, borderTop: `2px solid ${t.borderStrong}`, borderBottom: `2px solid ${t.borderStrong}` }}>
          <div style={{ display: "flex", gap: 24, transform: `translateX(${tx}px)`, paddingLeft: 48 }}>
            {list.map((it, idx) => (
              <div key={idx} style={{ width: 380, height: 320, flexShrink: 0, borderRadius: t.radiusInner, overflow: "hidden", border: `2px solid ${t.borderStrong}`, position: "relative" }}>
                <VGPhoto imageUrl={it.imageUrl} variant={idx % 2 === 0 ? "after" : "dashboard"} t={t} />
                <div style={{ position: "absolute", bottom: 12, left: 12, padding: "6px 14px", borderRadius: t.radiusTag, backgroundColor: t.accent, color: vgFg(t), fontSize: 19, fontWeight: 800 }}>
                  {it.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A116: 带取景框/镜头参数的实拍视频特写窗
export const VGBrollFocusWindowSchema = z.object({
  ...vgBase,
  videoUrl: z.string().default(""),
  imageUrl: z.string().default(""),
  recLabel: z.string().default("REC · 后台实录"),
  metricTag: z.string().default("1080P · 实时数据"),
  caption: z.string().default("真实业务场景直接切入"),
  hollowMode: z.boolean().default(false),
});
export const VGBrollFocusWindow: React.FC<z.infer<typeof VGBrollFocusWindowSchema>> = ({
  theme, transparentBg, videoUrl, imageUrl, recLabel, metricTag, caption, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 130 } });
  const blink = Math.floor(frame / 12) % 2 === 0 ? 1 : 0.35;
  const overlayContent = (
    <>
      {[
        { top: 20, left: 20, borderTop: `4px solid ${t.accent}`, borderLeft: `4px solid ${t.accent}` },
        { top: 20, right: 20, borderTop: `4px solid ${t.accent}`, borderRight: `4px solid ${t.accent}` },
        { bottom: 20, left: 20, borderBottom: `4px solid ${t.accent}`, borderLeft: `4px solid ${t.accent}` },
        { bottom: 20, right: 20, borderBottom: `4px solid ${t.accent}`, borderRight: `4px solid ${t.accent}` },
      ].map((st, idx) => (
        <div key={idx} style={{ position: "absolute", width: 34, height: 34, ...st }} />
      ))}
      <div style={{ position: "absolute", top: 34, left: 40, display: "flex", alignItems: "center", gap: 10, padding: "8px 16px", borderRadius: t.radiusTag, backgroundColor: "rgba(0,0,0,0.75)", color: "#FFFFFF", fontSize: 22, fontWeight: 800, fontFamily: FONT_MONO }}>
        <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: t.danger, opacity: blink }} />
        {recLabel}
      </div>
      <div style={{ position: "absolute", top: 34, right: 40, padding: "8px 16px", borderRadius: t.radiusTag, backgroundColor: "rgba(0,0,0,0.75)", color: "#FFFFFF", fontSize: 22, fontWeight: 700, fontFamily: FONT_MONO }}>
        {metricTag}
      </div>
      <div style={{ position: "absolute", bottom: 34, left: 40, padding: "12px 24px", borderRadius: t.radiusInner, backgroundColor: t.accent, color: vgFg(t), fontSize: 28, fontWeight: 900 }}>
        {caption}
      </div>
    </>
  );
  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a116-hollow-mask" holes={[{ x: 72, y: 460, width: 936, height: 580 }]}>
        <div style={{ position: "absolute", left: 72, top: 460, width: 936, height: 580, borderRadius: t.radiusCard, overflow: "hidden", border: `3px solid ${t.borderStrong}`, boxShadow: t.cardShadow, fontFamily: FONT_DISPLAY, transform: `scale(${interpolate(pop, [0, 1], [0.95, 1])})`, opacity: pop }}>
          {overlayContent}
        </div>
      </HollowCutoutStage>
    );
  }
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ width: 936, height: 580, position: "relative", borderRadius: t.radiusCard, overflow: "hidden", border: `3px solid ${t.borderStrong}`, boxShadow: t.cardShadow, fontFamily: FONT_DISPLAY, transform: `scale(${interpolate(pop, [0, 1], [0.92, 1])})`, opacity: pop }}>
        <VGMedia videoUrl={videoUrl} imageUrl={imageUrl} variant="dashboard" t={t} />
        {overlayContent}
      </div>
    </VGStage>
  );
};
