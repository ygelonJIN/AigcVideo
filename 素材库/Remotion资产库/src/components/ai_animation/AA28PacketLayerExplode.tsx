import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell } from "./_shared";

export const AA28PacketLayerExplodeSchema = z.object({
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
  kicker: z.string().default("3D LAYER EXPLODE · PROTOCOL STACK"),
  title: z.string().default("全包企业化四层封装拆解"),
  layers: z
    .array(z.object({ code: z.string(), name: z.string(), meta: z.string() }))
    .default([
      { code: "L4 · APP", name: "品牌获客与成交层", meta: "高溢价展示 + 线索漏斗" },
      { code: "L3 · OPS", name: "标准交付与团队层", meta: "SOP 流程 + 质量验收" },
      { code: "L2 · LEGAL", name: "财税与合同风控层", meta: "对公结算 + 知识产权" },
      { code: "L1 · BASE", name: "企业主体与资质底座", meta: "主体架构 + 长期信用" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export type AA28PacketLayerExplodeProps = z.infer<typeof AA28PacketLayerExplodeSchema>;

export const AA28PacketLayerExplode: React.FC<AA28PacketLayerExplodeProps> = ({
  theme,
  transparentBg,
  kicker,
  title,
  layers,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  // 从叠合态爆裂展开
  const explodeSp = spring({ frame: frame - 14, fps, config: { damping: 14, stiffness: 105 } });

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", top: 220, left: 68, right: 68 }}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.2em",
            color: t.accentSecondary,
            marginBottom: 12,
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontSize: 52,
            fontWeight: 900,
            color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)",
          }}
        >
          {title}
        </div>
      </div>

      {/* 3D 等距分层舞台 */}
      <div
        style={{
          position: "absolute",
          top: 470,
          left: 0,
          right: 0,
          height: 1120,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          perspective: 1400,
        }}
      >
        {layers.map((layer, idx) => {
          const offsetFromCenter = idx - 1.5; // -1.5, -0.5, 0.5, 1.5
          const ySpread = interpolate(explodeSp, [0, 1], [offsetFromCenter * 36, offsetFromCenter * 235]);
          const isTop = idx === 0;
          const labelSp = spring({
            frame: frame - (cueFrames?.[idx] ?? (28 + idx * 10)),
            fps,
            config: { damping: 15, stiffness: 150 },
          });

          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                width: 820,
                padding: "36px 42px",
                borderRadius: t.radiusCard,
                background: isTop ? t.accent : t.surface,
                border: `2.5px solid ${isTop ? t.accentSecondary : t.borderStrong}`,
                boxShadow: isTop
                  ? `0 30px 70px ${t.accentGlow}`
                  : "0 24px 60px rgba(0,0,0,0.45)",
                transform: `translateY(${ySpread}px) rotateX(18deg) rotateZ(-4deg)`,
                zIndex: 10 - idx,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 20,
                    fontWeight: 800,
                    color: isTop ? "rgba(255,255,255,0.85)" : t.accent,
                    marginBottom: 8,
                  }}
                >
                  {layer.code}
                </div>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 900,
                    color: isTop ? "#FFFFFF" : t.ink,
                  }}
                >
                  {layer.name}
                </div>
              </div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: isTop ? "rgba(255,255,255,0.92)" : t.inkMuted,
                  opacity: labelSp,
                  transform: `translateX(${interpolate(labelSp, [0, 1], [30, 0])}px)`,
                }}
              >
                {layer.meta}
              </div>
            </div>
          );
        })}
      </div>
    </StageShell>
  );
};
