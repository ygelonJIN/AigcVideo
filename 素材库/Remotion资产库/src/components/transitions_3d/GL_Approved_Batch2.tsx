import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";

const outerTitleStyle: React.CSSProperties = {
  color: "#F8FAFC",
  textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)",
  fontFamily: FONT_DISPLAY,
};

const outerSubStyle: React.CSSProperties = {
  color: "#F8FAFC",
  textShadow: "0 3px 14px rgba(0, 0, 0, 0.85)",
  fontFamily: FONT_MONO,
};

// A84 <- GL38PolaroidSnapshot
export const GL38PolaroidSnapshotSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  stat: z.string().default("¥82.4W"),
  caption: z.string().default("单月复购回款实录"),
  handNote: z.string().default("✓ 对公专票直签 · 零拖欠"),
});

export const GL38PolaroidSnapshot: React.FC<z.infer<typeof GL38PolaroidSnapshotSchema>> = ({
  theme,
  transparentBg,
  stat,
  caption,
  handNote,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const snap = spring({ frame: frame - 4, fps, config: { damping: 12, stiffness: 150 } });
  const flash = interpolate(frame, [4, 8, 16], [0, 0.9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exit = 1;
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
      <div
        style={{
          width: 680,
          padding: "32px 32px 54px",
          borderRadius: 10,
          backgroundColor: t.paper,
          color: t.paperInk,
          boxShadow: t.cardShadow,
          transform: `rotate(${interpolate(snap, [0, 1], [-14, -3])}deg) scale(${0.75 + snap * 0.25})`,
          opacity: snap,
          position: "relative",
        }}
      >
        <div
          style={{
            height: 420,
            borderRadius: 6,
            backgroundColor: t.deviceScreen,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 108, fontWeight: 900, color: t.accent }}>{stat}</div>
          <div style={{ fontSize: 32, fontWeight: 900, color: t.isDark ? "#FFFFFF" : t.ink, marginTop: 12 }}>{caption}</div>
          <div style={{ position: "absolute", inset: 0, backgroundColor: "#FFFFFF", opacity: flash }} />
        </div>
        <div style={{ marginTop: 28, fontSize: 34, fontWeight: 900, color: t.stamp, textAlign: "center" }}>
          {handNote}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A85 <- GL58LaptopPhonePair
export const GL58LaptopPhonePairSchema = z.object({
  title: z.string().default("PC中台与移动端协同"),
  desktopStat: z.string().default("总控 128 项流程"),
  mobileStat: z.string().default("手机随时签批"),
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
});

export const GL58LaptopPhonePair: React.FC<z.infer<typeof GL58LaptopPhonePairSchema>> = ({
  title,
  desktopStat,
  mobileStat,
  theme,
  transparentBg,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p1 = spring({ frame, fps, config: { damping: 14, stiffness: 100 } });
  const p2 = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 13, stiffness: 110 } });

  return (
    <AbsoluteFill
      style={{
        background: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ position: "absolute", top: 175, textAlign: "center", opacity: p1 }}>
        <div style={{ ...outerSubStyle, fontSize: 22, letterSpacing: 4 }}>CROSS-DEVICE SYNC</div>
        <div style={{ ...outerTitleStyle, fontSize: 48, fontWeight: 800, marginTop: 8 }}>{title}</div>
      </div>

      <div style={{ position: "relative", width: 920, height: 640, marginTop: 80 }}>
        <div
          style={{
            position: "absolute",
            left: 20,
            top: 40,
            width: 720,
            height: 460,
            borderRadius: 24,
            background: t.deviceBody,
            border: `10px solid ${t.deviceBezel}`,
            padding: 16,
            boxShadow: t.cardShadow,
            transform: `translateX(${interpolate(p1, [0, 1], [-80, 0])}px)`,
            opacity: p1,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 12,
              background: t.surface,
              padding: 32,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.accent }}>DESKTOP CONSOLE</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 44, fontWeight: 800, color: t.ink }}>{desktopStat}</div>
            <div style={{ height: 14, borderRadius: 8, background: t.surfaceSub, overflow: "hidden" }}>
              <div style={{ width: "80%", height: "100%", background: t.accent }} />
            </div>
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            right: 20,
            bottom: 10,
            width: 300,
            height: 540,
            borderRadius: 46,
            background: t.deviceBody,
            border: `8px solid ${t.deviceBezel}`,
            padding: 12,
            boxShadow: t.cardShadow,
            transform: `translateY(${interpolate(p2, [0, 1], [90, 0])}px)`,
            opacity: p2,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 34,
              background: t.surfaceSub,
              padding: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: t.accent }}>MOBILE APP</div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 32, fontWeight: 800, color: t.ink }}>{mobileStat}</div>
            <div
              style={{
                padding: "14px 16px",
                borderRadius: t.radiusPill,
                background: t.success,
                color: "#FFFFFF",
                textAlign: "center",
                fontFamily: FONT_DISPLAY,
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              一键确认
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A86 <- GL60NotificationStackPhone
export const GL60NotificationStackPhoneSchema = z.object({
  title: z.string().default("高频自动化消息触达"),
  notif1: z.string().default("新客户已完成线上主体认证"),
  notif2: z.string().default("系统已自动生成首份合作协议"),
  notif3: z.string().default("今日自动结算款项已到账"),
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),

  cueFrames: z.array(z.number()).optional(),
});

export const GL60NotificationStackPhone: React.FC<z.infer<typeof GL60NotificationStackPhoneSchema>> = ({
  title,
  notif1,
  notif2,
  notif3,
  theme,
  transparentBg,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const phoneP = spring({ frame, fps, config: { damping: 14, stiffness: 105 } });
  const msgs = [notif1, notif2, notif3];

  return (
    <AbsoluteFill
      style={{
        background: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ position: "absolute", top: 170, textAlign: "center", opacity: phoneP }}>
        <div style={{ ...outerSubStyle, fontSize: 22, letterSpacing: 4 }}>PUSH STACK</div>
        <div style={{ ...outerTitleStyle, fontSize: 48, fontWeight: 800, marginTop: 8 }}>{title}</div>
      </div>

      <div
        style={{
          marginTop: 95,
          width: 460,
          height: 850,
          borderRadius: 60,
          background: t.deviceBody,
          border: `10px solid ${t.deviceBezel}`,
          padding: 16,
          boxShadow: t.cardShadow,
          transform: `scale(${interpolate(phoneP, [0, 1], [0.85, 1])})`,
          opacity: phoneP,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 44,
            background: t.surface,
            padding: "56px 22px 24px",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div style={{ textAlign: "center", fontFamily: FONT_DISPLAY, fontSize: 56, fontWeight: 800, color: t.ink }}>
            09:41
          </div>
          {msgs.map((msg, i) => {
            const np = spring({
              frame: Math.max(0, frame - (cueFrames?.[i] ?? (14 + i * 12))),
              fps,
              config: { damping: 14, stiffness: 115 },
            });
            return (
              <div
                key={i}
                style={{
                  background: t.surfaceSub,
                  border: `${t.borderWidth}px solid ${t.borderStrong}`,
                  borderRadius: t.radiusInner,
                  padding: 20,
                  opacity: np,
                  transform: `translateY(${interpolate(np, [0, 1], [28, 0])}px)`,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: t.accent }}>SYSTEM BOT · JUST NOW</div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 23, fontWeight: 700, color: t.ink, marginTop: 8 }}>
                  {msg}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A88 <- GL75OglShadowPillarStage
export const GL75OglShadowPillarStageSchema = z.object({
  title: z.string().default("三大支柱顶层设计"),
  pillars: z
    .array(z.object({ label: z.string(), val: z.number() }))
    .default([
      { label: "商业模式", val: 72 },
      { label: "主体合规", val: 92 },
      { label: "自动交付", val: 84 },
    ]),
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),

  cueFrames: z.array(z.number()).optional(),
});

export const GL75OglShadowPillarStage: React.FC<z.infer<typeof GL75OglShadowPillarStageSchema>> = ({
  title,
  pillars,
  theme,
  transparentBg,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const hP = spring({ frame, fps, config: { damping: 14, stiffness: 105 } });

  return (
    <AbsoluteFill
      style={{
        background: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        perspective: 1200,
      }}
    >
      <div style={{ position: "absolute", top: 185, textAlign: "center", opacity: hP }}>
        <div style={{ ...outerSubStyle, fontSize: 22, letterSpacing: 4 }}>3D SHADOW PILLARS</div>
        <div style={{ ...outerTitleStyle, fontSize: 48, fontWeight: 800, marginTop: 8 }}>{title}</div>
      </div>

      <div
        style={{
          marginTop: 100,
          width: 820,
          height: 500,
          borderRadius: t.radiusCard,
          background: t.surface,
          border: `${t.borderWidth}px solid ${t.borderStrong}`,
          boxShadow: t.cardShadow,
          padding: "44px 56px",
          display: "flex",
          justifyContent: "space-around",
          alignItems: "flex-end",
          opacity: hP,
          transformStyle: "preserve-3d",
          transform: `rotateX(${interpolate(hP, [0, 1], [18, 10])}deg) rotateY(-4deg)`,
        }}
      >
        {pillars.slice(0, 3).map((pl, idx) => {
          const p = spring({ frame: Math.max(0, frame - (cueFrames?.[idx] ?? (idx * 8))), fps, config: { damping: 13, stiffness: 100 } });
          const h = interpolate(p, [0, 1], [30, pl.val * 3.1]);
          return (
            <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, transform: `translateZ(${28 + idx * 14}px)` }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 800, color: t.accent, transform: "translateZ(20px)" }}>
                {Math.round(pl.val * p)}%
              </div>
              <div
                style={{
                  width: 140,
                  height: h,
                  borderRadius: "16px 16px 4px 4px",
                  background: `linear-gradient(180deg, ${t.accent}, ${t.accentSecondary})`,
                  boxShadow: "14px 18px 28px rgba(0,0,0,0.3)",
                }}
              />
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color: t.ink }}>
                {pl.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// A89 <- GL80OglPostBloomCounter
export const GL80OglPostBloomCounterSchema = z.object({
  title: z.string().default("交付规模指数级突破"),
  targetNum: z.number().default(1280),
  unit: z.string().default("家"),
  caption: z.string().default("累计服务手艺人转型企业"),
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
});

export const GL80OglPostBloomCounter: React.FC<z.infer<typeof GL80OglPostBloomCounterSchema>> = ({
  title,
  targetNum,
  unit,
  caption,
  theme,
  transparentBg,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame, fps, config: { damping: 14, stiffness: 90 } });
  const current = Math.round(targetNum * p);

  return (
    <AbsoluteFill
      style={{
        background: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ position: "absolute", top: 195, textAlign: "center", opacity: p }}>
        <div style={{ ...outerSubStyle, fontSize: 22, letterSpacing: 4 }}>OGL POST BLOOM</div>
        <div style={{ ...outerTitleStyle, fontSize: 48, fontWeight: 800, marginTop: 8 }}>{title}</div>
      </div>

      <div
        style={{
          marginTop: 70,
          width: 780,
          borderRadius: t.radiusCard,
          background: t.surface,
          border: `2px solid ${t.accent}`,
          boxShadow: `0 0 60px ${t.accentGlow}, ${t.cardShadow}`,
          padding: "56px 40px",
          textAlign: "center",
          opacity: p,
          transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 120,
            fontWeight: 900,
            color: t.accent,
            textShadow: `0 0 36px ${t.accentGlow}`,
          }}
        >
          {current}
          <span style={{ fontSize: 44, marginLeft: 10, color: t.ink }}>{unit}</span>
        </div>
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 30, color: t.inkMuted, marginTop: 14 }}>
          {caption}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A90 <- GL83OglSceneGraphTree
export const GL83OglSceneGraphTreeSchema = z.object({
  title: z.string().default("主体股权与业务树状图"),
  rootNode: z.string().default("核心控股主体"),
  children: z.array(z.string()).default(["商业IP运营", "财税合规池", "SaaS交付中心"]),
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),

  cueFrames: z.array(z.number()).optional(),
});

export const GL83OglSceneGraphTree: React.FC<z.infer<typeof GL83OglSceneGraphTreeSchema>> = ({
  title,
  rootNode,
  children,
  theme,
  transparentBg,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame, fps, config: { damping: 14, stiffness: 105 } });

  return (
    <AbsoluteFill
      style={{
        background: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ position: "absolute", top: 185, textAlign: "center", opacity: p }}>
        <div style={{ ...outerSubStyle, fontSize: 22, letterSpacing: 4 }}>SCENE GRAPH TREE</div>
        <div style={{ ...outerTitleStyle, fontSize: 48, fontWeight: 800, marginTop: 8 }}>{title}</div>
      </div>

      <div
        style={{
          marginTop: 70,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: 840,
          opacity: p,
        }}
      >
        <div
          style={{
            padding: "24px 48px",
            borderRadius: t.radiusCard,
            background: t.accent,
            color: "#FFFFFF",
            fontFamily: FONT_DISPLAY,
            fontSize: 36,
            fontWeight: 900,
            boxShadow: t.cardShadow,
          }}
        >
          {rootNode}
        </div>
        <div style={{ width: 4, height: 50, background: t.borderStrong }} />
        <div style={{ width: 580, height: 4, background: t.borderStrong }} />
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%", marginTop: 28 }}>
          {children.slice(0, 3).map((ch, idx) => {
            const cp = spring({
              frame: Math.max(0, frame - (cueFrames?.[idx] ?? (10 + idx * 8))),
              fps,
              config: { damping: 14, stiffness: 110 },
            });
            return (
              <div
                key={idx}
                style={{
                  width: 256,
                  background: t.surface,
                  border: `${t.borderWidth}px solid ${t.borderStrong}`,
                  borderRadius: t.radiusCard,
                  boxShadow: t.cardShadow,
                  padding: "28px 20px",
                  textAlign: "center",
                  transform: `translateY(${interpolate(cp, [0, 1], [40, 0])}px)`,
                  opacity: cp,
                }}
              >
                <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: t.accent }}>NODE 0{idx + 1}</div>
                <div style={{ fontFamily: FONT_DISPLAY, fontSize: 28, fontWeight: 800, color: t.ink, marginTop: 10 }}>
                  {ch}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

