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

// RB93: SloshGauge 液态晃动水位仪表
export const RB93SloshGaugeSchema = z.object({
  ...Base,
  pct: z.number().default(88),
  label: z.string().default("产能利润利用率"),
});
export const RB93SloshGauge: React.FC<z.infer<typeof RB93SloshGaugeSchema>> = ({
  theme,
  transparentBg,
  pct,
  label,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const fill = spring({ frame, fps, config: { damping: 18, stiffness: 55 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const curPct = Math.round(interpolate(fill, [0, 1], [0, pct]));
  const waveY = 500 - (curPct / 100) * 480;
  const shift = (frame * 12) % 400;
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
          position: "relative",
          width: 500,
          height: 500,
          borderRadius: "50%",
          border: `6px solid ${t.accent}`,
          backgroundColor: t.surface,
          overflow: "hidden",
          boxShadow: t.cardShadow,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <svg viewBox="0 0 500 500" style={{ position: "absolute", inset: 0 }}>
          <path
            d={`M ${-400 + shift} ${waveY} Q ${-200 + shift} ${waveY - 36} ${shift} ${waveY} T ${400 + shift} ${waveY} T ${800 + shift} ${waveY} L 900 520 L -400 520 Z`}
            fill={t.accent}
            fillOpacity="0.82"
          />
        </svg>
        <div
          style={{
            position: "relative",
            zIndex: 2,
            fontFamily: FONT_MONO,
            fontSize: 136,
            fontWeight: 900,
            color: curPct >= 48 ? "#FFFFFF" : t.ink,
            textShadow: curPct >= 48 ? "0 4px 16px rgba(0,0,0,0.45)" : "none",
          }}
        >
          {curPct}%
        </div>
      </div>
      <div style={{ marginTop: 38, fontSize: 48, fontWeight: 900, color: "#FFFFFF", textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}>
        {label}
      </div>
    </AbsoluteFill>
  );
};

// RB99: CallChip 客户来电动态悬浮芯片
export const RB99CallChipSchema = z.object({
  ...Base,
  transparentBg: z.boolean().default(true),
  caller: z.string().default("迪拜建材采购总监 · Ahmed"),
  status: z.string().default("正在接入询盘语音..."),
});
export const RB99CallChip: React.FC<z.infer<typeof RB99CallChipSchema>> = ({
  theme,
  transparentBg,
  caller,
  status,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 150 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ring = Math.sin(frame * 0.6) * 8;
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
          width: 780,
          padding: "28px 36px",
          borderRadius: t.radiusPill,
          backgroundColor: t.surfaceDark,
          border: `3px solid ${t.success}`,
          boxShadow: t.cardShadow,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          transform: `scale(${pop})`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div
            style={{
              width: 86,
              height: 86,
              borderRadius: "50%",
              backgroundColor: t.success,
              color: "#FFF",
              fontSize: 40,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${ring}deg)`,
            }}
          >
            📞
          </div>
          <div>
            <div style={{ fontSize: 38, fontWeight: 900, color: "#FFFFFF" }}>{caller}</div>
            <div style={{ marginTop: 6, fontSize: 26, fontWeight: 700, color: t.success }}>
              {status}
            </div>
          </div>
        </div>
        <div
          style={{
            padding: "16px 30px",
            borderRadius: t.radiusPill,
            backgroundColor: t.success,
            color: "#FFF",
            fontSize: 28,
            fontWeight: 900,
          }}
        >
          接听
        </div>
      </div>
    </AbsoluteFill>
  );
};

// RB115: LatticeLoader 点阵晶格科技加载核心
export const RB115LatticeLoaderSchema = z.object({
  ...Base,
  transparentBg: z.boolean().default(true),
  label: z.string().default("AI 全网匹配采购决策人中..."),
  cueFrames: z.array(z.number()).optional(),
});
export const RB115LatticeLoader: React.FC<z.infer<typeof RB115LatticeLoaderSchema>> = ({
  theme,
  transparentBg,
  label,
  cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 0)), fps, config: { damping: 14, stiffness: 140 } });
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
        opacity: (transparentBg ? exit : 1) * pop,
      }}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 58px)", gap: 24, marginBottom: 46, transform: `scale(${pop})` }}>
        {Array.from({ length: 16 }, (_, i) => {
          const p = 0.25 + 0.75 * Math.abs(Math.sin(frame * 0.18 + i * 0.45));
          return (
            <div
              key={i}
              style={{
                width: 58,
                height: 58,
                borderRadius: t.radiusInner,
                backgroundColor: t.accent,
                opacity: p,
                transform: `scale(${0.6 + p * 0.4})`,
              }}
            />
          );
        })}
      </div>
      <div style={{ fontSize: 46, fontWeight: 900, color: "#FFFFFF", textShadow: "0 4px 18px rgba(0,0,0,0.85)" }}>{label}</div>
    </AbsoluteFill>
  );
};
