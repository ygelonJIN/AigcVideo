import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell } from "./_shared";

export const AA30KineticBadgeShowcaseSchema = z.object({
  theme: ThemeIdSchema.default("editorial_gold"),
  transparentBg: z.boolean().default(true),
  eyebrow: z.string().default("MILESTONE UNLOCKED"),
  badgeCode: z.string().default("PRO"),
  title: z.string().default("企业全包合规认证达成"),
  perks: z.array(z.string()).default(["正规主体与公户就绪", "财税法务护城河建立", "品牌溢价承接大单"]),
});

export type AA30KineticBadgeShowcaseProps = z.infer<typeof AA30KineticBadgeShowcaseSchema>;

export const AA30KineticBadgeShowcase: React.FC<AA30KineticBadgeShowcaseProps> = ({
  theme,
  transparentBg,
  eyebrow,
  badgeCode,
  title,
  perks,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const badgeSp = spring({ frame: frame - 6, fps, config: { damping: 11, stiffness: 140 } });
  const rotY = interpolate(badgeSp, [0, 1], [180, 0]);
  const raysRot = frame * 0.8;

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 68px",
          perspective: 1200,
        }}
      >
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 24,
            fontWeight: 900,
            letterSpacing: "0.26em",
            color: t.accentSecondary,
            marginBottom: 42,
          }}
        >
          {eyebrow}
        </div>

        {/* 3D 旋入徽章 + 放射光环 */}
        <div style={{ position: "relative", width: 420, height: 420, marginBottom: 48 }}>
          <svg
            width={420}
            height={420}
            viewBox="0 0 420 420"
            style={{ position: "absolute", inset: 0, transform: `rotate(${raysRot}deg)` }}
          >
            <circle
              cx={210}
              cy={210}
              r={196}
              fill="none"
              stroke={t.accent}
              strokeWidth={4}
              strokeDasharray="18 18"
              opacity={0.7}
            />
            <circle
              cx={210}
              cy={210}
              r={164}
              fill="none"
              stroke={t.accentSecondary}
              strokeWidth={2}
              strokeDasharray="6 14"
              opacity={0.55}
            />
          </svg>

          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 280,
              height: 280,
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${t.accent}, ${t.accentSecondary})`,
              border: `6px solid ${t.surface}`,
              boxShadow: `0 28px 80px ${t.accentGlow}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              color: "#FFFFFF",
              transform: `translate(-50%, -50%) scale(${badgeSp}) rotateY(${rotY}deg)`,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800, opacity: 0.9 }}>
              VERIFIED
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 92, fontWeight: 900, lineHeight: 1 }}>
              {badgeCode}
            </div>
          </div>
        </div>

        <div
          style={{
            fontSize: 54,
            fontWeight: 900,
            color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)",
            textAlign: "center",
            marginBottom: 42,
          }}
        >
          {title}
        </div>

        {/* 3 项认证指标逐条点亮 */}
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
          {perks.map((pk, idx) => {
            const sp = spring({
              frame: frame - (30 + idx * 12),
              fps,
              config: { damping: 14, stiffness: 165 },
            });
            return (
              <div
                key={idx}
                style={{
                  padding: "26px 34px",
                  borderRadius: t.radiusInner,
                  background: t.surface,
                  border: `2px solid ${t.borderStrong}`,
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  transform: `translateY(${interpolate(sp, [0, 1], [36, 0])}px)`,
                  opacity: sp,
                }}
              >
                <span
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: "50%",
                    background: t.success,
                    color: "#FFFFFF",
                    fontSize: 24,
                    fontWeight: 900,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  ✓
                </span>
                <span style={{ fontSize: 32, fontWeight: 800, color: t.ink }}>{pk}</span>
              </div>
            );
          })}
        </div>
      </div>
    </StageShell>
  );
};
