import React from "react";
import {
  AbsoluteFill,
  interpolate,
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

export const M07ScrollVelocityBannerSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  lineTop: z.string().default("直连采购 · 拒绝盲发 · 精准变现 · "),
  lineMid: z.string().default("DIRECT BUYER · ZERO MIDDLEMAN · "),
  lineBot: z.string().default("合规出海 · 拿大柜订单 · 高客单成交 · "),
});

export type M07ScrollVelocityBannerProps = z.infer<typeof M07ScrollVelocityBannerSchema>;

export const M07ScrollVelocityBanner: React.FC<M07ScrollVelocityBannerProps> = ({
  theme,
  transparentBg,
  lineTop,
  lineMid,
  lineBot,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = THEMES[theme];

  const fadeIn = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 高速错向飞驰文字带（MagicUI scroll-based-velocity）
  const x1 = -((frame * 22) % 1400);
  const x2 = -1400 + ((frame * 26) % 1400);
  const x3 = -((frame * 18) % 1400);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
        opacity: transparentBg ? fadeIn * fadeOut : fadeIn,
      }}
    >
      <div
        style={{
          width: 2400,
          display: "flex",
          flexDirection: "column",
          gap: 28,
          transform: "rotate(-7deg)",
        }}
      >
        {/* 上带：镂空描边大字 */}
        <div
          style={{
            display: "flex",
            whiteSpace: "nowrap",
            transform: `translateX(${x1}px)`,
            fontSize: 128,
            fontWeight: 900,
            color: "transparent",
            WebkitTextStroke: `3px ${t.borderStrong}`,
          }}
        >
          {lineTop.repeat(4)}
        </div>

        {/* 中带：实心主色高光冲击条 */}
        <div
          style={{
            backgroundColor: t.accent,
            padding: "22px 0",
            boxShadow: `0 0 80px ${t.accentGlow}`,
          }}
        >
          <div
            style={{
              display: "flex",
              whiteSpace: "nowrap",
              transform: `translateX(${x2}px)`,
              fontFamily: FONT_MONO,
              fontSize: 112,
              fontWeight: 900,
              color: t.isDark ? "#FFFFFF" : t.ink,
              letterSpacing: "0.04em",
            }}
          >
            {lineMid.repeat(4)}
          </div>
        </div>

        {/* 下带：纯白大字 */}
        <div
          style={{
            display: "flex",
            whiteSpace: "nowrap",
            transform: `translateX(${x3}px)`,
            fontSize: 128,
            fontWeight: 900,
            color: t.isDark ? "#FFFFFF" : t.ink,
          }}
        >
          {lineBot.repeat(4)}
        </div>
      </div>
    </AbsoluteFill>
  );
};
