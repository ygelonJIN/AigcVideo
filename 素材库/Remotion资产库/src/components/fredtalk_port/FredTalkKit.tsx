import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES, ThemeIdSchema, ThemeTokens } from "../../themes/tokens";

export const FTBaseSchema = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  cueFrames: z.array(z.number()).optional(),
};

export const FTStage: React.FC<{
  theme: "laochen" | "jack";
  transparentBg: boolean;
  children: React.ReactNode;
}> = ({ theme, transparentBg, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 8, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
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

export const FTMediaBox: React.FC<{
  imageUrl?: string;
  label: string;
  t: ThemeTokens;
  accent?: boolean;
  style?: React.CSSProperties;
}> = ({ imageUrl, label, t, accent, style }) => {
  if (imageUrl && imageUrl.trim()) {
    return <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", ...style }} />;
  }
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: accent ? t.accent : t.surfaceSub,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        color: accent ? t.onAccent : t.inkSecondary,
        fontWeight: 800,
        fontSize: 24,
        textAlign: "center",
        ...style,
      }}
    >
      {label}
    </div>
  );
};

export const FTDarkPill: React.FC<{
  text: string;
  t: ThemeTokens;
  progress: number;
  style?: React.CSSProperties;
}> = ({ text, t, progress, style }) => (
  <div
    style={{
      padding: "18px 34px",
      borderRadius: t.radiusPill,
      backgroundColor: t.surfaceDark,
      color: t.onAccent,
      fontSize: 34,
      fontWeight: 900,
      boxShadow: t.cardShadow,
      transform: `scale(${interpolate(progress, [0, 1], [0.85, 1])}) translateY(${interpolate(progress, [0, 1], [24, 0])}px)`,
      opacity: progress,
      textAlign: "center",
      ...style,
    }}
  >
    {text}
  </div>
);

export const FTWindow: React.FC<{
  title: string;
  t: ThemeTokens;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ title, t, children, style }) => (
  <div
    style={{
      backgroundColor: t.surface,
      borderRadius: t.radiusCard,
      border: `${t.borderWidth}px solid ${t.borderStrong}`,
      boxShadow: t.cardShadow,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      ...style,
    }}
  >
    <div
      style={{
        height: 46,
        backgroundColor: t.surfaceSub,
        borderBottom: `1px solid ${t.border}`,
        display: "flex",
        alignItems: "center",
        padding: "0 18px",
        gap: 8,
      }}
    >
      {t.windowDots.map((d, i) => (
        <span key={i} style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: d }} />
      ))}
      <span style={{ marginLeft: 10, fontFamily: FONT_MONO, fontSize: 18, color: t.inkMuted, fontWeight: 700 }}>{title}</span>
    </div>
    <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>{children}</div>
  </div>
);

export const FTBrushHighlight: React.FC<{
  text: string;
  progress: number;
  t: ThemeTokens;
  fontSize?: number;
}> = ({ text, progress, t, fontSize = 36 }) => (
  <span style={{ position: "relative", display: "inline-block", padding: "2px 10px", fontWeight: 900, fontSize }}>
    <span
      style={{
        position: "absolute",
        inset: "4px 0",
        backgroundColor: t.highlight,
        borderRadius: 8,
        transformOrigin: "left center",
        transform: `scaleX(${Math.max(0, Math.min(1, progress))})`,
        zIndex: 0,
      }}
    />
    <span style={{ position: "relative", zIndex: 1, color: progress > 0.35 ? t.onHighlight : t.ink }}>{text}</span>
  </span>
);

export const useCueSpring = (frame: number, fps: number, startFrame: number, damping = 14, stiffness = 130) =>
  spring({ frame: Math.max(0, frame - startFrame), fps, config: { damping, stiffness } });
