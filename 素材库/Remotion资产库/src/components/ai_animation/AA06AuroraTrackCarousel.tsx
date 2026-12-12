import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA06AuroraTrackCarouselSchema = z.object({
  theme: ThemeIdSchema.default("jack_purple"),
  transparentBg: z.boolean().default(false),
  tag: z.string().default("AURORA FOCUS TRACK"),
  title: z.string().default("为什么专业手艺人必须"),
  highlightWord: z.string().default("产品化 + 公司化"),
  points: z
    .array(z.string())
    .default(["客单价突破个人时间天花板", "合规主体承接大客户对公采购", "SOP 沉淀让交付脱离纯靠本人"]),
});

export type AA06AuroraTrackCarouselProps = z.infer<typeof AA06AuroraTrackCarouselSchema>;

export const AA06AuroraTrackCarousel: React.FC<AA06AuroraTrackCarouselProps> = ({
  theme,
  transparentBg,
  tag,
  title,
  highlightWord,
  points,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const mainSp = spring({ frame, fps, config: { damping: 15, stiffness: 130 } });
  const highlightSweep = interpolate(frame, [20, 44], [0, 100], clamp);
  const orbX = Math.sin(frame * 0.05) * 90;
  const orbY = Math.cos(frame * 0.04) * 50;

  return (
    <StageShell theme={theme} transparentBg={transparentBg} radialGlow={false}>
      {!transparentBg && (
        <>
          <div
            style={{
              position: "absolute",
              left: 140 + orbX,
              top: 320 + orbY,
              width: 620,
              height: 620,
              borderRadius: "50%",
              background: t.accent,
              filter: "blur(140px)",
              opacity: 0.35,
            }}
          />
          <div
            style={{
              position: "absolute",
              right: 80 - orbX,
              bottom: 340 - orbY,
              width: 560,
              height: 560,
              borderRadius: "50%",
              background: t.accentSecondary,
              filter: "blur(140px)",
              opacity: 0.28,
            }}
          />
        </>
      )}

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 68px",
        }}
      >
        <div
          style={{
            borderRadius: t.radiusCard,
            background: t.surface,
            border: `2px solid ${t.borderStrong}`,
            padding: "62px 54px",
            boxShadow: `0 40px 96px rgba(0,0,0,0.42)`,
            transform: `scale(${interpolate(mainSp, [0, 1], [0.92, 1])}) translateY(${interpolate(mainSp, [0, 1], [50, 0])}px)`,
            opacity: mainSp,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.22em",
              color: t.accent,
              marginBottom: 24,
            }}
          >
            {tag}
          </div>

          <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.28, color: t.ink }}>
            {title}
          </div>

          {/* 荧光笔扫过高亮 */}
          <div style={{ position: "relative", display: "inline-block", marginTop: 14, marginBottom: 46 }}>
            <div
              style={{
                position: "absolute",
                left: -10,
                right: -10,
                bottom: 4,
                height: 28,
                borderRadius: t.radiusInner,
                background: `linear-gradient(90deg, ${t.accentGlow}, ${t.accentSecondary})`,
                width: `calc(${highlightSweep}% + 20px)`,
                opacity: 0.55,
              }}
            />
            <span
              style={{
                position: "relative",
                fontSize: 60,
                fontWeight: 900,
                color: t.accent,
              }}
            >
              {highlightWord}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {points.map((pt, idx) => {
              const sp = spring({
                frame: frame - (30 + idx * 14),
                fps,
                config: { damping: 14, stiffness: 150 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    padding: "24px 28px",
                    borderRadius: t.radiusInner,
                    background: t.surfaceSub,
                    border: `1.5px solid ${t.border}`,
                    transform: `translateX(${interpolate(sp, [0, 1], [60, 0])}px)`,
                    opacity: sp,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: t.radiusInner,
                      background: t.accent,
                      color: "#FFFFFF",
                      fontFamily: FONT_MONO,
                      fontSize: 22,
                      fontWeight: 900,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      flexShrink: 0,
                    }}
                  >
                    0{idx + 1}
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 700, color: t.ink, lineHeight: 1.35 }}>
                    {pt}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StageShell>
  );
};
