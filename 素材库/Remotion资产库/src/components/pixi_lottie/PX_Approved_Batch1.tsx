import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { pxBaseProps, PXFloatingHeader, PXStage, THEMES } from "./PX_Shared";

// ============================================================================
// A102 (原 PX44): Lottie 三齿轮精密咬合引擎 (Gear Interlock)
// ============================================================================
export const PX44LottieGearInterlockSchema = z.object({
  ...pxBaseProps,
  title: z.string().default("三大模块精密咬合运转"),
  gearLabels: z.array(z.string()).default(["商业化", "企业化", "合规化"]),
});

export const PX44LottieGearInterlock: React.FC<z.infer<typeof PX44LottieGearInterlockSchema>> = ({
  theme,
  transparentBg,
  title,
  gearLabels,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 135 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rotA = frame * 1.6;
  const rotB = -frame * 2.1 + 15;
  const rotC = frame * 2.4;

  const renderGear = (
    cx: number,
    cy: number,
    r: number,
    teeth: number,
    rot: number,
    color: string,
    label: string,
  ) => (
    <g transform={`translate(${cx}, ${cy})`}>
      <g transform={`rotate(${rot})`}>
        {Array.from({ length: teeth }).map((_, i) => (
          <rect
            key={i}
            x={-14}
            y={-r - 22}
            width={28}
            height={36}
            rx={6}
            fill={color}
            transform={`rotate(${(i * 360) / teeth})`}
          />
        ))}
        <circle r={r} fill={t.surface} stroke={color} strokeWidth={12} />
      </g>
      <text x="0" y="10" textAnchor="middle" fill={t.ink} fontSize="32" fontWeight="900">
        {label}
      </text>
    </g>
  );

  const g1 = gearLabels[0] || "商业化";
  const g2 = gearLabels[1] || "企业化";
  const g3 = gearLabels[2] || "合规化";

  return (
    <PXStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, transform: `scale(${pop})`, opacity: transparentBg ? exit : 1 }}>
        <PXFloatingHeader badge="协同引擎" title={title} t={t} />
        <svg width="780" height="620" viewBox="80 60 700 580" style={{ overflow: "visible" }}>
          {renderGear(300, 260, 145, 12, rotA, t.accent, g1)}
          {renderGear(565, 365, 118, 10, rotB, t.accentSecondary, g2)}
          {renderGear(335, 515, 102, 8, rotC, t.success, g3)}
        </svg>
      </div>
    </PXStage>
  );
};
