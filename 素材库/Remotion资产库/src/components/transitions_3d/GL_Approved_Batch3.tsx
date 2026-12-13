import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";

const outerTitleStyle: React.CSSProperties = {
  color: "#F8FAFC",
  textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)",
  fontFamily: FONT_DISPLAY,
};
const outerSubStyle: React.CSSProperties = {
  color: "#F8FAFC",
  textShadow: "0 3px 14px rgba(0, 0, 0, 0.85)",
  fontFamily: FONT_MONO,
};

// A92 <- GL114LiquidFillLevel
export const GL114LiquidFillLevelSchema = z.object({
  title: z.string().default("交付蓄水池充盈度"),
  percent: z.number().default(92),
  caption: z.string().default("全年续约现金流已锁定"),
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(true),
});

export const GL114LiquidFillLevel: React.FC<z.infer<typeof GL114LiquidFillLevelSchema>> = ({
  title,
  percent,
  caption,
  theme,
  transparentBg,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame, fps, config: { damping: 14, stiffness: 85 } });
  const fillPct = percent * p;

  return (
    <AbsoluteFill
      style={{
        background: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ position: "absolute", top: 185, textAlign: "center", opacity: p }}>
        <div style={{ ...outerSubStyle, fontSize: 22, letterSpacing: 4 }}>LIQUID CAPACITY</div>
        <div style={{ ...outerTitleStyle, fontSize: 48, fontWeight: 800, marginTop: 8 }}>{title}</div>
      </div>
      <div
        style={{
          marginTop: 70,
          width: 480,
          height: 540,
          borderRadius: t.radiusCard,
          background: t.surface,
          border: `4px solid ${t.borderStrong}`,
          boxShadow: t.cardShadow,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: `${fillPct}%`,
            background: `linear-gradient(180deg, ${t.accent}CC, ${t.accentSecondary})`,
          }}
        />
        <div style={{ position: "relative", fontFamily: FONT_DISPLAY, fontSize: 98, fontWeight: 900, color: "#FFFFFF" }}>
          {Math.round(fillPct)}%
        </div>
        <div
          style={{
            position: "relative",
            fontFamily: FONT_DISPLAY,
            fontSize: 26,
            fontWeight: 700,
            color: "#F8FAFC",
            marginTop: 10,
          }}
        >
          {caption}
        </div>
      </div>
    </AbsoluteFill>
  );
};
