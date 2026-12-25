import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, ThemeIdSchema, ThemeTokens } from "../../themes/tokens";

export const NV3DBaseSchema = {
  theme: ThemeIdSchema.default("jack"),
  transparentBg: z.boolean().default(false),
  sourceText: z.string().default("来源：公开市场数据 / 财报与权威报道整理"),
  cueFrames: z.array(z.number()).optional(),
};

export const cueAt = (cf: number[] | undefined, i: number, fb: number) =>
  cf && typeof cf[i] === "number" ? cf[i] : fb;

export type Rig3D =
  | "dolly_left"
  | "dolly_right"
  | "pitch_drop"
  | "low_rise"
  | "swing_lr"
  | "swing_rl"
  | "diag_tl"
  | "diag_br"
  | "close_pull"
  | "hero_hold";

const RIG_MAP: Record<Rig3D, { rx: [number, number, number]; ry: [number, number, number]; rz: [number, number, number]; sc: [number, number, number]; x: [number, number, number]; y: [number, number, number] }> = {
  dolly_left:  { rx: [11, 5.5, 3.5],   ry: [-15, -6.5, -3],  rz: [-1.4, -0.5, -0.15], sc: [1.02, 1.08, 1.13], x: [14, 2, -4],  y: [10, 0, -4] },
  dolly_right: { rx: [10, 5, 3.5],     ry: [15, 6.5, 3],     rz: [1.4, 0.5, 0.15],    sc: [1.02, 1.08, 1.13], x: [-14, -2, 4], y: [10, 0, -4] },
  pitch_drop:  { rx: [18, 7, 4],       ry: [-6, -2.5, 0],    rz: [-1.0, -0.2, 0],     sc: [1.05, 1.09, 1.12], x: [0, 0, 0],    y: [-20, 0, 4] },
  low_rise:    { rx: [-14, 4, 5.5],    ry: [8, 3, 1.5],      rz: [1.0, 0.3, 0],       sc: [1.01, 1.08, 1.13], x: [0, 0, 0],    y: [22, 0, -4] },
  swing_lr:    { rx: [9, 4.5, 3.5],    ry: [-16, -3, 5],     rz: [-1.2, 0, 0.5],      sc: [1.02, 1.09, 1.12], x: [14, 0, -6],  y: [6, 0, 0] },
  swing_rl:    { rx: [9, 4.5, 3.5],    ry: [16, 3, -5],      rz: [1.2, 0, -0.5],      sc: [1.02, 1.09, 1.12], x: [-14, 0, 6],  y: [6, 0, 0] },
  diag_tl:     { rx: [14, 6, 3.5],     ry: [-13, -5, -2],    rz: [-1.6, -0.6, -0.15], sc: [1.02, 1.09, 1.13], x: [12, 2, -2],  y: [-12, 0, 2] },
  diag_br:     { rx: [-11, 4, 4.5],    ry: [13, 5, 2],       rz: [1.6, 0.6, 0.15],    sc: [1.02, 1.09, 1.13], x: [-12, -2, 2], y: [14, 0, -2] },
  close_pull:  { rx: [8, 4.5, 3],      ry: [-10, -4, -1.5],  rz: [-0.6, -0.15, 0],    sc: [1.16, 1.09, 1.05], x: [8, 0, 0],    y: [-6, 0, 0] },
  hero_hold:   { rx: [12, 5, 3.5],     ry: [-8, -3, 1.5],    rz: [-0.8, -0.15, 0],    sc: [1.02, 1.09, 1.14], x: [0, 0, 0],    y: [10, 0, -4] },
};

/**
 * 真正带 translateZ 分层纵深能力的 3D 编辑部舞台。
 * 所有组件内部通过 ZLayer({ z: 36..72 }) 把弹窗/批注/印章/角标真正抬出平面！
 */
export const Editorial3DCanvas: React.FC<{
  t: ThemeTokens;
  transparentBg: boolean;
  dark?: boolean;
  rig?: Rig3D;
  sourceText?: string;
  perspective?: number;
  children: React.ReactNode;
}> = ({
  t,
  transparentBg,
  dark,
  rig = "dolly_left",
  sourceText,
  perspective = 960,
  children,
}) => {
  const frame = useCurrentFrame();
  const isDark = dark ?? t.isDark;
  const dot = isDark ? "rgba(255,255,255,0.11)" : "rgba(0,0,0,0.085)";
  const p = interpolate(frame, [0, 108], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const cfg = RIG_MAP[rig];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : isDark ? t.surfaceDark : t.paper,
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
      }}
    >
      {!transparentBg && (
        <>
          <AbsoluteFill
            style={{
              backgroundImage: `radial-gradient(${dot} 1.5px, transparent 1.5px)`,
              backgroundSize: "26px 26px",
              pointerEvents: "none",
            }}
          />
          <AbsoluteFill
            style={{
              background: isDark
                ? "radial-gradient(ellipse 80% 58% at 50% 48%, rgba(255,255,255,0.03) 0%, rgba(0,0,0,0.52) 100%)"
                : "radial-gradient(ellipse 90% 66% at 50% 48%, rgba(255,255,255,0.22) 0%, rgba(0,0,0,0.06) 100%)",
              pointerEvents: "none",
            }}
          />
        </>
      )}

      <AbsoluteFill
        style={{
          perspective,
          perspectiveOrigin: "50% 47%",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 1020,
            paddingTop: 56,
            paddingBottom: 96,
            transformStyle: "preserve-3d",
            transform: `translate3d(${interpolate(p, [0, 0.5, 1], cfg.x).toFixed(2)}px, ${interpolate(p, [0, 0.5, 1], cfg.y).toFixed(2)}px, 0) rotateX(${interpolate(p, [0, 0.5, 1], cfg.rx).toFixed(2)}deg) rotateY(${interpolate(p, [0, 0.5, 1], cfg.ry).toFixed(2)}deg) rotateZ(${interpolate(p, [0, 0.5, 1], cfg.rz).toFixed(2)}deg) scale(${interpolate(p, [0, 0.5, 1], cfg.sc).toFixed(4)})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {children}
        </div>
      </AbsoluteFill>

      {sourceText && (
        <div
          style={{
            position: "absolute",
            right: 46,
            top: 1692,
            fontSize: 18,
            fontWeight: 600,
            fontFamily: FONT_MONO,
            color: isDark ? t.inkMuted : t.inkSecondary,
            opacity: 0.72,
            letterSpacing: 0.5,
            zIndex: 30,
          }}
        >
          {sourceText}
        </div>
      )}
    </AbsoluteFill>
  );
};

/** 3D 抬升层：配合 preserve-3d 制造物理纸张/弹窗/红章浮空投影 */
export const ZFloat: React.FC<{
  z?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ z = 36, style, children }) => (
  <div style={{ transform: `translateZ(${z}px)`, transformStyle: "preserve-3d", ...style }}>
    {children}
  </div>
);

/** 杂志风极简标题（中文大字 + 英文宽字距副标 + 细短线） */
export const EditorialTitle: React.FC<{
  t: ThemeTokens;
  title: string;
  sub: string;
  dark?: boolean;
  mb?: number;
}> = ({ t, title, sub, dark, mb = 38 }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: mb, transform: "translateZ(18px)" }}>
    <div style={{ fontSize: 52, fontWeight: 900, color: dark ? t.onAccent : t.ink, letterSpacing: 2, lineHeight: 1.15 }}>
      {title}
    </div>
    <div style={{ fontSize: 19, fontWeight: 700, fontFamily: FONT_MONO, color: dark ? t.highlight : t.inkMuted, letterSpacing: 2.4, marginTop: 8, textTransform: "uppercase" }}>
      {sub}
    </div>
  </div>
);

/** 底部精致勾选图例栏（NV01 同款） */
export const CheckLegendBar: React.FC<{
  t: ThemeTokens;
  items: Array<{ label: string; color: string; checked?: boolean }>;
  mt?: number;
}> = ({ t, items, mt = 30 }) => (
  <ZFloat
    z={28}
    style={{
      marginTop: mt,
      padding: "14px 24px",
      borderRadius: 10,
      backgroundColor: t.surface,
      border: `1.5px solid ${t.borderStrong}`,
      boxShadow: `0 14px 34px rgba(0,0,0,0.12)`,
      display: "flex",
      alignItems: "center",
      gap: 24,
      flexWrap: "wrap",
      justifyContent: "center",
    }}
  >
    {items.map((it, i) => {
      const ck = it.checked !== false;
      return (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: 4,
              backgroundColor: ck ? it.color : "transparent",
              border: `2px solid ${ck ? it.color : t.border}`,
              color: t.onAccent,
              fontSize: 13,
              fontWeight: 900,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {ck ? "✓" : ""}
          </div>
          <span style={{ fontSize: 19, fontWeight: ck ? 800 : 600, color: ck ? t.ink : t.inkMuted }}>
            {it.label}
          </span>
        </div>
      );
    })}
  </ZFloat>
);

/** 角落裁切校准符（提高财经新闻/广播监视器质感） */
export const CropMarks: React.FC<{ color: string; size?: number }> = ({ color, size = 18 }) => (
  <>
    <div style={{ position: "absolute", left: 14, top: 14, width: size, height: size, borderLeft: `2px solid ${color}`, borderTop: `2px solid ${color}`, opacity: 0.65 }} />
    <div style={{ position: "absolute", right: 14, top: 14, width: size, height: size, borderRight: `2px solid ${color}`, borderTop: `2px solid ${color}`, opacity: 0.65 }} />
    <div style={{ position: "absolute", left: 14, bottom: 14, width: size, height: size, borderLeft: `2px solid ${color}`, borderBottom: `2px solid ${color}`, opacity: 0.65 }} />
    <div style={{ position: "absolute", right: 14, bottom: 14, width: size, height: size, borderRight: `2px solid ${color}`, borderBottom: `2px solid ${color}`, opacity: 0.65 }} />
  </>
);
