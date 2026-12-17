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

const Base = {
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
};

// A32 (原 RB02): SplitFlapText 机场航班机械翻牌字
export const RB02SplitFlapTextSchema = z.object({
  ...Base,
  label: z.string().default("TARGET LOCKED // BOARDING"),
  word: z.string().default("87.4%"),
  sub: z.string().default("精准采购直连触达率"),
});
export const RB02SplitFlapText: React.FC<z.infer<typeof RB02SplitFlapTextSchema>> = ({
  theme,
  transparentBg,
  label,
  word,
  sub,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 145 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pool = "0123456789.%+$ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_MONO,
        opacity: (transparentBg ? exit : 1) * pop,
      }}
    >
      <div
        style={{
          fontSize: 26,
          fontWeight: 900,
          letterSpacing: "0.22em",
          color: t.accentSecondary,
          textShadow: "0 4px 16px rgba(0,0,0,0.85)",
          marginBottom: 30,
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        {word.split("").map((ch, i) => {
          const stopF = 18 + i * 7;
          const locked = frame >= stopF;
          const display = locked ? ch : pool[(frame * 3 + i * 7) % pool.length];
          const flipDeg = locked ? 0 : ((frame * 45) % 90) - 45;
          return (
            <div
              key={i}
              style={{
                position: "relative",
                width: 148,
                height: 210,
                borderRadius: t.radiusInner,
                backgroundColor: t.surfaceDark,
                border: `${t.borderWidth}px solid ${locked ? t.accent : t.border}`,
                boxShadow: t.cardShadow,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 124,
                fontWeight: 900,
                color: locked ? "#FFFFFF" : t.inkMuted,
                transform: `rotateX(${flipDeg}deg)`,
              }}
            >
              {display}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: "50%",
                  height: 3,
                  backgroundColor: t.bgCanvas,
                }}
              />
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 42,
          fontFamily: FONT_DISPLAY,
          fontSize: 42,
          fontWeight: 900,
          color: "#FFFFFF",
          textShadow: "0 4px 18px rgba(0,0,0,0.85)",
        }}
      >
        {sub}
      </div>
    </AbsoluteFill>
  );
};

// A33 (原 RB12): BounceCards 扇形弹性弹开卡片组
export const RB12BounceCardsSchema = z.object({
  ...Base,
  heading: z.string().default("3 大核心交付能力"),
  cards: z
    .array(z.object({ tag: z.string(), title: z.string() }))
    .default([
      { tag: "商业化", title: "高客单定价" },
      { tag: "企业化", title: "标准交付SOP" },
      { tag: "合规化", title: "财税法兜底" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});
export const RB12BounceCards: React.FC<z.infer<typeof RB12BounceCardsSchema>> = ({
  theme,
  transparentBg,
  heading,
  cards,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        opacity: transparentBg ? exit : 1,
      }}
    >
      <div style={{ position: "absolute", top: 320, fontSize: 56, fontWeight: 900, color: "#FFFFFF" }}>
        {heading}
      </div>
      <div
        style={{
          position: "relative",
          width: 960,
          height: 500,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {cards.map((c, i) => {
          const sp = spring({ frame: frame - (cueFrames?.[i] ?? (i * 8)), fps, config: { damping: 11, stiffness: 140 } });
          const pos = i - (cards.length - 1) / 2;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                width: 320,
                height: 420,
                borderRadius: t.radiusCard,
                backgroundColor: i === 1 ? t.accent : t.surface,
                border: `${t.borderWidth}px solid ${t.borderStrong}`,
                boxShadow: t.cardShadow,
                padding: "36px 28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transform: `translateX(${pos * 270 * sp}px) rotate(${pos * 12 * sp}deg) scale(${sp})`,
                zIndex: i === 1 ? 5 : 2,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: 900,
                  color: i === 1 ? "#FFF" : t.accent,
                }}
              >
                {c.tag}
              </span>
              <span
                style={{
                  fontSize: 42,
                  fontWeight: 900,
                  color: i === 1 ? "#FFF" : t.ink,
                  lineHeight: 1.25,
                }}
              >
                {c.title}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// A34 (原 RB17): Counter 机械滚轮大数字计数器
export const RB17MechanicalCounterSchema = z.object({
  ...Base,
  targetNum: z.number().int().default(733),
  label: z.string().default("封开发信石沉大海 · 不如 1 条直连"),
});
export const RB17MechanicalCounter: React.FC<z.infer<typeof RB17MechanicalCounterSchema>> = ({
  theme,
  transparentBg,
  targetNum,
  label,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const sp = spring({ frame, fps, config: { damping: 24, stiffness: 65 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const val = Math.round(interpolate(sp, [0, 1], [0, targetNum]));
  const digits = String(val).padStart(String(targetNum).length, "0").split("");
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_MONO,
        opacity: transparentBg ? exit : 1,
      }}
    >
      <div style={{ display: "flex", gap: 18 }}>
        {digits.map((d, i) => (
          <div
            key={i}
            style={{
              width: 170,
              height: 240,
              borderRadius: t.radiusCard,
              backgroundColor: t.surface,
              border: `${t.borderWidth}px solid ${t.accent}`,
              boxShadow: t.cardShadow,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 152,
              fontWeight: 900,
              color: t.ink,
            }}
          >
            {d}
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 46,
          fontFamily: FONT_DISPLAY,
          fontSize: 42,
          fontWeight: 900,
          color: "#FFFFFF",
          textAlign: "center",
          padding: "0 72px",
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};
