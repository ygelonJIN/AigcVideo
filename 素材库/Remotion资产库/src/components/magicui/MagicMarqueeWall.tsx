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

export const MagicMarqueeWallSchema = z.object({
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(false),
  eyebrow: z.string().default("REAL CLIENT RESULTS"),
  heading: z.string().default("30+ 行业老板正在用这套打法"),
  row1: z
    .array(z.object({ title: z.string(), tag: z.string(), stat: z.string() }))
    .default([
      { title: "山东五金切割片厂", tag: "中东建材", stat: "首周拿 11 条询盘" },
      { title: "义乌饰品供应链", tag: "欧美买手", stat: "跳过中间商直供" },
      { title: "佛山照明外贸", tag: "南美工程商", stat: "回复率翻 18 倍" },
      { title: "宁波汽配工厂", tag: "北美汽修链", stat: "首月签 2 个大柜" },
    ]),
  row2: z
    .array(z.object({ title: z.string(), tag: z.string(), stat: z.string() }))
    .default([
      { title: "米其林主厨IP", tag: "私房预制", stat: "单月回款 46W" },
      { title: "深圳储能模组厂", tag: "欧洲代理", stat: "直连 24 位采购总监" },
      { title: "温州鞋服工厂", tag: "东南亚连锁", stat: "告别广交会盲等" },
      { title: "苏州精密机加工", tag: "德国工业", stat: "锁定 8 家核心买方" },
    ]),
});

export type MagicMarqueeWallProps = z.infer<typeof MagicMarqueeWallSchema>;

export const MagicMarqueeWall: React.FC<MagicMarqueeWallProps> = ({
  theme,
  transparentBg,
  eyebrow,
  heading,
  row1,
  row2,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const exit = interpolate(
    frame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 错向平滑滚动（MagicUI marquee）
  const shift1 = -((frame * 6) % 1680);
  const shift2 = -1680 + ((frame * 5.2) % 1680);

  const renderCard = (
    c: { title: string; tag: string; stat: string },
    key: string
  ) => (
    <div
      key={key}
      style={{
        width: 396,
        flexShrink: 0,
        borderRadius: t.radiusCard,
        backgroundColor: t.surface,
        border: `1.5px solid ${t.borderStrong}`,
        boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
        padding: "28px 28px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 28, fontWeight: 900, color: t.ink }}>{c.title}</span>
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 800,
            color: t.accent,
            backgroundColor: t.surfaceSub,
            padding: "4px 12px",
            borderRadius: t.radiusPill,
          }}
        >
          {c.tag}
        </span>
      </div>
      <div style={{ fontSize: 30, fontWeight: 900, color: t.success }}>
        {c.stat}
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
        opacity: enter * exit,
      }}
    >
      {/* 顶标题 */}
      <div
        style={{
          position: "absolute",
          top: 280,
          left: 64,
          right: 64,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "0.22em",
            color: t.accentSecondary,
            marginBottom: 14,
          }}
        >
          {eyebrow}
        </div>
        <div style={{ fontSize: 54, fontWeight: 900, color: "#FFFFFF" }}>
          {heading}
        </div>
      </div>

      {/* 3D 微倾双行错向无限滚屏 */}
      <div
        style={{
          width: 1500,
          display: "flex",
          flexDirection: "column",
          gap: 28,
          transform: "rotate(-4deg) translateY(80px)",
          maskImage:
            "linear-gradient(to right, transparent 5%, black 20%, black 80%, transparent 95%)",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 24,
            transform: `translateX(${shift1}px)`,
          }}
        >
          {[...row1, ...row1].map((c, i) => renderCard(c, `r1-${i}`))}
        </div>
        <div
          style={{
            display: "flex",
            gap: 24,
            transform: `translateX(${shift2}px)`,
          }}
        >
          {[...row2, ...row2].map((c, i) => renderCard(c, `r2-${i}`))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
