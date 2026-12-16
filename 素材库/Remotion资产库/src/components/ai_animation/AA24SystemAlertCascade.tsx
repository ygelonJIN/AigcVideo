import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA24SystemAlertCascadeSchema = z.object({
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
  alerts: z
    .array(z.object({ code: z.string(), title: z.string(), msg: z.string() }))
    .default([
      { code: "ERR 0x01", title: "私账收款预警", msg: "大额高频私账流水触发税务风控提示" },
      { code: "ERR 0x02", title: "资质缺失报错", msg: "无法提供对公专票，流失 35 万意向订单" },
      { code: "ERR 0x03", title: "交付过载告警", msg: "核心手艺人排期已满，团队无法承接" },
    ]),
  resolvedTitle: z.string().default("合规全包体系已接管"),
  resolvedDesc: z.string().default("3 项系统级瓶颈全部清零修复"),

  cueFrames: z.array(z.number()).optional(),
});

export type AA24SystemAlertCascadeProps = z.infer<typeof AA24SystemAlertCascadeSchema>;

export const AA24SystemAlertCascade: React.FC<AA24SystemAlertCascadeProps> = ({
  theme,
  transparentBg,
  alerts,
  resolvedTitle,
  resolvedDesc,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  // 第 66 帧触发全部清零修复
  const resolveSp = spring({ frame: frame - 66, fps, config: { damping: 14, stiffness: 150 } });
  const alertsFade = interpolate(frame, [62, 72], [1, 0], clamp);

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      {/* 连环报错弹窗 */}
      <div style={{ position: "absolute", inset: 0, opacity: alertsFade }}>
        {alerts.map((al, idx) => {
          const sp = spring({
            frame: frame - (cueFrames?.[idx] ?? (8 + idx * 14)),
            fps,
            config: { damping: 12, stiffness: 200 },
          });
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                left: 68 + idx * 34,
                top: 460 + idx * 230,
                width: 840,
                borderRadius: t.radiusCard,
                background: t.surface,
                border: `2.5px solid ${t.danger}`,
                boxShadow: "0 30px 70px rgba(0,0,0,0.5)",
                overflow: "hidden",
                transform: `scale(${interpolate(sp, [0, 1], [0.84, 1])})`,
                opacity: sp,
              }}
            >
              <div
                style={{
                  padding: "16px 26px",
                  background: t.danger,
                  color: "#FFFFFF",
                  fontFamily: FONT_MONO,
                  fontSize: 22,
                  fontWeight: 900,
                  display: "flex",
                  justifyContent: "space-between",
                }}
              >
                <span>⚠ SYSTEM WARNING</span>
                <span>{al.code}</span>
              </div>
              <div style={{ padding: "28px 30px" }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: t.ink, marginBottom: 10 }}>
                  {al.title}
                </div>
                <div style={{ fontSize: 26, color: t.inkMuted }}>{al.msg}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 修复完成绿卡 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "0 68px",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: "100%",
            borderRadius: t.radiusCard,
            background: t.surface,
            border: `3px solid ${t.success}`,
            padding: "70px 54px",
            textAlign: "center",
            boxShadow: "0 40px 100px rgba(0,0,0,0.55)",
            transform: `scale(${interpolate(resolveSp, [0, 1], [0.8, 1])})`,
            opacity: resolveSp,
          }}
        >
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: "50%",
              background: t.success,
              color: "#FFFFFF",
              fontSize: 68,
              fontWeight: 900,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              margin: "0 auto 32px",
            }}
          >
            ✓
          </div>
          <div style={{ fontSize: 52, fontWeight: 900, color: t.ink, marginBottom: 16 }}>
            {resolvedTitle}
          </div>
          <div style={{ fontSize: 32, color: t.inkMuted }}>{resolvedDesc}</div>
        </div>
      </div>
    </StageShell>
  );
};
