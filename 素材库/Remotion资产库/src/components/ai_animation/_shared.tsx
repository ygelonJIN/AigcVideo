import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_DISPLAY, NOISE_DATA_URI, THEMES, ThemeId, ThemeTokens } from "../../themes/tokens";

export const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

export const useExitOpacity = (fadeFrames = 10) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return interpolate(frame, [durationInFrames - fadeFrames, durationInFrames], [1, 0], clamp);
};

export const StageShell: React.FC<{
  theme: ThemeId;
  transparentBg: boolean;
  children: React.ReactNode;
  style?: React.CSSProperties;
  grid?: boolean;
  radialGlow?: boolean;
}> = ({ theme, transparentBg, children, style, grid = false, radialGlow = true }) => {
  const t: ThemeTokens = THEMES[theme];
  const exit = useExitOpacity(10);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        fontFamily: FONT_DISPLAY,
        color: t.ink,
        overflow: "hidden",
        opacity: transparentBg ? exit : 1,
        ...style,
      }}
    >
      {!transparentBg && radialGlow && t.showGlow && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 50% 24%, ${t.accentGlow} 0%, transparent 56%)`,
            opacity: 0.45,
            pointerEvents: "none",
          }}
        />
      )}
      {!transparentBg && grid && t.showGrid && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `linear-gradient(to right, ${t.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${t.gridColor} 1px, transparent 1px)`,
            backgroundSize: "54px 54px",
            pointerEvents: "none",
          }}
        />
      )}
      {!transparentBg && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: NOISE_DATA_URI,
            opacity: 0.05,
            pointerEvents: "none",
          }}
        />
      )}
      {children}
    </AbsoluteFill>
  );
};
