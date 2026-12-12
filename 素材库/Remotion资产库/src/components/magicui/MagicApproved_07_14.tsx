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
  transparentBg: z.boolean().default(false),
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
              {author} <span style={{ color: "#38BDF8" }}>✓</span>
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
        opacity: exit,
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

// A09 (原 M19): Mac Dock 波浪放大工具栈 (dock.tsx)
export const MagicMacDockShowcaseSchema = z.object({
  ...BaseProps,
  heading: z.string().default("一站式打通全链路工具栈"),
  apps: z
    .array(z.object({ icon: z.string(), name: z.string() }))
    .default([
      { icon: "🚢", name: "海关" },
      { icon: "🔍", name: "决策人" },
      { icon: "💬", name: "WA验通" },
      { icon: "📊", name: "CRM" },
      { icon: "💳", name: "合规收款" },
    ]),
});
export const MagicMacDockShowcase: React.FC<z.infer<typeof MagicMacDockShowcaseSchema>> = ({
  theme,
  transparentBg,
  heading,
  apps,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const focus = (frame * 0.09) % apps.length;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        opacity: enter * exit,
      }}
    >
      <div style={{ fontSize: 52, fontWeight: 900, color: "#FFFFFF", marginBottom: 70 }}>
        {heading}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 24,
          padding: "26px 36px",
          borderRadius: t.radiusCard,
          backgroundColor: t.surface,
          border: `1.5px solid ${t.borderStrong}`,
          boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
        }}
      >
        {apps.map((a, i) => {
          const dist = Math.abs(i - focus);
          const sc = Math.max(1, 1.48 - dist * 0.35);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
                transform: `scale(${sc}) translateY(${-(sc - 1) * 40}px)`,
              }}
            >
              <div
                style={{
                  width: 110,
                  height: 110,
                  borderRadius: t.radiusCard,
                  backgroundColor: t.surfaceSub,
                  border: `2px solid ${dist < 0.6 ? t.accent : t.border}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 52,
                }}
              >
                {a.icon}
              </div>
              <span style={{ fontSize: 20, fontWeight: 800, color: t.ink }}>{a.name}</span>
            </div>
          );
        })}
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
        opacity: exit,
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
          background: `linear-gradient(135deg, ${t.surface}, #0B0D14)`,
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

// A12 (原 M25): 3D 球面悬浮图标云 (icon-cloud.tsx)
export const MagicIconCloudOrbitSchema = z.object({
  ...BaseProps,
  transparentBg: z.boolean().default(true),
  heading: z.string().default("全渠道流量与交付平台全打通"),
  tags: z
    .array(z.string())
    .default(["抖音", "TikTok", "WhatsApp", "LinkedIn", "海关数据", "独立站", "微信私域", "小红书", "YouTube", "邮件营销"]),
});
export const MagicIconCloudOrbit: React.FC<z.infer<typeof MagicIconCloudOrbitSchema>> = ({
  theme,
  transparentBg,
  heading,
  tags,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const r = 340;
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
      <div style={{ position: "absolute", top: 270, fontSize: 48, fontWeight: 900, color: "#FFFFFF" }}>
        {heading}
      </div>
      <div style={{ position: "relative", width: 820, height: 820 }}>
        {tags.map((tag, i) => {
          const phi = Math.acos(-1 + (2 * i + 1) / tags.length);
          const theta = Math.sqrt(tags.length * Math.PI) * phi + frame * 0.035;
          const x = r * Math.cos(theta) * Math.sin(phi);
          const y = r * Math.sin(theta) * Math.sin(phi) * 0.72;
          const zVal = r * Math.cos(phi);
          const scale = interpolate(zVal, [-r, r], [0.68, 1.32]);
          const op = interpolate(zVal, [-r, r], [0.35, 1]);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 410 + x - 86,
                top: 410 + y - 34,
                width: 172,
                height: 68,
                borderRadius: t.radiusPill,
                backgroundColor: t.surface,
                border: `2px solid ${zVal > 0 ? t.accent : t.border}`,
                color: t.ink,
                fontSize: 26,
                fontWeight: 900,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${scale})`,
                opacity: op,
                zIndex: Math.round(zVal + r),
              }}
            >
              {tag}
            </div>
          );
        })}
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
  const px = interpolate(move, [0, 1], [860, 560]);
  const py = interpolate(move, [0, 1], [1340, 970]);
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
            left: 560 - clickRipple * 120,
            top: 970 - clickRipple * 120,
            width: clickRipple * 240,
            height: clickRipple * 240,
            borderRadius: "50%",
            border: "4px solid #FFF",
            opacity: 1 - clickRipple,
          }}
        />
      )}
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        style={{
          position: "absolute",
          left: px,
          top: py,
          filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.6))",
        }}
      >
        <path d="M4 2 L20 12 L13 14 L10 21 Z" fill="#FFFFFF" stroke="#111" strokeWidth="1.5" />
      </svg>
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
  const { durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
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
        opacity: exit,
      }}
    >
      <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center" }}>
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
      <div style={{ marginTop: 46, fontSize: 34, fontWeight: 800, color: "#FFFFFF" }}>{sub}</div>
    </AbsoluteFill>
  );
};
