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

export const MagicIPhoneShowcaseSchema = z.object({
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
  contactName: z.string().default("Ahmed · Dubai Procurement"),
  contactStatus: z.string().default("WhatsApp 已验通 · 在线"),
  messages: z
    .array(
      z.object({
        from: z.enum(["me", "buyer"]),
        text: z.string(),
      })
    )
    .default([
      { from: "me", text: "Hi Ahmed, saw your 14 containers of cutting discs last year. Factory direct quote ready." },
      { from: "buyer", text: "Great! Please send FOB price list for 115mm & 230mm here." },
      { from: "me", text: "Sent! Sample box can ship tomorrow via DHL." },
    ]),
  caption: z.string().default("绕过前台 · 直接和采购本人聊"),

  cueFrames: z.array(z.number()).optional(),
});

export type MagicIPhoneShowcaseProps = z.infer<typeof MagicIPhoneShowcaseSchema>;

export const MagicIPhoneShowcase: React.FC<MagicIPhoneShowcaseProps> = ({
  theme,
  transparentBg,
  contactName,
  contactStatus,
  messages,
  caption,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const exit = interpolate(
    frame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 3D 悬浮微动 + 机身玻璃斜向高光扫过（MagicUI iphone + glare-hover）
  const tiltY = interpolate(enter, [0, 1], [-18, -5]) + Math.sin(frame / 22) * 2.5;
  const tiltX = interpolate(enter, [0, 1], [14, 3]);
  const glareX = interpolate((frame * 1.4) % 100, [0, 100], [-300, 900]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        perspective: 1600,
        opacity: enter * exit,
      }}
    >
      {/* iPhone 16 Pro 钛金属真机壳 */}
      <div
        style={{
          position: "relative",
          width: 560,
          height: 1100,
          borderRadius: 72,
          padding: 18,
          background: `linear-gradient(145deg, ${t.deviceBezel} 0%, ${t.deviceBody} 45%, ${t.deviceBezel} 100%)`,
          boxShadow: `0 50px 120px rgba(0,0,0,0.75), 0 0 80px ${t.accentGlow}, inset 0 0 0 2px rgba(255,255,255,0.22)`,
          transform: `translateY(${interpolate(enter, [0, 1], [140, -30])}px) rotateY(${tiltY}deg) rotateX(${tiltX}deg) scale(${interpolate(enter, [0, 1], [0.85, 1])})`,
        }}
      >
        {/* 屏幕内框 */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            borderRadius: 56,
            backgroundColor: t.deviceScreen,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* 灵动岛 */}
          <div
            style={{
              position: "absolute",
              top: 18,
              left: "50%",
              transform: "translateX(-50%)",
              width: 150,
              height: 36,
              borderRadius: t.radiusPill,
              backgroundColor: "#000000",
              zIndex: 20,
            }}
          />

          {/* WhatsApp 顶部联系人条 */}
          <div
            style={{
              padding: "74px 26px 20px",
              backgroundColor: t.surfaceDark,
              borderBottom: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: "50%",
                background: `linear-gradient(135deg, ${t.accent}, ${t.accentSecondary})`,
                color: "#FFF",
                fontWeight: 900,
                fontSize: 24,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              A
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: "#FFFFFF" }}>
                {contactName}
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, color: t.success, marginTop: 3 }}>
                ● {contactStatus}
              </div>
            </div>
          </div>

          {/* 聊天消息气泡依次弹出 */}
          <div
            style={{
              flex: 1,
              padding: "28px 22px",
              display: "flex",
              flexDirection: "column",
              gap: 20,
            }}
          >
            {messages.map((m, idx) => {
              const mp = spring({
                frame: frame - (cueFrames?.[idx] ?? (10 + idx * 18)),
                fps,
                config: { damping: 14, stiffness: 150 },
              });
              const isMe = m.from === "me";
              return (
                <div
                  key={idx}
                  style={{
                    alignSelf: isMe ? "flex-end" : "flex-start",
                    maxWidth: "84%",
                    padding: "18px 22px",
                    borderRadius: t.radiusInner,
                    borderBottomRightRadius: isMe ? 6 : 22,
                    borderBottomLeftRadius: isMe ? 22 : 6,
                    backgroundColor: isMe ? t.accent : t.surfaceDark,
                    color: "#FFFFFF",
                    fontSize: 24,
                    lineHeight: 1.4,
                    fontWeight: 600,
                    boxShadow: "0 8px 20px rgba(0,0,0,0.3)",
                    opacity: mp,
                    transform: `translateY(${interpolate(mp, [0, 1], [28, 0])}px) scale(${interpolate(mp, [0, 1], [0.9, 1])})`,
                  }}
                >
                  {m.text}
                </div>
              );
            })}
          </div>

          {/* 玻璃斜向高光扫过 */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              background: `linear-gradient(115deg, transparent 30%, rgba(255,255,255,0.16) 50%, transparent 70%)`,
              transform: `translateX(${glareX}px)`,
            }}
          />
        </div>
      </div>

      {/* 下方悬浮结论胶囊 */}
      <div
        style={{
          marginTop: 36,
          padding: "16px 34px",
          borderRadius: t.radiusPill,
          backgroundColor: t.surface,
          border: `1.5px solid ${t.borderStrong}`,
          fontSize: 32,
          fontWeight: 900,
          color: t.ink,
          boxShadow: `0 20px 50px rgba(0,0,0,0.45)`,
        }}
      >
        <span style={{ color: t.accent, fontFamily: FONT_MONO, marginRight: 12 }}>
          DIRECT //
        </span>
        {caption}
      </div>
    </AbsoluteFill>
  );
};
