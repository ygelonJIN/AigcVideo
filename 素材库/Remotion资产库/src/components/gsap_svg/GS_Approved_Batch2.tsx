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
  theme: ThemeIdSchema.default("jingpin"),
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
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, fontFamily: FONT_DISPLAY, opacity: transparentBg ? exit : 1 }}>
      <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%", filter: "drop-shadow(0 8px 22px rgba(0,0,0,0.85))" }}>
        <path d="M 60 1440 L 240 1390 L 420 1410 L 620 1280 L 800 1190 L 940 1040" fill="none" stroke={t.accent} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1150" strokeDashoffset={1150 * (1 - draw)} />
        {frame >= 30 && (
          <g opacity={pop}>
            <circle cx="940" cy="1040" r="20" fill="#FFFFFF" />
            <circle cx="940" cy="1040" r="42" fill="none" stroke={t.accent} strokeWidth="5" />
          </g>
        )}
      </svg>
      <div style={{ position: "absolute", right: 110, top: 940, fontFamily: FONT_MONO, fontSize: 54, fontWeight: 900, color: "#FFFFFF", textShadow: "0 6px 24px rgba(0,0,0,0.95)", opacity: pop, transform: `scale(${0.8 + pop * 0.2})` }}>{peakLabel}</div>
    </AbsoluteFill>
  );
};
