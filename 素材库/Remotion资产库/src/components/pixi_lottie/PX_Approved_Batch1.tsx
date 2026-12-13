import React from "react";
import { useCurrentFrame } from "remotion";
import { z } from "zod";
import { pxBaseProps, PXFloatingHeader, PXStage, THEMES } from "./PX_Shared";

// ============================================================================
// A102 (原 PX44): Lottie 三齿轮精密咬合引擎 (Gear Interlock)
// ============================================================================
export const PX44LottieGearInterlockSchema = z.object({
  ...pxBaseProps,
  title: z.string().default("三大模块精密咬合运转"),
});

export const PX44LottieGearInterlock: React.FC<z.infer<typeof PX44LottieGearInterlockSchema>> = ({
  theme,
  transparentBg,
  title,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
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
      <text x="0" y="10" textAnchor="middle" fill={t.ink} fontSize="30" fontWeight="900">
        {label}
      </text>
    </g>
  );

  return (
    <PXStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <PXFloatingHeader badge="LOTTIE · 协同齿轮" title={title} t={t} />
        <svg width="860" height="700" viewBox="0 0 860 700" style={{ overflow: "visible" }}>
          {renderGear(300, 260, 145, 12, rotA, t.accent, "商业化")}
          {renderGear(565, 365, 118, 10, rotB, t.accentSecondary, "企业化")}
          {renderGear(335, 535, 102, 8, rotC, t.success, "合规化")}
        </svg>
      </div>
    </PXStage>
  );
};
