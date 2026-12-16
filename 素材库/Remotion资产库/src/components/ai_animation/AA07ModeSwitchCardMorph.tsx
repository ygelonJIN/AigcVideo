import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell } from "./_shared";

export const AA07ModeSwitchCardMorphSchema = z.object({
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
  modeALabel: z.string().default("个人散单模式"),
  modeBLabel: z.string().default("企业全包模式"),
  modeAItems: z.array(z.string()).default(["私账收款风险高", "大客户无法开发票", "停工就没有收入"]),
  modeBItems: z.array(z.string()).default(["正规对公财税合规", "品牌官网与资质齐全", "标准团队稳定交付"]),

  cueFrames: z.array(z.number()).optional(),
});

export type AA07ModeSwitchCardMorphProps = z.infer<typeof AA07ModeSwitchCardMorphSchema>;

export const AA07ModeSwitchCardMorph: React.FC<AA07ModeSwitchCardMorphProps> = ({
  theme,
  transparentBg,
  modeALabel,
  modeBLabel,
  modeAItems,
  modeBItems,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  // 第 45 帧触发模式切换
  const switchSp = spring({
    frame: frame - (cueFrames?.[1] ?? cueFrames?.[0] ?? 45),
    fps,
    config: { damping: 14, stiffness: 120 },
  });
  const isModeB = switchSp > 0.5;
  const activeItems = isModeB ? modeBItems : modeAItems;
  const rotX = interpolate(switchSp, [0, 0.5, 1], [0, 90, 0]);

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
          padding: "0 64px",
          perspective: 1200,
        }}
      >
        {/* 顶部双模式胶囊切换器 */}
        <div
          style={{
            position: "relative",
            width: 780,
            height: 92,
            borderRadius: t.radiusPill,
            background: t.surface,
            border: `2px solid ${t.borderStrong}`,
            padding: 10,
            display: "flex",
            marginBottom: 48,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 10,
              left: 10,
              width: 378,
              height: 68,
              borderRadius: t.radiusPill,
              background: isModeB ? t.accent : t.danger,
              transform: `translateX(${switchSp * 378}px)`,
              boxShadow: `0 10px 28px ${isModeB ? t.accentGlow : t.dangerSoft}`,
            }}
          />
          <div
            style={{
              flex: 1,
              zIndex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: 30,
              fontWeight: 900,
              color: !isModeB ? "#FFFFFF" : t.inkMuted,
            }}
          >
            {modeALabel}
          </div>
          <div
            style={{
              flex: 1,
              zIndex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: 30,
              fontWeight: 900,
              color: isModeB ? "#FFFFFF" : t.inkMuted,
            }}
          >
            {modeBLabel}
          </div>
        </div>

        {/* 3D 翻转重组内容卡 */}
        <div
          style={{
            width: "100%",
            borderRadius: t.radiusCard,
            background: t.surface,
            border: `2.5px solid ${isModeB ? t.accent : t.danger}`,
            padding: "56px 50px",
            transform: `rotateX(${rotX}deg)`,
            boxShadow: "0 36px 90px rgba(0,0,0,0.45)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 38,
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: "0.18em",
                color: isModeB ? t.success : t.danger,
              }}
            >
              {isModeB ? "MODE B · UPGRADED" : "MODE A · LEGACY"}
            </span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 800,
                padding: "8px 20px",
                borderRadius: t.radiusPill,
                background: isModeB ? t.accent : t.danger,
                color: "#FFFFFF",
              }}
            >
              {isModeB ? "推荐架构" : "瓶颈状态"}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {activeItems.map((item, idx) => (
              <div
                key={`${isModeB ? "b" : "a"}-${idx}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  padding: "28px 30px",
                  borderRadius: t.radiusCard,
                  background: t.surfaceSub,
                  border: `1.5px solid ${t.border}`,
                }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    background: isModeB ? t.success : t.danger,
                    color: "#FFFFFF",
                    fontSize: 28,
                    fontWeight: 900,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {isModeB ? "✓" : "✕"}
                </div>
                <div style={{ fontSize: 34, fontWeight: 800, color: t.ink }}>{item}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </StageShell>
  );
};
