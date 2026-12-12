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
  theme: ThemeIdSchema.default("jack_purple"),
  transparentBg: z.boolean().default(true),
};

// A38 (原 RB39): TextPressure 字重字宽呼吸挤压动态字
export const RB39TextPressureSchema = z.object({
  ...Base,
  transparentBg: z.boolean().default(true),
  word: z.string().default("IMPACT"),
  chinese: z.string().default("三秒引爆强痛点"),
});
export const RB39TextPressure: React.FC<z.infer<typeof RB39TextPressureSchema>> = ({
  theme,
  transparentBg,
  word,
  chinese,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const focus = (frame * 0.14) % word.length;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_MONO,
        opacity: exit,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
        {word.split("").map((ch, i) => {
          const d = Math.abs(i - focus);
          const sy = Math.max(0.85, 1.55 - d * 0.35);
          return (
            <span
              key={i}
              style={{
                fontSize: 164,
                fontWeight: 900,
                color: d < 0.7 ? t.accent : "#FFFFFF",
                transform: `scaleY(${sy})`,
                display: "inline-block",
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 46,
          fontFamily: FONT_DISPLAY,
          fontSize: 52,
          fontWeight: 900,
          color: "#FFFFFF",
        }}
      >
        {chinese}
      </div>
    </AbsoluteFill>
  );
};

// A39 (原 RB53): StaggeredMenu 斜切色块幕布拉出全屏大纲
export const RB53StaggeredMenuSchema = z.object({
  ...Base,
  transparentBg: z.boolean().default(false),
  items: z.array(z.string()).default(["01 / 打破信息差", "02 / 锁死决策人", "03 / 合规拿大单"]),
});
export const RB53StaggeredMenu: React.FC<z.infer<typeof RB53StaggeredMenuSchema>> = ({
  theme,
  transparentBg,
  items,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const wipe = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
        opacity: exit,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: t.accent,
          transform: `translateX(${interpolate(wipe, [0, 1], [-1200, 0])}px) skewX(-6deg)`,
        }}
      />
      <AbsoluteFill style={{ justifyContent: "center", padding: "0 96px", gap: 44 }}>
        {items.map((it, i) => {
          const sp = spring({
            frame: frame - (12 + i * 9),
            fps,
            config: { damping: 14, stiffness: 140 },
          });
          return (
            <div
              key={i}
              style={{
                fontSize: 72,
                fontWeight: 900,
                color: "#FFFFFF",
                transform: `translateX(${interpolate(sp, [0, 1], [-120, 0])}px)`,
                opacity: sp,
              }}
            >
              {it}
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// A40 (原 RB54): ClickSpark 卡点星火四溅爆炸高光
export const RB54ClickSparkBurstSchema = z.object({
  ...Base,
  transparentBg: z.boolean().default(true),
  word: z.string().default("瞬间引爆"),
});
export const RB54ClickSparkBurst: React.FC<z.infer<typeof RB54ClickSparkBurstSchema>> = ({
  theme,
  transparentBg,
  word,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame: frame - 6, fps, config: { damping: 10, stiffness: 180 } });
  const sparkP = interpolate(frame, [6, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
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
        opacity: exit,
      }}
    >
      {Array.from({ length: 16 }, (_, i) => {
        const ang = (i / 16) * Math.PI * 2;
        const r = 120 + sparkP * 360;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 540 + Math.cos(ang) * r,
              top: 960 + Math.sin(ang) * r,
              width: 44 * (1 - sparkP * 0.6),
              height: 7,
              borderRadius: 99,
              backgroundColor: i % 2 === 0 ? t.accent : "#FFFFFF",
              transform: `rotate(${(ang * 180) / Math.PI}deg)`,
              opacity: 1 - sparkP,
            }}
          />
        );
      })}
      <div style={{ fontSize: 136, fontWeight: 900, color: "#FFFFFF", transform: `scale(${pop})` }}>
        {word}
      </div>
    </AbsoluteFill>
  );
};
