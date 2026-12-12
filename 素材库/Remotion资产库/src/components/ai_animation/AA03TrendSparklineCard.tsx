import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA03TrendSparklineCardSchema = z.object({
  theme: ThemeIdSchema.default("jack_purple"),
  transparentBg: z.boolean().default(false),
  badge: z.string().default("REVENUE VELOCITY"),
  title: z.string().default("企业化转型后月营收曲线"),
  peakLabel: z.string().default("峰值 ¥186万/月"),
  bannerText: z.string().default("第 3 个月起进入复利加速期"),
  points: z.array(z.number()).default([18, 24, 29, 46, 68, 84, 96]),
  labels: z.array(z.string()).default(["M1", "M2", "M3", "M4", "M5", "M6", "M7"]),
});

export type AA03TrendSparklineCardProps = z.infer<typeof AA03TrendSparklineCardSchema>;

export const AA03TrendSparklineCard: React.FC<AA03TrendSparklineCardProps> = ({
  theme,
  transparentBg,
  badge,
  title,
  peakLabel,
  bannerText,
  points,
  labels,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const cardSp = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const drawProgress = interpolate(frame, [14, 62], [0, 1], clamp);
  const bannerSp = spring({ frame: frame - 56, fps, config: { damping: 14, stiffness: 170 } });

  const chartW = 760;
  const chartH = 420;
  const padX = 40;
  const padY = 36;

  const coords = points.map((v, i) => {
    const x = padX + (i / Math.max(1, points.length - 1)) * (chartW - padX * 2);
    const y = chartH - padY - (v / 100) * (chartH - padY * 2);
    return { x, y, v };
  });

  const pathD = coords
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = coords[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(" ");

  const areaD = `${pathD} L ${coords[coords.length - 1].x} ${chartH - padY} L ${coords[0].x} ${chartH - padY} Z`;
  const totalLen = 1400;
  const lastPt = coords[coords.length - 1];
  const pulse = 1 + Math.sin(frame * 0.25) * 0.22;

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 64px",
        }}
      >
        <div
          style={{
            width: "100%",
            borderRadius: t.radiusCard,
            background: t.surface,
            border: `2px solid ${t.borderStrong}`,
            padding: "56px 52px",
            boxShadow: "0 36px 84px rgba(0,0,0,0.38)",
            transform: `translateY(${interpolate(cardSp, [0, 1], [60, 0])}px)`,
            opacity: cardSp,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.2em",
              color: t.accent,
              marginBottom: 14,
            }}
          >
            {badge}
          </div>
          <div style={{ fontSize: 48, fontWeight: 900, color: t.ink, marginBottom: 42 }}>
            {title}
          </div>

          <div style={{ position: "relative", width: chartW, height: chartH + 46, margin: "0 auto" }}>
            <svg width={chartW} height={chartH} viewBox={`0 0 ${chartW} ${chartH}`}>
              <defs>
                <linearGradient id="aa03Area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={t.accent} stopOpacity={0.38} />
                  <stop offset="100%" stopColor={t.accent} stopOpacity={0.02} />
                </linearGradient>
                <clipPath id="aa03RevealClip">
                  <rect x={0} y={0} width={chartW * drawProgress} height={chartH} />
                </clipPath>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((g, idx) => (
                <line
                  key={idx}
                  x1={padX}
                  x2={chartW - padX}
                  y1={padY + (chartH - padY * 2) * g}
                  y2={padY + (chartH - padY * 2) * g}
                  stroke={t.border}
                  strokeDasharray="6 8"
                  strokeWidth={1.5}
                />
              ))}

              <path d={areaD} fill="url(#aa03Area)" clipPath="url(#aa03RevealClip)" />
              <path
                d={pathD}
                fill="none"
                stroke={t.accent}
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={totalLen}
                strokeDashoffset={totalLen * (1 - drawProgress)}
              />

              {coords.map((p, idx) => {
                const ptVisible = drawProgress >= idx / (coords.length - 1);
                return (
                  <circle
                    key={idx}
                    cx={p.x}
                    cy={p.y}
                    r={idx === coords.length - 1 ? 12 : 7}
                    fill={idx === coords.length - 1 ? t.accentSecondary : t.surface}
                    stroke={t.accent}
                    strokeWidth={4}
                    opacity={ptVisible ? 1 : 0}
                  />
                );
              })}

              {drawProgress > 0.96 && (
                <circle
                  cx={lastPt.x}
                  cy={lastPt.y}
                  r={22 * pulse}
                  fill="none"
                  stroke={t.accentSecondary}
                  strokeWidth={3}
                  opacity={0.65}
                />
              )}
            </svg>

            {/* 峰值气泡 */}
            <div
              style={{
                position: "absolute",
                right: 16,
                top: 0,
                padding: "12px 24px",
                borderRadius: t.radiusInner,
                background: t.accent,
                color: "#FFFFFF",
                fontFamily: FONT_MONO,
                fontSize: 24,
                fontWeight: 800,
                transform: `scale(${bannerSp})`,
                opacity: bannerSp,
                boxShadow: `0 12px 28px ${t.accentGlow}`,
              }}
            >
              {peakLabel}
            </div>

            {/* X轴标签 */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: `8px ${padX - 10}px 0`,
                fontFamily: FONT_MONO,
                fontSize: 22,
                color: t.inkMuted,
                fontWeight: 700,
              }}
            >
              {labels.map((lb, idx) => (
                <span key={idx}>{lb}</span>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: 40,
              padding: "24px 32px",
              borderRadius: t.radiusInner,
              background: t.surfaceSub,
              borderLeft: `8px solid ${t.accent}`,
              fontSize: 30,
              fontWeight: 800,
              color: t.ink,
              transform: `translateY(${interpolate(bannerSp, [0, 1], [24, 0])}px)`,
              opacity: bannerSp,
            }}
          >
            {bannerText}
          </div>
        </div>
      </div>
    </StageShell>
  );
};
