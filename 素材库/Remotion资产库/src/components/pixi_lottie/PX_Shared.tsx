import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import {
  FONT_DISPLAY,
  FONT_MONO,
  NOISE_DATA_URI,
  THEMES,
  ThemeId,
  ThemeIdSchema,
  ThemeTokens,
} from "../../themes/tokens";

export const pxBaseProps = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
};

export const FLOATING_TEXT_SHADOW =
  "0 6px 24px rgba(0, 0, 0, 0.72), 0 2px 6px rgba(0, 0, 0, 0.55)";

export const FLOATING_SUB_SHADOW =
  "0 4px 16px rgba(0, 0, 0, 0.68), 0 1px 4px rgba(0, 0, 0, 0.5)";

/** 确定性伪随机（严格替代 Math.random） */
export const detHash = (seed: number): number => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const PXStage: React.FC<{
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
      {!transparentBg && t.showGrid && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(${t.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${t.gridColor} 1px, transparent 1px)`,
            backgroundSize: "64px 64px",
            opacity: 0.7,
            pointerEvents: "none",
          }}
        />
      )}
      {!transparentBg && t.showGlow && (
        <div
          style={{
            position: "absolute",
            width: 820,
            height: 820,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${t.accentGlow} 0%, transparent 68%)`,
            filter: "blur(60px)",
            opacity: 0.35,
            pointerEvents: "none",
          }}
        />
      )}
      {children}
    </AbsoluteFill>
  );
};

/** 卡片外悬空高对比标题头（严格白字+投影，适配任意视频底图与浅色卡皮肤） */
export const PXFloatingHeader: React.FC<{
  badge: string;
  title: string;
  subtitle?: string;
  t: ThemeTokens;
  delay?: number;
}> = ({ badge, title, subtitle, t, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 130 } });
  const y = interpolate(p, [0, 1], [28, 0]);
  const op = interpolate(p, [0, 0.7], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 14,
        transform: `translateY(${y}px)`,
        opacity: op,
        zIndex: 10,
      }}
    >
      <div
        style={{
          padding: "8px 22px",
          borderRadius: t.radiusPill,
          backgroundColor: t.accent,
          color: t.onAccent,
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: 2,
          fontFamily: FONT_MONO,
          boxShadow: t.showGlow ? `0 0 28px ${t.accentGlow}` : t.cardShadow,
        }}
      >
        {badge}
      </div>
      <div
        style={{
          fontSize: 56,
          fontWeight: 900,
          color: t.isDark ? "#FFFFFF" : t.ink,
          letterSpacing: -0.5,
          lineHeight: 1.15,
          textShadow: FLOATING_TEXT_SHADOW,
          maxWidth: 920,
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{
            fontSize: 28,
            fontWeight: 600,
            color: "#F8FAFC",
            opacity: 0.92,
            textShadow: FLOATING_SUB_SHADOW,
            maxWidth: 840,
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};

export const solidSurfaceStyle = (t: ThemeTokens): React.CSSProperties => ({
  backgroundColor: t.surface,
  border: `${t.borderWidth}px solid ${t.borderStrong}`,
  borderRadius: t.radiusCard,
  boxShadow: t.cardShadow,
  color: t.ink,
});

export { FONT_DISPLAY, FONT_MONO, NOISE_DATA_URI, THEMES };
export type { ThemeTokens, ThemeId };
