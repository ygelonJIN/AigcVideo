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

const BaseProps = {
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(true),
};

// A07 (原 M15): 海外社媒/推特真实动态证明卡 (tweet-card.tsx)
export const MagicTweetCardProofSchema = z.object({
  ...BaseProps,
  author: z.string().default("Marcus Vance"),
  handle: z.string().default("@marcus_sourcing · 迪拜采购总监"),
  content: z
    .string()
    .default(
      "Just closed a 12-container order directly with a Shandong factory via WhatsApp. Zero trading company markup."
    ),
  likes: z.string().default("2.4K"),
});
export const MagicTweetCardProof: React.FC<z.infer<typeof MagicTweetCardProofSchema>> = ({
  theme,
  transparentBg,
  author,
  handle,
  content,
  likes,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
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
        opacity: pop * exit,
      }}
    >
      <div
        style={{
          width: 900,
          borderRadius: t.radiusCard,
          backgroundColor: t.surface,
          border: `1.5px solid ${t.borderStrong}`,
          boxShadow: "0 36px 90px rgba(0,0,0,0.6)",
          padding: "44px 44px",
          transform: `translateY(${interpolate(pop, [0, 1], [60, 0])}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 28 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${t.accent}, ${t.accentSecondary})`,
              color: "#FFF",
              fontSize: 32,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            M
          </div>
          <div>
            <div style={{ fontSize: 32, fontWeight: 900, color: t.ink }}>
              {author} <span style={{ color: t.accentSecondary }}>✓</span>
            </div>
            <div style={{ fontSize: 22, color: t.inkMuted, fontWeight: 700 }}>{handle}</div>
          </div>
        </div>
        <div style={{ fontSize: 34, lineHeight: 1.5, fontWeight: 700, color: t.ink }}>{content}</div>
        <div
          style={{
            marginTop: 32,
            paddingTop: 22,
            borderTop: `1px solid ${t.border}`,
            display: "flex",
            gap: 42,
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 800,
            color: t.inkMuted,
          }}
        >
          <span>♥ {likes}</span>
          <span>↻ 486</span>
          <span>VERIFIED BUYER</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A08 (原 M17): 高能 Emoji/图标喷泉爆发 (cool-mode.tsx)
export const MagicCoolModeEmojiBurstSchema = z.object({
  ...BaseProps,
  transparentBg: z.boolean().default(true),
  centerText: z.string().default("首月爆单 +180%"),
  emojis: z.array(z.string()).default(["🔥", "💰", "🚀", "📈", "⚡", "🎯"]),
});
export const MagicCoolModeEmojiBurst: React.FC<z.infer<typeof MagicCoolModeEmojiBurstSchema>> = ({
  theme,
  transparentBg,
  centerText,
  emojis,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const particles = Array.from({ length: 24 }, (_, i) => {
    const a = ((i * 137.5) % 360) * (Math.PI / 180);
    const spd = 280 + ((i * 59) % 340);
    return {
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 260,
      emoji: emojis[i % emojis.length],
      size: 48 + (i % 3) * 18,
    };
  });
  const dt = Math.max(0, (frame - 4) / fps);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
        opacity: transparentBg ? exit : 1,
      }}
    >
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 540 + p.vx * dt,
            top: 960 + p.vy * dt + 480 * dt * dt,
            fontSize: p.size,
            opacity: interpolate(dt, [0, 1.3, 2.0], [1, 1, 0], { extrapolateRight: "clamp" }),
          }}
        >
          {p.emoji}
        </div>
      ))}
      <div
        style={{
          padding: "32px 54px",
          borderRadius: t.radiusCard,
          backgroundColor: t.accent,
          color: "#FFF",
          fontSize: 66,
          fontWeight: 900,
          boxShadow: `0 24px 80px ${t.accentGlow}`,
          transform: `scale(${pop})`,
        }}
      >
        {centerText}
      </div>
    </AbsoluteFill>
  );
};

// A10 (原 M22): 字形矩阵解码大字 (glyph-matrix.tsx)
export const MagicGlyphMatrixDecodeSchema = z.object({
  ...BaseProps,
  transparentBg: z.boolean().default(true),
  secretCode: z.string().default("DECISION MAKER"),
  chineseTitle: z.string().default("穿透锁定采购负责人"),
});
export const MagicGlyphMatrixDecode: React.FC<z.infer<typeof MagicGlyphMatrixDecodeSchema>> = ({
  theme,
  transparentBg,
  secretCode,
  chineseTitle,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glyphs = "01XZ#$@&%*";
  const reveal = Math.floor(
    interpolate(frame, [0, 42], [0, secretCode.length], { extrapolateRight: "clamp" })
  );
  const decoded = secretCode
    .split("")
    .map((ch, i) => (i < reveal || ch === " " ? ch : glyphs[(frame + i * 5) % glyphs.length]))
    .join("");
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
      <div
        style={{
          fontSize: 72,
          fontWeight: 900,
          color: t.success,
          letterSpacing: "0.12em",
          textShadow: `0 0 36px ${t.success}66`,
        }}
      >
        {decoded}
      </div>
      <div
        style={{
          marginTop: 28,
          fontFamily: FONT_DISPLAY,
          fontSize: 56,
          fontWeight: 900,
          color: "#FFFFFF",
        }}
      >
        {chineseTitle}
      </div>
    </AbsoluteFill>
  );
};

// A11 (原 M23): 景深视频播放弹窗 (hero-video-dialog.tsx)
export const MagicHeroVideoDialogSchema = z.object({
  ...BaseProps,
  title: z.string().default("点击查看完整工厂实操案例"),
  durationBadge: z.string().default("03:42 HD"),
});
export const MagicHeroVideoDialog: React.FC<z.infer<typeof MagicHeroVideoDialogSchema>> = ({
  theme,
  transparentBg,
  title,
  durationBadge,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 1 + Math.sin(frame * 0.22) * 0.08;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        opacity: pop * exit,
      }}
    >
      <div
        style={{
          position: "relative",
          width: 920,
          height: 560,
          borderRadius: t.radiusCard,
          background: `linear-gradient(135deg, ${t.surfaceDark}, ${t.bgCanvas})`,
          border: `2px solid ${t.borderStrong}`,
          boxShadow: `0 40px 100px rgba(0,0,0,0.75), 0 0 80px ${t.accentGlow}`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${pop})`,
        }}
      >
        <div
          style={{
            width: 136,
            height: 136,
            borderRadius: "50%",
            backgroundColor: t.accent,
            boxShadow: `0 0 0 22px ${t.accentGlow}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${pulse})`,
          }}
        >
          <div
            style={{
              width: 0,
              height: 0,
              borderTop: "26px solid transparent",
              borderBottom: "26px solid transparent",
              borderLeft: "44px solid #FFFFFF",
              marginLeft: 10,
            }}
          />
        </div>
        <div style={{ marginTop: 42, fontSize: 40, fontWeight: 900, color: "#FFFFFF" }}>
          {title}
        </div>
        <div
          style={{
            position: "absolute",
            right: 28,
            bottom: 24,
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 800,
            color: "#FFF",
            backgroundColor: "rgba(0,0,0,0.65)",
            padding: "6px 14px",
            borderRadius: 8,
          }}
        >
          {durationBadge}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A13 (原 M29): 仿真鼠标飞入点击引导 (pointer.tsx + smooth-cursor.tsx)
export const MagicPointerClickGuideSchema = z.object({
  ...BaseProps,
  transparentBg: z.boolean().default(true),
  btnText: z.string().default("一键导出已验通名单"),
  doneText: z.string().default("✓ 已导出 31 条精准采购"),
});
export const MagicPointerClickGuide: React.FC<z.infer<typeof MagicPointerClickGuideSchema>> = ({
  theme,
  transparentBg,
  btnText,
  doneText,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const move = spring({ frame: frame - 8, fps, config: { damping: 18, stiffness: 85 } });
  const clicked = frame >= 42;
  const clickRipple = interpolate(frame, [42, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const px = interpolate(move, [0, 1], [340, 110]);
  const py = interpolate(move, [0, 1], [190, 42]);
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
      <div style={{ position: "relative", display: "inline-flex", justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            padding: "36px 64px",
            borderRadius: t.radiusCard,
            backgroundColor: clicked ? t.success : t.accent,
            color: "#FFF",
            fontSize: 44,
            fontWeight: 900,
            boxShadow: `0 24px 70px ${clicked ? t.success : t.accent}66`,
            transform: `scale(${frame >= 40 && frame <= 45 ? 0.92 : 1})`,
          }}
        >
          {clicked ? doneText : btnText}
        </div>
        {clicked && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: clickRipple * 240,
              height: clickRipple * 240,
              transform: "translate(-50%, -50%)",
              borderRadius: "50%",
              border: "4px solid #FFF",
              opacity: 1 - clickRipple,
              pointerEvents: "none",
            }}
          />
        )}
        <svg
          width="64"
          height="64"
          viewBox="0 0 24 24"
          style={{
            position: "absolute",
            left: `calc(50% + ${px}px)`,
            top: `calc(50% + ${py}px)`,
            filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.6))",
          }}
        >
          <path d="M4 2 L20 12 L13 14 L10 21 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="1.5" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// A14 (原 M31): 强脉冲波纹 CTA 按钮 (pulsating-button.tsx + ripple-button.tsx)
export const MagicPulsatingCTARingSchema = z.object({
  ...BaseProps,
  transparentBg: z.boolean().default(true),
  ctaText: z.string().default("评论区扣【行业】"),
  sub: z.string().default("免费领 1 份同款精准采购清单"),
});
export const MagicPulsatingCTARing: React.FC<z.infer<typeof MagicPulsatingCTARingSchema>> = ({
  theme,
  transparentBg,
  ctaText,
  sub,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p = (frame % 30) / 30;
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
      <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center", transform: `scale(${pop})` }}>
        <div
          style={{
            position: "absolute",
            inset: -p * 42,
            borderRadius: t.radiusPill,
            border: `4px solid ${t.accent}`,
            opacity: 1 - p,
          }}
        />
        <div
          style={{
            padding: "36px 76px",
            borderRadius: t.radiusPill,
            backgroundColor: t.accent,
            color: "#FFF",
            fontSize: 54,
            fontWeight: 900,
            boxShadow: `0 0 70px ${t.accentGlow}`,
          }}
        >
          {ctaText}
        </div>
      </div>
      <div style={{ marginTop: 46, fontSize: 36, fontWeight: 900, color: "#FFFFFF", textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}>{sub}</div>
    </AbsoluteFill>
  );
};
