import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

/* ==================== A35 (原 AA33): 热敏小票逐行打印账单 ==================== */
export const AA33ReceiptCostBreakdownSchema = z.object({
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
  storeName: z.string().default("手艺人隐形成本清单"),
  items: z
    .array(z.object({ label: z.string(), cost: z.string() }))
    .default([
      { label: "无资质丢单损失", cost: "-¥180,000" },
      { label: "低价内卷利润折损", cost: "-¥95,000" },
      { label: "财税不合规补缴风险", cost: "-¥64,000" },
      { label: "老板亲力亲为时间耗损", cost: "-¥120,000" },
    ]),
  totalLabel: z.string().default("年均白白流失"),
  totalValue: z.string().default("¥459,000"),

  cueFrames: z.array(z.number()).optional(),
});

export const AA33ReceiptCostBreakdown: React.FC<z.infer<typeof AA33ReceiptCostBreakdownSchema>> = ({
  theme,
  transparentBg,
  storeName,
  items,
  totalLabel,
  totalValue,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const printEnd = cueFrames?.[items.length] ?? cueFrames?.[1] ?? 56;
  const printH = interpolate(frame, [cueFrames?.[0] ?? 6, printEnd], [120, 1080], clamp);
  const totalSp = spring({ frame: frame - (cueFrames?.[items.length] ?? cueFrames?.[1] ?? 60), fps, config: { damping: 12, stiffness: 200 } });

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
        }}
      >
        <div
          style={{
            width: 820,
            height: 28,
            borderRadius: 14,
            background: t.borderStrong,
            boxShadow: "0 10px 24px rgba(0,0,0,0.45)",
            zIndex: 2,
          }}
        />
        <div
          style={{
            width: 760,
            maxHeight: printH,
            overflow: "hidden",
            background: t.paper,
            color: t.paperInk,
            padding: "46px 46px 56px",
            boxShadow: "0 36px 80px rgba(0,0,0,0.45)",
            borderBottomLeftRadius: t.radiusInner,
            borderBottomRightRadius: t.radiusInner,
          }}
        >
          <div
            style={{
              textAlign: "center",
              borderBottom: `3px dashed ${t.paperInk}`,
              paddingBottom: 24,
              marginBottom: 30,
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.inkMuted }}>RECEIPT #2026-AUDIT</div>
            <div style={{ fontSize: 44, fontWeight: 900, marginTop: 8 }}>{storeName}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 26, marginBottom: 34 }}>
            {items.map((it, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: 30,
                  fontWeight: 800,
                }}
              >
                <span>{it.label}</span>
                <span style={{ fontFamily: FONT_MONO, color: t.danger }}>{it.cost}</span>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: `3px dashed ${t.paperInk}`,
              paddingTop: 28,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              transform: `scale(${interpolate(totalSp, [0, 1], [0.9, 1])})`,
              opacity: totalSp,
            }}
          >
            <span style={{ fontSize: 34, fontWeight: 900 }}>{totalLabel}</span>
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 64,
                fontWeight: 900,
                color: t.danger,
                border: `4px solid ${t.danger}`,
                padding: "6px 18px",
                borderRadius: t.radiusInner,
              }}
            >
              {totalValue}
            </span>
          </div>
        </div>
      </div>
    </StageShell>
  );
};

/* ==================== A36 (原 AA48): 知识星云图谱多级辐射 ==================== */
export const AA52DocumentaryStatBarSchema = z.object({
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
  kicker: z.string().default("DOCUMENTARY DATA RACE"),
  title: z.string().default("不同经营形态年均净利对比"),
  bars: z
    .array(z.object({ label: z.string(), val: z.number(), display: z.string(), winner: z.boolean() }))
    .default([
      { label: "企业全包合规模式", val: 96, display: "¥240万", winner: true },
      { label: "传统小型工作室", val: 58, display: "¥95万", winner: false },
      { label: "个人独立接散单", val: 30, display: "¥36万", winner: false },
      { label: "纯平台挂靠派单", val: 18, display: "¥21万", winner: false },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const AA52DocumentaryStatBar: React.FC<z.infer<typeof AA52DocumentaryStatBarSchema>> = ({
  theme,
  transparentBg,
  kicker,
  title,
  bars,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 58px" }}>
        <div
          style={{
            width: "100%",
            borderRadius: t.radiusCard,
            background: t.surface,
            border: `${t.borderWidth}px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
            padding: "54px 46px",
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.accentSecondary, fontWeight: 800, marginBottom: 12 }}>
            {kicker}
          </div>
          <div style={{ fontSize: 46, fontWeight: 900, color: t.ink, marginBottom: 46 }}>{title}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
            {bars.map((b, idx) => {
              const barStart = cueFrames?.[idx] ?? 10;
              const pct = interpolate(frame, [barStart, barStart + 42], [0, b.val], clamp);
              const eased = 1 - Math.pow(1 - pct / 100, 3);
              return (
                <div key={idx}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                    <span style={{ fontSize: 30, fontWeight: 800, color: b.winner ? t.accent : t.ink }}>{b.label}</span>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 32, fontWeight: 900, color: b.winner ? t.accent : t.inkMuted }}>
                      {b.display}
                    </span>
                  </div>
                  <div style={{ height: 32, borderRadius: t.radiusInner, background: t.surfaceSub, overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${eased * 100}%`,
                        height: "100%",
                        background: b.winner ? t.accent : t.borderStrong,
                      }}
                    />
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

/* ==================== A41 (原 AA86): 多屏幕斜切瀑布流演示 ==================== */
export const AA86MultiScreenFlowSchema = z.object({
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
  title: z.string().default("全套企业数字化交付界面"),
  screens: z
    .array(z.object({ tag: z.string(), title: z.string(), stat: z.string() }))
    .default([
      { tag: "SCREEN 01", title: "品牌官网门户", stat: "信任度 +200%" },
      { tag: "SCREEN 02", title: "财税合规中台", stat: "对公开票 0 阻滞" },
      { tag: "SCREEN 03", title: "SOP 交付看板", stat: "团队并发 5×" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const AA86MultiScreenFlow: React.FC<z.infer<typeof AA86MultiScreenFlowSchema>> = ({
  theme,
  transparentBg,
  title,
  screens,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", top: 220, left: 60, right: 60, fontSize: 50, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)" }}>
        {title}
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 32, padding: "120px 64px 0" }}>
        {screens.map((sc, idx) => {
          const sp = spring({ frame: frame - (cueFrames?.[idx] ?? (10 + idx * 14)), fps, config: { damping: 14, stiffness: 140 } });
          return (
            <div
              key={idx}
              style={{
                borderRadius: t.radiusCard,
                background: t.surface,
                border: `${t.borderWidth}px solid ${idx === 2 ? t.accent : t.borderStrong}`,
                boxShadow: t.cardShadow,
                padding: "36px 40px",
                transform: `translateX(${interpolate(sp, [0, 1], [160, (idx - 1) * 28])}px) rotate(-2deg)`,
                opacity: sp,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.accent, fontWeight: 900, marginBottom: 10 }}>{sc.tag}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 38, fontWeight: 900, color: t.ink }}>{sc.title}</span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 900, color: t.success }}>{sc.stat}</span>
              </div>
            </div>
          );
        })}
      </div>
    </StageShell>
  );
};
