import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA22PhoneLandscapeDashSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  dashTitle: z.string().default("LANDSCAPE TELEMETRY · 实时看板"),
  bars: z.array(z.number()).default([38, 52, 61, 74, 88, 96]),
  metricBig: z.string().default("99.4%"),
  metricSub: z.string().default("全链路合规交付达标率"),

  cueFrames: z.array(z.number()).optional(),
});

export type AA22PhoneLandscapeDashProps = z.infer<typeof AA22PhoneLandscapeDashSchema>;

export const AA22PhoneLandscapeDash: React.FC<AA22PhoneLandscapeDashProps> = ({
  theme,
  transparentBg,
  dashTitle,
  bars,
  metricBig,
  metricSub,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  // 从竖姿平滑旋横 90 度展示宽屏看板
  const rotateSp = spring({ frame: frame - 10, fps, config: { damping: 16, stiffness: 100 } });
  const rz = interpolate(rotateSp, [0, 1], [-18, 0]);
  const scale = interpolate(rotateSp, [0, 1], [0.82, 1]);

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 44px",
          perspective: 1200,
        }}
      >
        {/* 横屏真机壳（真实 3D 透视 + 分层 Z 轴） */}
        <div
          style={{
            width: 980,
            height: 560,
            borderRadius: 64,
            background: t.surface,
            border: `10px solid ${t.borderStrong}`,
            boxShadow: `0 44px 100px rgba(0,0,0,0.55), 0 0 50px ${t.accentGlow}`,
            padding: "44px 52px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            transformStyle: "preserve-3d",
            transform: `rotateX(${interpolate(rotateSp, [0, 1], [20, 8])}deg) rotateY(${interpolate(rotateSp, [0, 1], [-18, -6])}deg) rotate(${rz}deg) scale(${scale})`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", transform: "translateZ(20px)" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800, color: t.accentSecondary }}>
              {dashTitle}
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.success, fontWeight: 800 }}>
              ● LIVE SYNC
            </div>
          </div>

          <div style={{ display: "flex", gap: 40, alignItems: "flex-end", height: 340, transformStyle: "preserve-3d" }}>
            {/* 左侧大指标 */}
            <div style={{ width: 320, transform: "translateZ(42px)" }}>
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 104,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: t.accent,
                }}
              >
                {metricBig}
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: t.ink, marginTop: 18 }}>
                {metricSub}
              </div>
            </div>

            {/* 右侧柱状图 */}
            <div
              style={{
                flex: 1,
                height: "100%",
                display: "flex",
                alignItems: "flex-end",
                gap: 22,
                padding: "20px 24px",
                borderRadius: t.radiusCard,
                background: t.surfaceSub,
                border: `1.5px solid ${t.border}`,
              }}
            >
              {bars.map((val, idx) => {
                const hPct = interpolate(frame, [(cueFrames?.[idx] ?? (24 + idx * 6)), (cueFrames?.[idx] ?? (24 + idx * 6)) + 24], [0, val], clamp);
                return (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      height: `${hPct}%`,
                      borderRadius: t.radiusInner,
                      background:
                        idx === bars.length - 1
                          ? `linear-gradient(180deg, ${t.accentSecondary}, ${t.accent})`
                          : t.accent,
                      opacity: idx === bars.length - 1 ? 1 : 0.65,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </StageShell>
  );
};
