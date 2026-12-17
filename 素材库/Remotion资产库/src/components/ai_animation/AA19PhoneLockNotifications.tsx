import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell } from "./_shared";

export const AA19PhoneLockNotificationsSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  timeText: z.string().default("09:41"),
  dateText: z.string().default("12月12日 星期六"),
  notifications: z
    .array(z.object({ app: z.string(), title: z.string(), body: z.string(), time: z.string() }))
    .default([
      { app: "对公银行", title: "收到企业汇款", body: "客户预付款 ¥68,000.00 已入公户", time: "刚刚" },
      { app: "企微线索", title: "新意向大客户", body: "某制造集团咨询年度合规全包服务", time: "2分钟前" },
      { app: "交付中心", title: "品牌主体已获批", body: "营业执照与商标受理回执已归档", time: "5分钟前" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export type AA19PhoneLockNotificationsProps = z.infer<typeof AA19PhoneLockNotificationsSchema>;

export const AA19PhoneLockNotifications: React.FC<AA19PhoneLockNotificationsProps> = ({
  theme,
  transparentBg,
  timeText,
  dateText,
  notifications,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const phoneSp = spring({ frame, fps, config: { damping: 16, stiffness: 110 } });
  const rotY = interpolate(phoneSp, [0, 1], [-22, -6]) + Math.sin(frame * 0.04) * 2.5;
  const rotX = interpolate(phoneSp, [0, 1], [16, 4]);

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          perspective: 1400,
        }}
      >
        {/* 3D 真机壳体 */}
        <div
          style={{
            width: 680,
            height: 1380,
            borderRadius: 76,
            background: t.deviceBody,
            border: `10px solid ${t.borderStrong}`,
            boxShadow: `0 50px 120px rgba(0,0,0,0.65), 0 0 60px ${t.accentGlow}`,
            padding: "28px 28px",
            position: "relative",
            overflow: "hidden",
            transform: `translateY(${interpolate(phoneSp, [0, 1], [160, 0])}px) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          }}
        >
          {/* 动态渐变壁纸 */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `radial-gradient(circle at 25% 20%, ${t.accent} 0%, transparent 55%), radial-gradient(circle at 80% 75%, ${t.accentSecondary} 0%, transparent 52%), ${t.deviceScreen}`,
              opacity: 0.72,
            }}
          />

          {/* 灵动岛 */}
          <div
            style={{
              position: "relative",
              width: 170,
              height: 40,
              borderRadius: t.radiusPill,
              background: "#000000",
              margin: "4px auto 48px",
            }}
          />

          {/* 锁屏大时钟 */}
          <div style={{ position: "relative", textAlign: "center", color: "#FFFFFF", marginBottom: 68 }}>
            <div style={{ fontSize: 28, fontWeight: 700, opacity: 0.85, marginBottom: 8 }}>
              {dateText}
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 138,
                fontWeight: 900,
                lineHeight: 1,
                letterSpacing: "-0.04em",
              }}
            >
              {timeText}
            </div>
          </div>

          {/* 连环弹入通知栈 */}
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 22 }}>
            {notifications.map((n, idx) => {
              const sp = spring({
                frame: frame - (cueFrames?.[idx] ?? (16 + idx * 20)),
                fps,
                config: { damping: 13, stiffness: 165 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    borderRadius: t.radiusCard,
                    background: t.surface,
                    color: t.ink,
                    padding: "26px 28px",
                    boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
                    transform: `translateY(${interpolate(sp, [0, 1], [120, 0])}px) scale(${interpolate(sp, [0, 1], [0.88, 1])})`,
                    opacity: sp,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 22,
                        fontWeight: 900,
                        color: t.accent,
                      }}
                    >
                      ● {n.app}
                    </span>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.inkMuted }}>
                      {n.time}
                    </span>
                  </div>
                  <div style={{ fontSize: 30, fontWeight: 900, marginBottom: 6 }}>{n.title}</div>
                  <div style={{ fontSize: 25, color: t.inkSecondary, lineHeight: 1.35 }}>{n.body}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StageShell>
  );
};
