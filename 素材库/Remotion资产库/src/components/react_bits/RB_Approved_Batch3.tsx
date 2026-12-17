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

// A42 (原 RB67): FerrofluidCore 磁流体黑科技脉动核心
export const RB67FerrofluidCoreSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  coreNum: z.string().default("10×"),
  label: z.string().default("商业杠杆放大倍数"),
});

export const RB67FerrofluidCore: React.FC<z.infer<typeof RB67FerrofluidCoreSchema>> = ({
  theme,
  transparentBg,
  coreNum,
  label,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 140 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const r1 = 42 + Math.sin(frame * 0.14) * 14;
  const r2 = 58 - Math.sin(frame * 0.14) * 14;
  const r3 = 48 + Math.cos(frame * 0.12) * 16;
  const r4 = 52 - Math.cos(frame * 0.12) * 16;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        opacity: (transparentBg ? exit : 1) * pop,
      }}
    >
      <div
        style={{
          width: 480,
          height: 480,
          borderRadius: `${r1}% ${r2}% ${r3}% ${r4}% / ${r4}% ${r3}% ${r2}% ${r1}%`,
          background: `radial-gradient(circle at 32% 28%, ${t.accentSecondary}, ${t.accent} 55%, ${t.bgCanvas} 100%)`,
          boxShadow: t.showGlow && !transparentBg ? `0 0 90px ${t.accentGlow}` : t.cardShadow,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${pop}) rotate(${frame * 1.2}deg)`,
        }}
      >
        <div style={{ transform: `rotate(${-frame * 1.2}deg)`, textAlign: "center" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 152, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>
            {coreNum}
          </div>
        </div>
      </div>
      <div style={{ marginTop: 48, fontSize: 48, fontWeight: 900, color: "#FFFFFF", textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}>{label}</div>
    </AbsoluteFill>
  );
};
