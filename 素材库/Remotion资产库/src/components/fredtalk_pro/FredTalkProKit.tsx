import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import {
  FONT_DISPLAY,
  FONT_MONO,
  THEMES,
  ThemeId,
  ThemeIdSchema,
  ThemeTokens,
} from "../../themes/tokens";

export const FTProBaseSchema = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  cueFrames: z.array(z.number()).optional(),
};

export const EASE_FRED = Easing.bezier(0.22, 1, 0.36, 1);

export function useCueSpring(
  cueFrames: number[] | undefined,
  idx: number,
  defaultFrame: number,
  config: { damping?: number; stiffness?: number; mass?: number } = {
    damping: 16,
    stiffness: 130,
  }
): number {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = cueFrames?.[idx] ?? defaultFrame;
  return spring({
    frame: Math.max(0, frame - start),
    fps,
    config,
  });
}

export function useCueProgress(
  cueFrames: number[] | undefined,
  idx: number,
  defaultFrame: number,
  duration = 16
): number {
  const frame = useCurrentFrame();
  const start = cueFrames?.[idx] ?? defaultFrame;
  return interpolate(frame, [start, start + Math.max(1, duration)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: EASE_FRED,
  });
}

export function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export const FTProStage: React.FC<{
  theme: ThemeId;
  transparentBg: boolean;
  children: React.ReactNode;
}> = ({ theme, transparentBg, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(
    frame,
    [Math.max(0, durationInFrames - 8), durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        background: transparentBg ? "transparent" : t.bgFull,
        fontFamily: FONT_DISPLAY,
        color: t.ink,
        opacity: transparentBg ? exit : 1,
        overflow: "hidden",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const FTProCard: React.FC<{
  t: ThemeTokens;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ t, children, style }) => (
  <div
    style={{
      backgroundColor: t.surface,
      borderRadius: t.radiusCard,
      border: `${t.borderWidth}px solid ${t.border}`,
      boxShadow: "0 20px 52px rgba(0, 0, 0, 0.14)",
      ...style,
    }}
  >
    {children}
  </div>
);

export const FTProDarkPill: React.FC<{
  t: ThemeTokens;
  text: string;
  progress?: number;
  style?: React.CSSProperties;
}> = ({ t, text, progress = 1, style }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "16px 34px",
      borderRadius: t.radiusPill,
      backgroundColor: t.surfaceDark,
      color: t.onAccent,
      fontSize: 34,
      fontWeight: 800,
      letterSpacing: -0.5,
      boxShadow: "0 18px 42px rgba(0, 0, 0, 0.24)",
      transform: `scale(${mix(0.88, 1, progress)}) translateY(${mix(20, 0, progress)}px)`,
      opacity: clamp01(progress),
      ...style,
    }}
  >
    {text}
  </div>
);

export const FTProBrush: React.FC<{
  t: ThemeTokens;
  text: string;
  progress: number;
  fontSize?: number;
  style?: React.CSSProperties;
}> = ({ t, text, progress, fontSize = 38, style }) => (
  <span
    style={{
      position: "relative",
      display: "inline-block",
      padding: "2px 10px",
      fontSize,
      fontWeight: 900,
      lineHeight: 1.25,
      ...style,
    }}
  >
    <span
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 4,
        bottom: 4,
        backgroundColor: t.highlight,
        borderRadius: 6,
        transformOrigin: "left center",
        transform: `scaleX(${clamp01(progress)})`,
        zIndex: 0,
      }}
    />
    <span
      style={{
        position: "relative",
        zIndex: 1,
        color: progress > 0.35 ? t.onHighlight : t.ink,
      }}
    >
      {text}
    </span>
  </span>
);

export const FTProCursor: React.FC<{
  t: ThemeTokens;
  x: number;
  y: number;
  clickProgress?: number;
  opacity?: number;
  scale?: number;
}> = ({ t, x, y, clickProgress = 0, opacity = 1, scale = 1 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      opacity,
      transform: `scale(${scale * (1 - Math.sin(clickProgress * Math.PI) * 0.14)})`,
      transformOrigin: "4px 4px",
      pointerEvents: "none",
      zIndex: 80,
    }}
  >
    {clickProgress > 0 && clickProgress < 1 && (
      <div
        style={{
          position: "absolute",
          left: -18,
          top: -18,
          width: 44,
          height: 44,
          borderRadius: "50%",
          border: `3px solid ${t.accent}`,
          transform: `scale(${mix(0.4, 1.8, clickProgress)})`,
          opacity: 1 - clickProgress,
        }}
      />
    )}
    <svg width={38} height={44} viewBox="0 0 28 32" fill="none">
      <path
        d="M3 2L24 15.5L13.5 18L9.5 28L3 2Z"
        fill={t.surfaceDark}
        stroke="#FFFFFF"
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const FTProWindow: React.FC<{
  t: ThemeTokens;
  title: string;
  badge?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ t, title, badge, children, style }) => (
  <FTProCard
    t={t}
    style={{
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      ...style,
    }}
  >
    <div
      style={{
        height: 48,
        backgroundColor: t.surfaceSub,
        borderBottom: `1px solid ${t.border}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 18px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {t.windowDots.map((d, i) => (
          <span
            key={i}
            style={{
              width: 11,
              height: 11,
              borderRadius: "50%",
              backgroundColor: d,
            }}
          />
        ))}
        <span
          style={{
            marginLeft: 10,
            fontFamily: FONT_MONO,
            fontSize: 18,
            fontWeight: 700,
            color: t.inkMuted,
          }}
        >
          {title}
        </span>
      </div>
      {badge && (
        <span
          style={{
            fontSize: 16,
            fontWeight: 800,
            color: t.accent,
            backgroundColor: t.accentSoft,
            padding: "4px 12px",
            borderRadius: t.radiusTag,
          }}
        >
          {badge}
        </span>
      )}
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
      {children}
    </div>
  </FTProCard>
);

export const FTProPhone: React.FC<{
  t: ThemeTokens;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ t, children, style }) => (
  <div
    style={{
      borderRadius: 46,
      backgroundColor: t.deviceBody,
      padding: 12,
      boxShadow: "0 28px 64px rgba(0, 0, 0, 0.28)",
      border: `2px solid ${t.deviceBezel}`,
      display: "flex",
      flexDirection: "column",
      ...style,
    }}
  >
    <div
      style={{
        flex: 1,
        borderRadius: 36,
        backgroundColor: t.surface,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Dynamic Island */}
      <div
        style={{
          position: "absolute",
          top: 12,
          left: "50%",
          transform: "translateX(-50%)",
          width: 108,
          height: 26,
          borderRadius: 16,
          backgroundColor: t.deviceBody,
          zIndex: 20,
        }}
      />
      {children}
    </div>
  </div>
);

export const FTProMediaBox: React.FC<{
  t: ThemeTokens;
  imageUrl?: string;
  videoUrl?: string;
  hollowMode?: boolean;
  tag: string;
  title: string;
  metric?: string;
  accent?: boolean;
  style?: React.CSSProperties;
}> = ({ t, imageUrl, videoUrl, hollowMode, tag, title, metric, accent, style }) => {
  if (hollowMode) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "transparent",
          position: "relative",
          ...style,
        }}
      />
    );
  }
  if (videoUrl && videoUrl.trim()) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          overflow: "hidden",
          ...style,
        }}
      >
        <OffthreadVideo
          src={videoUrl}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
    );
  }
  if (imageUrl && imageUrl.trim()) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          position: "relative",
          overflow: "hidden",
          ...style,
        }}
      >
        <Img
          src={imageUrl}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
    );
  }
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: accent ? t.surfaceDark : t.surfaceSub,
        color: accent ? t.onAccent : t.ink,
        padding: 20,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        ...style,
      }}
    >
      <span
        style={{
          alignSelf: "flex-start",
          fontFamily: FONT_MONO,
          fontSize: 16,
          fontWeight: 800,
          padding: "4px 10px",
          borderRadius: t.radiusTag,
          backgroundColor: accent ? t.accent : t.surface,
          color: accent ? t.onAccent : t.accent,
        }}
      >
        {tag}
      </span>
      <div style={{ fontSize: 26, fontWeight: 900, lineHeight: 1.25 }}>
        {title}
      </div>
      {metric && (
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 800,
            color: accent ? t.highlight : t.inkSecondary,
          }}
        >
          {metric}
        </div>
      )}
    </div>
  );
};
