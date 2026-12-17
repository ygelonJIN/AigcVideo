import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA21PhoneChatStampDramaSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  contactName: z.string().default("大客户采购总监"),
  messages: z
    .array(z.object({ fromSelf: z.boolean(), text: z.string() }))
    .default([
      { fromSelf: false, text: "方案很认可，但这笔 28 万的年框必须走对公合同和专票。" },
      { fromSelf: true, text: "没问题，我们全套企业主体、资质和标准交付 SOP 都已就绪。" },
      { fromSelf: false, text: "太稳了！今天下午发合同，明天安排首付款。" },
    ]),
  stampLabel: z.string().default("已签单成交"),

  cueFrames: z.array(z.number()).optional(),
});

export type AA21PhoneChatStampDramaProps = z.infer<typeof AA21PhoneChatStampDramaSchema>;

export const AA21PhoneChatStampDrama: React.FC<AA21PhoneChatStampDramaProps> = ({
  theme,
  transparentBg,
  contactName,
  messages,
  stampLabel,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const stampFrame = 72;
  const stampSp = spring({ frame: frame - stampFrame, fps, config: { damping: 10, stiffness: 250 } });
  const shake =
    frame >= stampFrame + 2 && frame <= stampFrame + 12
      ? Math.sin((frame - stampFrame) * 2.6) * (stampFrame + 12 - frame) * 1.5
      : 0;

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transform: `translate(${shake}px, ${shake * 0.5}px)`,
        }}
      >
        <div
          style={{
            width: 720,
            height: 1360,
            borderRadius: 72,
            background: t.surface,
            border: `10px solid ${t.borderStrong}`,
            boxShadow: "0 48px 110px rgba(0,0,0,0.55)",
            overflow: "hidden",
            position: "relative",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* 顶部聊天栏 */}
          <div
            style={{
              padding: "64px 36px 26px",
              background: t.surfaceSub,
              borderBottom: `1.5px solid ${t.border}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ fontSize: 34, fontWeight: 900, color: t.ink }}>{contactName}</div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.success, fontWeight: 800 }}>
              ● ONLINE
            </div>
          </div>

          {/* 聊天气泡区 */}
          <div style={{ flex: 1, padding: "40px 32px", display: "flex", flexDirection: "column", gap: 28 }}>
            {messages.map((m, idx) => {
              const start = cueFrames?.[idx] ?? (10 + idx * 20);
              const sp = spring({
                frame: frame - start,
                fps,
                config: { damping: 13, stiffness: 170 },
              });
              return (
                <div
                  key={idx}
                  style={{
                    alignSelf: m.fromSelf ? "flex-end" : "flex-start",
                    maxWidth: "84%",
                    padding: "26px 30px",
                    borderRadius: t.radiusCard,
                    borderBottomRightRadius: m.fromSelf ? 8 : 28,
                    borderBottomLeftRadius: m.fromSelf ? 28 : 8,
                    background: m.fromSelf ? t.accent : t.surfaceSub,
                    color: m.fromSelf ? "#FFFFFF" : t.ink,
                    border: m.fromSelf ? "none" : `1.5px solid ${t.borderStrong}`,
                    fontSize: 30,
                    fontWeight: 700,
                    lineHeight: 1.45,
                    transform: `translateY(${interpolate(sp, [0, 1], [48, 0])}px) scale(${interpolate(sp, [0, 1], [0.9, 1])})`,
                    opacity: sp,
                  }}
                >
                  {m.text}
                </div>
              );
            })}
          </div>

          {/* 权威盖章特效 */}
          <div
            style={{
              position: "absolute",
              right: 52,
              bottom: 180,
              border: `8px solid ${t.success}`,
              color: t.success,
              background: t.surface,
              padding: "18px 34px",
              borderRadius: t.radiusInner,
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: "0.12em",
              transform: `rotate(-12deg) scale(${interpolate(stampSp, [0, 1], [2.6, 1])})`,
              opacity: interpolate(frame, [stampFrame, stampFrame + 4], [0, 1], clamp),
              boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
            }}
          >
            {stampLabel}
          </div>
        </div>
      </div>
    </StageShell>
  );
};
