import React from "react";
import {
  AbsoluteFill,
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
  ThemeIdSchema,
} from "../../themes/tokens";

const BaseOverlayEditorial = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
};

// A65 (GS72): FloatSparklineRibbon 纯透明悬浮折线直接横穿画面中下部 + 末端光点峰值
export const GS72FloatSparklineRibbonSchema = z.object({
  ...BaseOverlayEditorial,
  peakLabel: z.string().default("净利 +310%"),
});
export const GS72FloatSparklineRibbon: React.FC<z.infer<typeof GS72FloatSparklineRibbonSchema>> = ({
  theme,
  transparentBg,
  peakLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const draw = spring({ frame: frame - 4, fps, config: { damping: 18, stiffness: 65 } });
  const pop = spring({ frame: frame - 30, fps, config: { damping: 12, stiffness: 150 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, opacity: transparentBg ? exit : 1 }}>
      <div style={{ position: "relative", width: 820, height: 340 }}>
        <svg viewBox="0 0 820 340" style={{ width: "100%", height: "100%", overflow: "visible", filter: "drop-shadow(0 8px 22px rgba(0,0,0,0.85))" }}>
          <path d="M 40 280 L 180 235 L 330 250 L 500 155 L 650 110 L 760 40" fill="none" stroke={t.accent} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="960" strokeDashoffset={960 * (1 - draw)} />
          {frame >= 26 && (
            <g opacity={pop}>
              <circle cx="760" cy="40" r="18" fill="#FFFFFF" />
              <circle cx="760" cy="40" r="38" fill="none" stroke={t.accent} strokeWidth="6" />
            </g>
          )}
        </svg>
        <div
          style={{
            position: "absolute",
            right: 24,
            top: -28,
            padding: "10px 24px",
            borderRadius: t.radiusPill,
            backgroundColor: t.accent,
            fontFamily: FONT_MONO,
            fontSize: 44,
            fontWeight: 900,
            color: "#FFFFFF",
            boxShadow: "0 12px 32px rgba(0,0,0,0.45)",
            opacity: pop,
            transform: `scale(${0.8 + pop * 0.2})`,
          }}
        >
          {peakLabel}
        </div>
      </div>
    </AbsoluteFill>
  );
};
