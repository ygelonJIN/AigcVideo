import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, NOISE_DATA_URI, ThemeIdSchema, ThemeTokens } from "../../themes/tokens";

export const WDBaseSchema = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(false),
  cueFrames: z.array(z.number()).optional(),
  eyebrow: z.string().optional(),
  title: z.string().optional(),
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const useWDCueProgress = (
  cueFrames: number[] | undefined,
  cueIndex: number,
  fallbackStart: number,
  duration = 16,
) => {
  const frame = useCurrentFrame();
  const start =
    cueFrames && typeof cueFrames[cueIndex] === "number"
      ? cueFrames[cueIndex]
      : fallbackStart;
  return interpolate(frame, [start, start + Math.max(1, duration)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
};

export const useWDCueSpring = (
  cueFrames: number[] | undefined,
  cueIndex: number,
  fallbackStart: number,
  config: { damping?: number; stiffness?: number; mass?: number } = {},
) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start =
    cueFrames && typeof cueFrames[cueIndex] === "number"
      ? cueFrames[cueIndex]
      : fallbackStart;
  return spring({
    frame: frame - start,
    fps,
    config: {
      damping: config.damping ?? 14,
      stiffness: config.stiffness ?? 120,
      mass: config.mass ?? 0.9,
    },
  });
};

export const WDStage: React.FC<{
  t: ThemeTokens;
  transparentBg: boolean;
  children: React.ReactNode;
}> = ({ t, transparentBg, children }) => (
  <div
    style={{
      position: "relative",
      width: 1080,
      height: 1920,
      overflow: "hidden",
      fontFamily: FONT_DISPLAY,
      background: transparentBg ? "transparent" : t.isDark ? t.bgFull : t.surfaceSub,
      color: t.ink,
    }}
  >
    {!transparentBg && (
      <>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(${t.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${t.gridColor} 1px, transparent 1px)`,
            backgroundSize: "56px 56px",
            opacity: t.isDark ? 0.9 : 0.75,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: -120,
            top: 260,
            width: 720,
            height: 720,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${t.accentGlow} 0%, transparent 70%)`,
            filter: "blur(60px)",
            opacity: t.isDark ? 0.42 : 0.16,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: NOISE_DATA_URI,
            opacity: 0.03,
            mixBlendMode: t.isDark ? "overlay" : "normal",
            pointerEvents: "none",
          }}
        />
      </>
    )}
    {children}
  </div>
);

/**
 * 原生 2.5D / 3D 透视世界容器：所有新增组件默认带空间纵深 + preserve-3d。
 */
export const WD3DWorld: React.FC<{
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  perspective?: number;
  origin?: string;
  translateY?: number;
  scale?: number;
  children: React.ReactNode;
}> = ({
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  perspective = 1400,
  origin = "50% 48%",
  translateY = 0,
  scale = 1,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      perspective,
      perspectiveOrigin: origin,
      pointerEvents: "none",
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformStyle: "preserve-3d",
        transformOrigin: origin,
        transform: `translateY(${translateY}px) scale(${scale}) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg)`,
      }}
    >
      {children}
    </div>
  </div>
);

export const WDEditorialTag: React.FC<{
  t: ThemeTokens;
  eyebrow: string;
  title: string;
  top?: number;
  left?: number;
}> = ({ t, eyebrow, title, top = 416, left = 48 }) => (
  <div
    style={{
      position: "absolute",
      top,
      left,
      display: "inline-flex",
      flexDirection: "column",
      gap: 6,
      padding: "12px 22px",
      borderRadius: t.radiusInner,
      backgroundColor: t.isDark ? t.surfaceDark : t.surface,
      border: `1.5px solid ${t.isDark ? t.borderStrong : t.border}`,
      boxShadow: t.isDark ? t.cardShadow : "0 10px 28px rgba(0,0,0,0.08)",
    }}
  >
    <div
      style={{
        fontSize: 20,
        fontWeight: 700,
        letterSpacing: 2,
        color: t.isDark ? t.highlight : t.accent,
        fontFamily: FONT_MONO,
      }}
    >
      {eyebrow}
    </div>
    <div
      style={{
        fontSize: 34,
        fontWeight: 900,
        letterSpacing: 1,
        color: t.isDark ? t.onAccent : t.ink,
      }}
    >
      {title}
    </div>
  </div>
);
