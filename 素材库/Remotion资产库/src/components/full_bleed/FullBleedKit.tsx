import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, ThemeIdSchema, ThemeTokens } from "../../themes/tokens";

export type FullBleedRigPreset =
  | "left_dolly"
  | "right_dolly"
  | "top_pullback"
  | "bottom_rise"
  | "diag_tl_drop"
  | "diag_br_sweep"
  | "diag_tr_glide"
  | "diag_bl_push"
  | "yaw_swing_lr"
  | "yaw_swing_rl";

export const FullBleedRigSchema = z.enum([
  "left_dolly",
  "right_dolly",
  "top_pullback",
  "bottom_rise",
  "diag_tl_drop",
  "diag_br_sweep",
  "diag_tr_glide",
  "diag_bl_push",
  "yaw_swing_lr",
  "yaw_swing_rl",
]);

export const FullBleedBaseSchema = {
  theme: ThemeIdSchema.default("laochen"),
  /** 全屏大屏默认自带演播室氛围底（false），设为 true 时仅输出前景与图表（供自定义底图/B-roll 叠用） */
  transparentBg: z.boolean().default(false),
  /** 右下角真实数据源小字（留空则不显示） */
  sourceText: z.string().default("来源：演示数据 / 公开财报整理"),
  /** 仅用于 Remotion Studio 预览：叠加顶栏(0-336)、字幕(1330-1550)与底部红线(1750)参考线 */
  showSafeGuides: z.boolean().default(false),
  /** 透视强度系数（0 = 纯平面，1 = 标准演播室 3D 倾斜，最大 1.4） */
  tiltIntensity: z.number().min(0).max(1.4).default(1),
  /** 演播室机位预设（6 种不同镜头语言，均已锁定安全缩放防裁边） */
  rig: FullBleedRigSchema.optional(),
  cueFrames: z.array(z.number()).optional(),
};

/** 1080×1920 铺满全屏演播室大屏舞台（含字幕下方与顶栏后方区域） */
export const FullBleedStage: React.FC<{
  t: ThemeTokens;
  transparentBg: boolean;
  sourceText?: string;
  showSafeGuides?: boolean;
  children: React.ReactNode;
}> = ({ t, transparentBg, sourceText, showSafeGuides = false, children }) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        backgroundImage: transparentBg
          ? undefined
          : t.isDark
          ? `radial-gradient(ellipse 90% 60% at 50% 42%, ${t.surfaceSub} 0%, ${t.bgCanvas} 72%)`
          : `radial-gradient(ellipse 95% 65% at 50% 42%, ${t.surface} 0%, ${t.accentSoft} 100%)`,
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
      }}
    >
      {/* 演播室级超细背景网格（铺满 1080×1920，不留边框） */}
      {!transparentBg && (
        <>
          <AbsoluteFill
            style={{
              backgroundImage: `linear-gradient(to right, ${t.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${t.gridColor} 1px, transparent 1px)`,
              backgroundSize: "54px 54px",
              opacity: t.isDark ? 0.9 : 0.65,
              pointerEvents: "none",
            }}
          />
          {/* 顶部/底部柔光压边，突出中部大屏主体 */}
          <AbsoluteFill
            style={{
              background: t.isDark
                ? "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.52) 100%)"
                : "linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 22%, rgba(255,255,255,0) 76%, rgba(255,255,255,0.52) 100%)",
              pointerEvents: "none",
            }}
          />
        </>
      )}

      {/* 大屏主体内容（含 2.5D/3D 运镜） */}
      {children}

      {/* 右下角真实数据源小字（位于字幕区 1550px 下方、抖音底部红线 1750px 之上） */}
      {sourceText && sourceText.trim().length > 0 && (
        <div
          style={{
            position: "absolute",
            right: 48,
            top: 1692,
            fontSize: 20,
            fontWeight: 600,
            fontFamily: FONT_MONO,
            letterSpacing: 0.6,
            color: t.inkMuted,
            opacity: 0.88,
            textShadow: t.isDark ? "0 1px 4px rgba(0,0,0,0.7)" : "none",
            pointerEvents: "none",
            zIndex: 20,
          }}
        >
          {sourceText}
        </div>
      )}

      {/* 仅 Studio 预览辅助线：顶栏 0-336 / 字幕 1330-1550 / 抖音红线 1750 */}
      {showSafeGuides && (
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 99 }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              height: 336,
              backgroundColor: "rgba(0,0,0,0.28)",
              borderBottom: `2px dashed ${t.highlight}`,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "flex-end",
              padding: "10px 24px",
              boxSizing: "border-box",
              fontSize: 20,
              fontFamily: FONT_MONO,
              color: t.highlight,
              fontWeight: 800,
            }}
          >
            TOP BAR SAFE ZONE (0 – 336px)
          </div>
          <div
            style={{
              position: "absolute",
              left: 56,
              right: 56,
              top: 1330,
              height: 220,
              border: `2px dashed ${t.accentSecondary}`,
              backgroundColor: "rgba(0,0,0,0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              fontFamily: FONT_MONO,
              color: t.accentSecondary,
              fontWeight: 800,
            }}
          >
            SUBTITLE ZONE (1330 – 1550px)
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 1750,
              borderTop: `2px dashed ${t.danger}`,
              padding: "6px 24px",
              fontSize: 18,
              fontFamily: FONT_MONO,
              color: t.danger,
              fontWeight: 800,
            }}
          >
            DOUYIN BOTTOM REDLINE (1750px)
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

interface RigKeyframes {
  rx: [number, number];
  ry: [number, number];
  rz: [number, number];
  s: [number, number];
  x: [number, number];
  y: [number, number];
  z: [number, number];
  perspective: number;
}

const RIG_PRESETS: Record<FullBleedRigPreset, RigKeyframes> = {
  /** 1. 左倾切入 → 落稳微左倾（左 → 微左） */
  left_dolly: {
    rx: [14, 6],
    ry: [-26, -6],
    rz: [-2.4, -0.6],
    s: [0.80, 0.91],
    x: [22, -6],
    y: [10, 0],
    z: [-28, 4],
    perspective: 780,
  },
  /** 2. 右倾切入 → 落稳微右倾（右 → 微右） */
  right_dolly: {
    rx: [12, 5.5],
    ry: [26, 6],
    rz: [2.4, 0.6],
    s: [0.80, 0.91],
    x: [-22, 6],
    y: [8, 0],
    z: [-28, 4],
    perspective: 780,
  },
  /** 3. 正上方高机位俯冲拉远 → 微俯视落稳 */
  top_pullback: {
    rx: [28, 7.5],
    ry: [0, 3],
    rz: [0, 0],
    s: [0.96, 0.89],
    x: [0, 0],
    y: [-22, 0],
    z: [24, -6],
    perspective: 760,
  },
  /** 4. 正下方低机位仰拍抬头 → 微仰落稳 */
  bottom_rise: {
    rx: [-22, 5],
    ry: [0, -3],
    rz: [0, 0],
    s: [0.82, 0.91],
    x: [0, 0],
    y: [22, 0],
    z: [-26, 4],
    perspective: 760,
  },
  /** 5. 左上斜角俯落 → 轻微左斜 */
  diag_tl_drop: {
    rx: [24, 7],
    ry: [-18, -5],
    rz: [-2.8, -0.8],
    s: [0.81, 0.91],
    x: [16, -4],
    y: [-14, 0],
    z: [-24, 4],
    perspective: 760,
  },
  /** 6. 右下略仰切入 → 轻微右斜 */
  diag_br_sweep: {
    rx: [-18, 5.5],
    ry: [22, 5.5],
    rz: [2.4, 0.6],
    s: [0.82, 0.91],
    x: [-18, 4],
    y: [16, 0],
    z: [-24, 4],
    perspective: 780,
  },
  /** 7. 右上斜角切入 → 轻微右俯 */
  diag_tr_glide: {
    rx: [22, 6.5],
    ry: [20, 5.5],
    rz: [2.6, 0.6],
    s: [0.81, 0.90],
    x: [-16, 4],
    y: [-14, 0],
    z: [-26, 2],
    perspective: 760,
  },
  /** 8. 左下低角推进 → 轻微左仰 */
  diag_bl_push: {
    rx: [-16, 5],
    ry: [-20, -5.5],
    rz: [-2.2, -0.6],
    s: [0.81, 0.91],
    x: [18, -4],
    y: [16, 0],
    z: [-24, 4],
    perspective: 780,
  },
  /** 9. 左 → 右大摆拍 → 微右倾 */
  yaw_swing_lr: {
    rx: [12, 6],
    ry: [-24, 7],
    rz: [-2.0, 0.6],
    s: [0.81, 0.91],
    x: [18, -8],
    y: [8, 0],
    z: [-24, 6],
    perspective: 760,
  },
  /** 10. 右 → 左大摆拍 → 微左倾 */
  yaw_swing_rl: {
    rx: [12, 6],
    ry: [24, -7],
    rz: [2.0, -0.6],
    s: [0.81, 0.91],
    x: [-18, 8],
    y: [8, 0],
    z: [-24, 6],
    perspective: 760,
  },
};

/** 演播室大屏 3D 推拉运镜容器：前 62% 多方向强 3D 入场 → 后段保持微倾立体感 */
export const FullBleedCamera: React.FC<{
  rig?: FullBleedRigPreset;
  tiltIntensity?: number;
  startRX?: number;
  startRY?: number;
  endRX?: number;
  endRY?: number;
  startScale?: number;
  endScale?: number;
  focusX?: number;
  focusY?: number;
  pushStartFrame?: number;
  pushDuration?: number;
  perspective?: number;
  children: React.ReactNode;
}> = ({
  rig = "left_dolly",
  tiltIntensity = 1,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const k = Math.max(0, Math.min(1.4, tiltIntensity));
  const cfg = RIG_PRESETS[rig] ?? RIG_PRESETS.left_dolly;

  const endF = Math.max(1, durationInFrames - 1);
  // 前 58% 利落完成 3D 入场落位；后 42% 保持持续丝滑微推 + 极轻 3D 漂移呼吸，彻底消除死帧定格感
  const settleF = Math.max(1, Math.round(endF * 0.58));
  const p = interpolate(frame, [0, settleF], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const holdBreath = interpolate(frame, [settleF, endF], [0, 0.048], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const driftPhase = (frame / Math.max(30, endF)) * Math.PI * 2;
  const driftRY = Math.sin(driftPhase) * 2.2 * k;
  const driftRX = Math.cos(driftPhase * 0.85) * 1.1 * k;

  const rx = interpolate(p, [0, 1], cfg.rx) * k + (frame > settleF ? driftRX * ((frame - settleF) / Math.max(1, endF - settleF)) : 0);
  const ry = interpolate(p, [0, 1], cfg.ry) * k + (frame > settleF ? driftRY * ((frame - settleF) / Math.max(1, endF - settleF)) : 0);
  const rz = interpolate(p, [0, 1], cfg.rz) * k;
  const sc = interpolate(p, [0, 1], cfg.s) + holdBreath;
  const tx = interpolate(p, [0, 1], cfg.x);
  const ty = interpolate(p, [0, 1], cfg.y);
  const tz = interpolate(p, [0, 1], cfg.z) * k;

  return (
    <AbsoluteFill
      style={{
        perspective: cfg.perspective,
        perspectiveOrigin: "50% 48%",
        overflow: "hidden",
      }}
    >
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transformOrigin: "50% 48%",
          transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${sc.toFixed(4)})`,
          backfaceVisibility: "hidden",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 演播室大屏极简标题区（零重边框，居中对齐 + 副标题 + 内联图例） */
export const FullBleedHeader: React.FC<{
  t: ThemeTokens;
  title: string;
  subtitle?: string;
  legends?: Array<{ label: string; color: string; dashed?: boolean }>;
  top?: number;
}> = ({ t, title, subtitle, legends, top = 396 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });

  return (
    <div
      style={{
        position: "absolute",
        left: 52,
        right: 52,
        top,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        opacity: p,
        transform: `translate3d(0, ${interpolate(p, [0, 1], [16, 0])}px, 24px)`,
      }}
    >
      <div
        style={{
          fontSize: 48,
          fontWeight: 900,
          color: t.ink,
          letterSpacing: 1,
          textAlign: "center",
          textShadow: t.isDark ? "0 4px 20px rgba(0,0,0,0.65)" : "none",
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            fontFamily: FONT_MONO,
            color: t.inkMuted,
            letterSpacing: 2.2,
            textTransform: "uppercase",
            textAlign: "center",
          }}
        >
          {subtitle}
        </div>
      )}
      {legends && legends.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 28,
            marginTop: 8,
          }}
        >
          {legends.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 21, fontWeight: 700, color: t.inkSecondary }}>
              <span
                style={{
                  display: "inline-block",
                  width: 24,
                  height: item.dashed ? 0 : 4,
                  borderTop: item.dashed ? `3px dashed ${item.color}` : undefined,
                  backgroundColor: item.dashed ? undefined : item.color,
                  borderRadius: 2,
                }}
              />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

