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

export const BaseDark = {
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
};

export const BaseJack = {
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
};

export const BaseEditorial = {
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
};

/** 卡片外悬空文字样式：严禁随 t.ink 变黑，永远 #FFFFFF / #F8FAFC 配投影 */
export const outerTitleStyle: React.CSSProperties = {
  color: "#FFFFFF",
  textShadow: "0 4px 20px rgba(0, 0, 0, 0.85)",
  fontFamily: FONT_DISPLAY,
  fontWeight: 900,
  letterSpacing: -0.5,
};

export const outerSubStyle: React.CSSProperties = {
  color: "#F8FAFC",
  textShadow: "0 3px 14px rgba(0, 0, 0, 0.85)",
  fontFamily: FONT_MONO,
  fontWeight: 700,
  letterSpacing: 3,
};

export const useStageAnim = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return { frame, fps, durationInFrames, enter, exit };
};

export const DuStage: React.FC<{
  theme: ThemeId;
  transparentBg: boolean;
  eyebrow?: string;
  title?: string;
  children: React.ReactNode;
}> = ({ theme, transparentBg, eyebrow, title, children }) => {
  const t = THEMES[theme];
  const { enter, exit } = useStageAnim();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        padding: "0 56px",
        opacity: transparentBg ? exit : 1,
        overflow: "hidden",
      }}
    >
      {!transparentBg && t.showGrid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${t.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${t.gridColor} 1px, transparent 1px)`,
            backgroundSize: "54px 54px",
            opacity: 0.9,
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
            filter: "blur(56px)",
            opacity: 0.55,
            pointerEvents: "none",
          }}
        />
      )}
      {!transparentBg && (
        <AbsoluteFill
          style={{
            backgroundImage: NOISE_DATA_URI,
            opacity: 0.04,
            pointerEvents: "none",
          }}
        />
      )}

      {(eyebrow || title) && (
        <div
          style={{
            marginBottom: 34,
            textAlign: "center",
            transform: `translateY(${interpolate(enter, [0, 1], [-22, 0])}px)`,
            opacity: enter,
            zIndex: 2,
          }}
        >
          {eyebrow && (
            <div style={{ ...outerSubStyle, fontSize: 20, opacity: 0.92, marginBottom: 10 }}>
              {eyebrow}
            </div>
          )}
          {title && (
            <div style={{ ...outerTitleStyle, fontSize: 48, lineHeight: 1.2 }}>
              {title}
            </div>
          )}
        </div>
      )}

      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
          zIndex: 2,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

export const cardShell = (t: ThemeTokens, extra?: React.CSSProperties): React.CSSProperties => ({
  backgroundColor: t.surface,
  border: `${t.borderWidth}px solid ${t.borderStrong}`,
  borderRadius: t.radiusCard,
  boxShadow: t.cardShadow,
  color: t.ink,
  ...extra,
});

export const innerShell = (t: ThemeTokens, extra?: React.CSSProperties): React.CSSProperties => ({
  backgroundColor: t.surfaceSub,
  border: `${t.borderWidth}px solid ${t.border}`,
  borderRadius: t.radiusInner,
  color: t.ink,
  ...extra,
});

export const pillStyle = (
  t: ThemeTokens,
  bg?: string,
  color?: string
): React.CSSProperties => ({
  borderRadius: t.radiusPill,
  backgroundColor: bg ?? t.accent,
  color: color ?? "#FFFFFF",
  fontFamily: FONT_MONO,
  fontWeight: 800,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
});
