import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

/* ==================== A43 (原 AA91): 3 层 3D 视差产品窗口错位浮起 ==================== */
export const AA91ParallaxWindowStackSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  eyebrow: z.string().default("PARALLAX WORKSPACE"),
  windows: z
    .array(z.object({ app: z.string(), title: z.string(), metric: z.string(), delta: z.string() }))
    .default([
      { app: "CRM 线索中心", title: "本周高意向企业询盘", metric: "42 家", delta: "+68%" },
      { app: "合规风控台", title: "对公合同与专票审核", metric: "100%", delta: "0 风险" },
      { app: "营收驾驶舱", title: "本月累计签约流水", metric: "¥128万", delta: "+210%" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const AA91ParallaxWindowStack: React.FC<z.infer<typeof AA91ParallaxWindowStackSchema>> = ({
  theme,
  transparentBg,
  eyebrow,
  windows,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", top: 210, left: 64, fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, letterSpacing: "0.22em", color: t.accentSecondary }}>
        {eyebrow}
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", perspective: 1400, padding: "80px 56px 0" }}>
        {windows.map((w, idx) => {
          const sp = spring({ frame: frame - (cueFrames?.[idx] ?? (8 + idx * 14)), fps, config: { damping: 15, stiffness: 130 } });
          const isFront = idx === windows.length - 1;
          const tx = (idx - 1) * 34;
          const ty = interpolate(sp, [0, 1], [140, 0]);
          return (
            <div
              key={idx}
              style={{
                width: "100%",
                marginTop: idx === 0 ? 0 : -34,
                borderRadius: t.radiusCard,
                background: t.surface,
                border: `${t.borderWidth}px solid ${isFront ? t.accent : t.borderStrong}`,
                boxShadow: isFront && t.showGlow ? `0 30px 80px ${t.accentGlow}` : t.cardShadow,
                overflow: "hidden",
                transform: `translate(${tx}px, ${ty}px) rotateX(6deg) rotateY(-4deg)`,
                opacity: sp,
                zIndex: idx + 1,
              }}
            >
              <div style={{ padding: "16px 26px", background: t.surfaceSub, borderBottom: `1px solid ${t.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: 10 }}>
                  {t.windowDots.map((dot, idx) => (
                    <div key={idx} style={{ width: 12, height: 12, borderRadius: "50%", background: dot }} />
                  ))}
                </div>
                <span style={{ fontFamily: FONT_MONO, fontSize: 18, color: t.inkMuted, fontWeight: 700 }}>{w.app}</span>
              </div>
              <div style={{ padding: "32px 34px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 28, color: t.inkMuted, fontWeight: 700, marginBottom: 10 }}>{w.title}</div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 64, fontWeight: 900, color: isFront ? t.accent : t.ink, lineHeight: 1 }}>
                    {w.metric}
                  </div>
                </div>
                <div style={{ padding: "12px 24px", borderRadius: t.radiusPill, background: t.surfaceSub, border: `1.5px solid ${t.success}`, color: t.success, fontFamily: FONT_MONO, fontSize: 24, fontWeight: 900 }}>
                  {w.delta}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </StageShell>
  );
};

/* ==================== A44 (原 AA104): 需求输入 → 瞬间生成标准方案 ==================== */
export const AA104PromptToOutputCardSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  promptText: z.string().default("我想把个人手艺升级成正规高客单企业"),
  outputs: z.array(z.string()).default(["01 企业主体 + 对公财税全包", "02 高溢价产品矩阵与官网背书", "03 标准化 SOP 交付与合同风控"]),

  cueFrames: z.array(z.number()).optional(),
});

export const AA104PromptToOutputCard: React.FC<z.infer<typeof AA104PromptToOutputCardSchema>> = ({
  theme,
  transparentBg,
  promptText,
  outputs,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const typedLen = Math.floor(interpolate(frame, [4, 30], [0, promptText.length], clamp));

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 32, padding: "0 58px" }}>
        <div style={{ borderRadius: t.radiusCard, background: t.surface, border: `${t.borderWidth}px solid ${t.accent}`, padding: "36px 38px", boxShadow: t.cardShadow }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.accent, fontWeight: 900, marginBottom: 14 }}>INPUT // 老板诉求</div>
          <div style={{ fontSize: 36, fontWeight: 900, color: t.ink }}>
            {promptText.slice(0, typedLen)}
            <span style={{ opacity: Math.floor(frame / 6) % 2 === 0 ? 1 : 0, color: t.accent }}>|</span>
          </div>
        </div>

        <div style={{ borderRadius: t.radiusCard, background: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, padding: "42px 38px", boxShadow: t.cardShadow }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.success, fontWeight: 900, marginBottom: 24 }}>OUTPUT // 定制交付蓝图</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {outputs.map((out, idx) => {
              const sp = spring({ frame: frame - (cueFrames?.[idx] ?? (32 + idx * 12)), fps, config: { damping: 14, stiffness: 160 } });
              return (
                <div key={idx} style={{ padding: "26px 28px", borderRadius: t.radiusInner, background: t.surfaceSub, fontSize: 30, fontWeight: 800, color: t.ink, opacity: sp, transform: `translateY(${interpolate(sp, [0, 1], [30, 0])}px)` }}>
                  {out}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StageShell>
  );
};

/* ==================== A45 (原 AA106): 高定对公电子发票/结算单 ==================== */
export const AA106InvoicePaymentPaidSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  invoiceNo: z.string().default("INV-2026-0891"),
  client: z.string().default("华东精密制造集团有限公司"),
  amount: z.string().default("¥286,000.00"),
  statusLabel: z.string().default("PAID · 已入对公账户"),
});

export const AA106InvoicePaymentPaid: React.FC<z.infer<typeof AA106InvoicePaymentPaidSchema>> = ({
  theme,
  transparentBg,
  invoiceNo,
  client,
  amount,
  statusLabel,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const cardSp = spring({ frame, fps, config: { damping: 15, stiffness: 130 } });
  const paidSp = spring({ frame: frame - 40, fps, config: { damping: 11, stiffness: 220 } });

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
            padding: "56px 48px",
            transform: `translateY(${interpolate(cardSp, [0, 1], [60, 0])}px)`,
            opacity: cardSp,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: FONT_MONO, fontSize: 22, color: t.inkMuted, marginBottom: 24 }}>
            <span>CORPORATE INVOICE</span>
            <span>{invoiceNo}</span>
          </div>
          <div style={{ fontSize: 38, fontWeight: 900, color: t.ink, marginBottom: 38 }}>{client}</div>

          <div style={{ borderTop: `1.5px solid ${t.border}`, borderBottom: `1.5px solid ${t.border}`, padding: "28px 0", display: "flex", flexDirection: "column", gap: 20, marginBottom: 36 }}>
            {[
              { k: "年度企业化全包咨询服务", v: "¥180,000.00" },
              { k: "财税合规与合同风控体系", v: "¥86,000.00" },
              { k: "增值税专用发票（6%）", v: "¥20,000.00" },
            ].map((row, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: 700, color: t.ink }}>
                <span>{row.k}</span>
                <span style={{ fontFamily: FONT_MONO }}>{row.v}</span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 38 }}>
            <span style={{ fontSize: 30, fontWeight: 800, color: t.inkMuted }}>结算总额</span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 64, fontWeight: 900, color: t.accent }}>{amount}</span>
          </div>

          <div
            style={{
              padding: "24px 32px",
              borderRadius: t.radiusPill,
              background: t.success,
              color: "#FFFFFF",
              fontFamily: FONT_MONO,
              fontSize: 30,
              fontWeight: 900,
              textAlign: "center",
              transform: `scale(${paidSp})`,
              opacity: paidSp,
            }}
          >
            ✓ {statusLabel}
          </div>
        </div>
      </div>
    </StageShell>
  );
};

/* ==================== A46 (原 AA115): 专业版能力对比矩阵 ==================== */
export const AA115ChecklistCompareProSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  title: z.string().default("为什么大客户只选正规企业"),
  rows: z
    .array(z.object({ dim: z.string(), solo: z.boolean(), corp: z.boolean() }))
    .default([
      { dim: "开具 6% / 13% 增值税专票", solo: false, corp: true },
      { dim: "正规对公账户与法务合同", solo: false, corp: true },
      { dim: "标准团队 SLA 兜底交付", solo: false, corp: true },
      { dim: "承接 20 万以上年度框架", solo: false, corp: true },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const AA115ChecklistComparePro: React.FC<z.infer<typeof AA115ChecklistCompareProSchema>> = ({
  theme,
  transparentBg,
  title,
  rows,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 56px" }}>
        <div style={{ width: "100%", borderRadius: t.radiusCard, background: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, padding: "52px 42px" }}>
          <div style={{ fontSize: 44, fontWeight: 900, color: t.ink, marginBottom: 38 }}>{title}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 140px 160px", gap: 16, paddingBottom: 18, borderBottom: `1.5px solid ${t.borderStrong}`, fontSize: 24, fontWeight: 900, color: t.inkMuted }}>
            <span>核心资质维度</span>
            <span style={{ textAlign: "center" }}>个人</span>
            <span style={{ textAlign: "center", color: t.accent }}>企业全包</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {rows.map((r, idx) => {
              const sp = spring({ frame: frame - (cueFrames?.[idx] ?? (10 + idx * 12)), fps, config: { damping: 14, stiffness: 160 } });
              return (
                <div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 140px 160px", gap: 16, padding: "28px 0", borderBottom: `1px solid ${t.border}`, alignItems: "center", opacity: sp }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: t.ink }}>{r.dim}</span>
                  <span style={{ textAlign: "center", fontSize: 32, fontWeight: 900, color: t.danger }}>✕</span>
                  <span style={{ textAlign: "center", fontSize: 34, fontWeight: 900, color: t.success }}>✓</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StageShell>
  );
};

/* ==================== A47 (原 AA119): 多层企业风控盾牌核验 ==================== */
export const AA119SecurityShieldCheckSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  title: z.string().default("四重企业合规安全盾"),
  checks: z.array(z.string()).default(["工商主体合法合规", "公私账彻底隔离", "专票税务全流程", "法务合同兜底"]),

  cueFrames: z.array(z.number()).optional(),
});

export const AA119SecurityShieldCheck: React.FC<z.infer<typeof AA119SecurityShieldCheckSchema>> = ({
  theme,
  transparentBg,
  title,
  checks,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const shieldSp = spring({ frame, fps, config: { damping: 13, stiffness: 160 } });

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "0 58px" }}>
        <svg width={240} height={270} viewBox="0 0 240 270" style={{ marginBottom: 34, transform: `scale(${shieldSp})` }}>
          <path d="M120 12 L220 52 L220 132 C220 198 176 238 120 258 C64 238 20 198 20 132 L20 52 Z" fill={t.accent} stroke={t.accentSecondary} strokeWidth={8} />
          <path d="M80 136 L110 166 L166 102" fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ fontSize: 50, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)", marginBottom: 38 }}>{title}</div>
        <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
          {checks.map((ck, idx) => {
            const sp = spring({ frame: frame - (cueFrames?.[idx] ?? (16 + idx * 10)), fps, config: { damping: 14, stiffness: 170 } });
            return (
              <div key={idx} style={{ padding: "28px 26px", borderRadius: t.radiusCard, background: t.surface, border: `${t.borderWidth}px solid ${t.success}`, fontSize: 28, fontWeight: 900, color: t.ink, opacity: sp, transform: `translateY(${interpolate(sp, [0, 1], [30, 0])}px)` }}>
                ✓ {ck}
              </div>
            );
          })}
        </div>
      </div>
    </StageShell>
  );
};
