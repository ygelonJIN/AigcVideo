import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import {
  FONT_DISPLAY,
  FONT_MONO,
  THEMES,
  ThemeId,
  ThemeIdSchema,
  ThemeTokens,
} from "../../themes/tokens";

export const ovBaseProps = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
};

export const OV_TEXT_SHADOW =
  "0 6px 24px rgba(0, 0, 0, 0.72), 0 2px 6px rgba(0, 0, 0, 0.55)";

export const OVStage: React.FC<{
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
      {children}
    </AbsoluteFill>
  );
};

export const ovCardStyle = (t: ThemeTokens): React.CSSProperties => ({
  backgroundColor: t.surface,
  border: `${t.borderWidth}px solid ${t.borderStrong}`,
  borderRadius: t.radiusCard,
  boxShadow: t.cardShadow,
  color: t.ink,
});

export const ovAccentFg = (t: ThemeTokens): string => t.onAccent;

export const OVHeader: React.FC<{
  kicker: string;
  title: string;
  t: ThemeTokens;
  delay?: number;
}> = ({ kicker, title, t, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 16, stiffness: 130 } });
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 12,
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [24, 0])}px)`,
      }}
    >
      <div
        style={{
          padding: "7px 20px",
          borderRadius: t.radiusPill,
          backgroundColor: t.accent,
          color: ovAccentFg(t),
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: 2,
          fontFamily: FONT_MONO,
        }}
      >
        {kicker}
      </div>
      <div
        style={{
          fontSize: 52,
          fontWeight: 900,
          color: t.isDark ? "#FFFFFF" : t.ink,
          textShadow: t.isDark ? OV_TEXT_SHADOW : "none",
          maxWidth: 900,
          lineHeight: 1.18,
        }}
      >
        {title}
      </div>
    </div>
  );
};

export { FONT_DISPLAY, FONT_MONO, THEMES };
export type { ThemeTokens, ThemeId };
