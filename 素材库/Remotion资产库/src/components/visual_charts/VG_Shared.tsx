import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES, ThemeId, ThemeIdSchema, ThemeTokens } from "../../themes/tokens";

export const vgBase = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
};

export const VG_SHADOW = "0 6px 24px rgba(0,0,0,0.72), 0 2px 6px rgba(0,0,0,0.55)";

export const vgDet = (seed: number): number => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const VGStage: React.FC<{
  theme: ThemeId;
  transparentBg: boolean;
  children: React.ReactNode;
}> = ({ theme, transparentBg, children }) => {
  const t = THEMES[theme];
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const vgBox = (t: ThemeTokens): React.CSSProperties => ({
  width: 936,
  backgroundColor: t.surface,
  border: `${t.borderWidth}px solid ${t.borderStrong}`,
  borderRadius: t.radiusCard,
  boxShadow: t.cardShadow,
  color: t.ink,
  overflow: "hidden",
});

export const vgFg = (t: ThemeTokens): string => t.onAccent;

export const VGTitle: React.FC<{ title: string; badge?: string; t: ThemeTokens }> = ({ title, badge, t }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [18, 0])}px)` }}>
      {badge && (
        <div style={{ padding: "6px 18px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: vgFg(t), fontSize: 19, fontWeight: 800, fontFamily: FONT_MONO, letterSpacing: 1.5 }}>
          {badge}
        </div>
      )}
      <div style={{ fontSize: 44, fontWeight: 900, color: t.isDark ? "#FFFFFF" : t.ink, textShadow: t.isDark ? VG_SHADOW : "none", textAlign: "center", maxWidth: 920 }}>
        {title}
      </div>
    </div>
  );
};

/** 通用真图渲染器：传入 imageUrl 渲染高清原图；未传时渲染高质感可演示模拟图 */
export const VGPhoto: React.FC<{
  imageUrl?: string;
  variant?: "dashboard" | "before" | "after" | "shop" | "mobile";
  t: ThemeTokens;
  style?: React.CSSProperties;
}> = ({ imageUrl, variant = "dashboard", t, style }) => {
  if (imageUrl && imageUrl.trim()) {
    return <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", ...style }} />;
  }
  const bg =
    variant === "before"
      ? `linear-gradient(135deg, ${t.surfaceDark} 0%, ${t.bgCanvas} 100%)`
      : variant === "after"
      ? `linear-gradient(135deg, ${t.bgCanvas} 0%, ${t.accent} 140%)`
      : `linear-gradient(135deg, ${t.bgCanvas} 0%, ${t.surfaceSub} 100%)`;

  return (
    <div style={{ width: "100%", height: "100%", background: bg, position: "relative", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 28, ...style }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 8 }}>
          {t.windowDots.map((dot, idx) => (
            <div key={idx} style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: dot }} />
          ))}
        </div>
        <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: "rgba(255,255,255,0.65)", letterSpacing: 1 }}>
          {variant === "before" ? "BASELINE VIEW" : variant === "after" ? "OPTIMIZED VIEW" : "METRICS SNAPSHOT"}
        </div>
      </div>
      {/* 模拟数据界面图形 */}
      <svg width="100%" height="72%" viewBox="0 0 800 320" preserveAspectRatio="none">
        <rect x="0" y="20" width="230" height="120" rx="14" fill="rgba(255,255,255,0.08)" />
        <rect x="255" y="20" width="250" height="120" rx="14" fill="rgba(255,255,255,0.08)" />
        <rect x="530" y="20" width="270" height="120" rx="14" fill="rgba(255,255,255,0.12)" />
        <path
          d={variant === "before" ? "M 10 270 L 180 250 L 340 280 L 520 265 L 780 290" : "M 10 290 C 160 275, 300 220, 480 140 C 620 80, 700 55, 790 35"}
          fill="none"
          stroke={variant === "before" ? t.danger : t.success}
          strokeWidth="8"
          strokeLinecap="round"
        />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect
            key={i}
            x={30 + i * 126}
            y={variant === "before" ? 210 + (i % 3) * 18 : 260 - i * 32}
            width="64"
            height={variant === "before" ? 90 - (i % 3) * 18 : 40 + i * 32}
            rx={Math.min(8, t.radiusInner)}
            fill={variant === "before" ? t.danger : t.accent}
            opacity={0.72}
          />
        ))}
      </svg>
    </div>
  );
};

export interface HollowHole {
  x: number;
  y: number;
  width: number;
  height: number;
  radius?: number;
}

/** 通用透明镂空舞台：洞外用主题底色实底遮罩（盖住多余 B-roll 边缘与底层人物），洞内 Alpha=0 透出下层 BrollTrack */
export const HollowCutoutStage: React.FC<{
  t: ThemeTokens;
  maskId: string;
  holes: HollowHole[];
  children?: React.ReactNode;
}> = ({ t, maskId, holes, children }) => {
  const isJack = t.id === "jack";
  const gridMinor = isJack ? t.gridColor : "rgba(255,255,255,0.085)";
  return (
    <AbsoluteFill style={{ backgroundColor: "transparent", fontFamily: FONT_DISPLAY, overflow: "hidden" }}>
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <mask id={maskId}>
            <rect width="1080" height="1920" fill="#FFFFFF" />
            {holes.map((h, i) => (
              <rect key={i} x={h.x} y={h.y} width={h.width} height={h.height} rx={h.radius ?? t.radiusCard} fill="#000000" />
            ))}
          </mask>
          <linearGradient id={`${maskId}-bg`} x1="0%" y1="0%" x2="35%" y2="100%">
            <stop offset="0%" stopColor={isJack ? t.surfaceSub : t.surface} />
            <stop offset="100%" stopColor={t.bgCanvas} />
          </linearGradient>
          <radialGradient id={`${maskId}-glow-tr`} cx="80%" cy="16%" r="48%">
            <stop offset="0%" stopColor={t.accentGlow} stopOpacity="0.65" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <radialGradient id={`${maskId}-glow-bl`} cx="18%" cy="84%" r="48%">
            <stop offset="0%" stopColor={t.accentGlow} stopOpacity="0.50" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <pattern id={`${maskId}-grid-56`} width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M 56 0 L 0 0 0 56" fill="none" stroke={gridMinor} strokeWidth="1.5" />
          </pattern>
          <pattern id={`${maskId}-grid-224`} width="224" height="224" patternUnits="userSpaceOnUse">
            <path d="M 224 0 L 0 0 0 224" fill="none" stroke={isJack ? t.accent : t.highlight} strokeOpacity={isJack ? "0.055" : "0.055"} strokeWidth="2" />
          </pattern>
        </defs>
        <g mask={`url(#${maskId})`}>
          <rect width="1080" height="1920" fill={`url(#${maskId}-bg)`} />
          <rect width="1080" height="1920" fill={`url(#${maskId}-glow-tr)`} />
          <rect width="1080" height="1920" fill={`url(#${maskId}-glow-bl)`} />
          <rect width="1080" height="1920" fill={`url(#${maskId}-grid-56)`} />
          <rect width="1080" height="1920" fill={`url(#${maskId}-grid-224)`} />
        </g>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

export { FONT_DISPLAY, FONT_MONO, THEMES };
export type { ThemeTokens, ThemeId };
