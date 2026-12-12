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

export const MagicKineticTextSlamSchema = z.object({
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(true),
  topTag: z.string().default("STOP BLIND COLD EMAILING"),
  lines: z.array(z.string()).default(["别再盲发开发信", "3步直连", "海外采购本人"]),
  accentLineIndex: z.number().int().min(0).max(2).default(2),
});

export type MagicKineticTextSlamProps = z.infer<typeof MagicKineticTextSlamSchema>;

export const MagicKineticTextSlam: React.FC<MagicKineticTextSlamProps> = ({
  theme,
  transparentBg,
  topTag,
  lines,
  accentLineIndex,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];

  const exit = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 透视科技网格滚动（MagicUI retro-grid）
  const gridOffset = (frame * 4) % 80;
  // 极光色相流动（MagicUI aurora-text）
  const bgPos = (frame * 3) % 200;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        perspective: 1200,
        overflow: "hidden",
        opacity: exit,
      }}
    >
      {/* 透视地面 Retro Grid */}
      {!transparentBg && (
        <div
          style={{
            position: "absolute",
            left: -400,
            right: -400,
            bottom: -140,
            height: 920,
            transform: "rotateX(68deg)",
            backgroundImage: `
              linear-gradient(to right, ${t.gridColor} 2px, transparent 2px),
              linear-gradient(to bottom, ${t.gridColor} 2px, transparent 2px)
            `,
            backgroundSize: "80px 80px",
            backgroundPosition: `0 ${gridOffset}px`,
            maskImage: "linear-gradient(to top, rgba(0,0,0,0.85) 20%, transparent 100%)",
          }}
        />
      )}

      {/* 顶部标签 */}
      <div
        style={{
          fontFamily: FONT_MONO,
          fontSize: 22,
          fontWeight: 800,
          letterSpacing: "0.24em",
          color: t.accentSecondary,
          marginBottom: 42,
        }}
      >
        {topTag}
      </div>

      {/* 3D 逐行翻转砸入大字（MagicUI text-3d-flip + aurora-text） */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          padding: "0 60px",
        }}
      >
        {lines.map((line, idx) => {
          const sp = spring({
            frame: frame - idx * 8,
            fps,
            config: { damping: 12, stiffness: 160, mass: 0.8 },
          });
          const rotX = interpolate(sp, [0, 1], [-85, 0]);
          const ty = interpolate(sp, [0, 1], [60, 0]);
          const isAccent = idx === accentLineIndex;

          return (
            <div
              key={idx}
              style={{
                fontSize: isAccent ? 124 : 96,
                fontWeight: 900,
                lineHeight: 1.12,
                letterSpacing: "-0.03em",
                opacity: sp,
                transform: `translateY(${ty}px) rotateX(${rotX}deg) scale(${interpolate(sp, [0, 1], [0.85, 1])})`,
                transformOrigin: "center bottom",
                ...(isAccent
                  ? {
                      backgroundImage: `linear-gradient(120deg, ${t.accent} 0%, ${t.accentSecondary} 45%, #FFFFFF 70%, ${t.accent} 100%)`,
                      backgroundSize: "200% auto",
                      backgroundPosition: `${bgPos}% center`,
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      filter: `drop-shadow(0 14px 40px ${t.accentGlow})`,
                    }
                  : {
                      color: "#FFFFFF",
                      textShadow: "0 14px 36px rgba(0,0,0,0.65)",
                    }),
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
