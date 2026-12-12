import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

/* ==================== A51 (原 AA121): 对公银行大额转账回单 ==================== */
export const AA121BankWireTransferCardSchema = z.object({
  theme: ThemeIdSchema.default("jack_purple"),
  transparentBg: z.boolean().default(true),
  bankName: z.string().default("中国招商银行 · 对公电子回单"),
  payer: z.string().default("某上市科技集团有限公司"),
  payee: z.string().default("你的正规企业主体系（公户）"),
  amount: z.string().default("¥360,000.00"),
  stampText: z.string().default("已入公户"),
});

export const AA121BankWireTransferCard: React.FC<z.infer<typeof AA121BankWireTransferCardSchema>> = ({
  theme,
  transparentBg,
  bankName,
  payer,
  payee,
  amount,
  stampText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const cardSp = spring({ frame, fps, config: { damping: 15, stiffness: 130 } });
  const stampSp = spring({ frame: frame - 42, fps, config: { damping: 10, stiffness: 240 } });

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 56px" }}>
        <div
          style={{
            position: "relative",
            width: "100%",
            borderRadius: t.radiusCard,
            background: t.surface,
            border: `${t.borderWidth}px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
            padding: "54px 46px",
            transform: `translateY(${interpolate(cardSp, [0, 1], [60, 0])}px)`,
            opacity: cardSp,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `2px solid ${t.borderStrong}`, paddingBottom: 22, marginBottom: 34 }}>
            <span style={{ fontSize: 30, fontWeight: 900, color: t.ink }}>{bankName}</span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.success, fontWeight: 900 }}>● CLEARED</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22, marginBottom: 36 }}>
            <div style={{ padding: "24px 28px", borderRadius: t.radiusInner, background: t.surfaceSub }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: t.inkMuted, marginBottom: 6 }}>PAYER · 付款企业</div>
              <div style={{ fontSize: 30, fontWeight: 900, color: t.ink }}>{payer}</div>
            </div>
            <div style={{ padding: "24px 28px", borderRadius: t.radiusInner, background: t.surfaceSub, border: `1.5px solid ${t.accent}` }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: t.accent, marginBottom: 6 }}>PAYEE · 收款公户</div>
              <div style={{ fontSize: 30, fontWeight: 900, color: t.ink }}>{payee}</div>
            </div>
          </div>

          <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.inkMuted, marginBottom: 8 }}>TRANSFER AMOUNT (CNY)</div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 82, fontWeight: 900, color: t.accent, lineHeight: 1 }}>{amount}</div>

          <div
            style={{
              position: "absolute",
              right: 46,
              bottom: 50,
              width: 170,
              height: 170,
              borderRadius: "50%",
              border: `6px solid ${t.danger}`,
              color: t.danger,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: 34,
              fontWeight: 900,
              transform: `rotate(-14deg) scale(${interpolate(stampSp, [0, 1], [2.4, 1])})`,
              opacity: interpolate(frame, [41, 45], [0, 0.92], clamp),
            }}
          >
            {stampText}
          </div>
        </div>
      </div>
    </StageShell>
  );
};

/* ==================== A52 (原 AA126): 等距 3D 悬浮能力叠层 ==================== */
export const AA126IsometricStackCardsSchema = z.object({
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(true),
  title: z.string().default("四层立体企业化架构"),
  layers: z.array(z.string()).default(["顶层：高溢价品牌获客", "中层：标准 SOP 团队交付", "风控：合同与财税合规", "底座：正规企业主体公户"]),
});

export const AA126IsometricStackCards: React.FC<z.infer<typeof AA126IsometricStackCardsSchema>> = ({
  theme,
  transparentBg,
  title,
  layers,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", top: 210, left: 60, right: 60, fontSize: 50, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)", textAlign: "center" }}>
        {title}
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", perspective: 1400, paddingTop: 120 }}>
        {layers.map((lb, idx) => {
          const sp = spring({ frame: frame - ((3 - idx) * 12 + 8), fps, config: { damping: 14, stiffness: 135 } });
          const isTop = idx === 0;
          return (
            <div
              key={idx}
              style={{
                width: 780,
                marginTop: idx === 0 ? 0 : -26,
                padding: "38px 42px",
                borderRadius: t.radiusCard,
                background: isTop ? t.accent : t.surface,
                border: `2px solid ${isTop ? t.accentSecondary : t.borderStrong}`,
                boxShadow: isTop && t.showGlow ? `0 28px 70px ${t.accentGlow}` : t.cardShadow,
                color: isTop ? "#FFFFFF" : t.ink,
                fontSize: 36,
                fontWeight: 900,
                transform: `translateY(${interpolate(sp, [0, 1], [120, 0])}px) rotateX(28deg) rotateZ(-6deg)`,
                opacity: sp,
                zIndex: 10 - idx,
              }}
            >
              {lb}
            </div>
          );
        })}
      </div>
    </StageShell>
  );
};

/* ==================== A53 (原 AA128): 3D 透视扇形产品界面展开 ==================== */
export const AA128PerspectiveCardFanSchema = z.object({
  theme: ThemeIdSchema.default("editorial_gold"),
  transparentBg: z.boolean().default(true),
  title: z.string().default("全套企业级数字化资产交付"),
  cards: z.array(z.object({ tag: z.string(), name: z.string() })).default([
    { tag: "ASSET 01", name: "品牌官网" },
    { tag: "ASSET 02", name: "合规中台" },
    { tag: "ASSET 03", name: "标准 SOP" },
  ]),
});

export const AA128PerspectiveCardFan: React.FC<z.infer<typeof AA128PerspectiveCardFanSchema>> = ({
  theme,
  transparentBg,
  title,
  cards,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const fanSp = spring({ frame: frame - 12, fps, config: { damping: 14, stiffness: 120 } });

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", top: 240, left: 60, right: 60, fontSize: 50, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)", textAlign: "center" }}>
        {title}
      </div>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", perspective: 1400 }}>
        {cards.slice(0, 3).map((c, idx) => {
          const offset = idx - 1;
          const tx = offset * 280 * fanSp;
          const rot = offset * 12 * fanSp;
          const isCenter = idx === 1;
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                width: 440,
                height: 600,
                borderRadius: t.radiusCard,
                background: isCenter ? t.accent : t.surface,
                border: `2.5px solid ${isCenter ? t.accentSecondary : t.borderStrong}`,
                boxShadow: t.cardShadow,
                padding: "46px 34px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                color: isCenter ? "#FFFFFF" : t.ink,
                transform: `translateX(${tx}px) rotate(${rot}deg) scale(${isCenter ? 1.08 : 0.94})`,
                zIndex: isCenter ? 5 : 2,
              }}
            >
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, opacity: 0.85 }}>{c.tag}</div>
              <div style={{ fontSize: 56, fontWeight: 900 }}>{c.name}</div>
              <div style={{ height: 12, borderRadius: t.radiusPill, background: isCenter ? "rgba(255,255,255,0.35)" : t.surfaceSub }} />
            </div>
          );
        })}
      </div>
    </StageShell>
  );
};

/* ==================== A54 (原 AA135): 三核企业知识图谱聚类 ==================== */
export const AA135KnowledgeGraphClusterSchema = z.object({
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(true),
  title: z.string().default("三大核心支柱联动图谱"),
  hubs: z.array(z.string()).default(["商业化", "企业化", "合规化"]),
});

export const AA135KnowledgeGraphCluster: React.FC<z.infer<typeof AA135KnowledgeGraphClusterSchema>> = ({
  theme,
  transparentBg,
  title,
  hubs,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pts = [
    { x: 540, y: 660 },
    { x: 270, y: 1120 },
    { x: 810, y: 1120 },
  ];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", top: 220, left: 60, right: 60, fontSize: 52, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)", textAlign: "center" }}>
        {title}
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <polygon points="540,660 270,1120 810,1120" fill={t.accent} fillOpacity={0.1} stroke={t.accent} strokeWidth={5} strokeDasharray="12 10" strokeDashoffset={-frame * 2} />
      </svg>
      {hubs.slice(0, 3).map((lb, idx) => {
        const sp = spring({ frame: frame - (8 + idx * 14), fps, config: { damping: 13, stiffness: 160 } });
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              left: pts[idx].x,
              top: pts[idx].y,
              width: 260,
              height: 260,
              borderRadius: "50%",
              background: idx === 0 ? t.accent : t.surface,
              border: `4px solid ${t.accent}`,
              boxShadow: t.showGlow ? `0 0 54px ${t.accentGlow}` : t.cardShadow,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              fontSize: 44,
              fontWeight: 900,
              color: idx === 0 ? "#FFFFFF" : t.ink,
              transform: `translate(-50%, -50%) scale(${sp})`,
            }}
          >
            {lb}
          </div>
        );
      })}
    </StageShell>
  );
};

/* ==================== A55 (原 AA138): 上市公司财报级业绩表 ==================== */
export const AA138FinancialReportTableSchema = z.object({
  theme: ThemeIdSchema.default("editorial_gold"),
  transparentBg: z.boolean().default(true),
  reportTitle: z.string().default("企业化转型年度财报摘要"),
  rows: z
    .array(z.object({ item: z.string(), before: z.string(), after: z.string(), growth: z.string() }))
    .default([
      { item: "年度总营收", before: "¥36万", after: "¥240万", growth: "+566%" },
      { item: "平均客单价", before: "¥1.8万", after: "¥12.5万", growth: "+594%" },
      { item: "合规净利率", before: "28%", after: "54%", growth: "+26pt" },
    ]),
});

export const AA138FinancialReportTable: React.FC<z.infer<typeof AA138FinancialReportTableSchema>> = ({
  theme,
  transparentBg,
  reportTitle,
  rows,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 52px" }}>
        <div style={{ width: "100%", borderRadius: t.radiusCard, background: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, padding: "52px 40px" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.accent, fontWeight: 900, marginBottom: 10 }}>ANNUAL FINANCIAL STATEMENT</div>
          <div style={{ fontSize: 44, fontWeight: 900, color: t.ink, marginBottom: 38 }}>{reportTitle}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr", paddingBottom: 16, borderBottom: `2px solid ${t.ink}`, fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: t.inkMuted }}>
            <span>指标项</span>
            <span>转型前</span>
            <span style={{ color: t.accent }}>转型后</span>
            <span style={{ textAlign: "right" }}>增幅</span>
          </div>
          {rows.map((r, idx) => {
            const sp = spring({ frame: frame - (10 + idx * 14), fps, config: { damping: 14, stiffness: 155 } });
            return (
              <div key={idx} style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 1fr", padding: "30px 0", borderBottom: `1px solid ${t.border}`, alignItems: "center", opacity: sp }}>
                <span style={{ fontSize: 28, fontWeight: 900, color: t.ink }}>{r.item}</span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 26, color: t.inkMuted }}>{r.before}</span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 900, color: t.accent }}>{r.after}</span>
                <span style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 900, color: t.success, textAlign: "right" }}>{r.growth}</span>
              </div>
            );
          })}
          <div style={{ marginTop: 12, borderTop: `4px double ${t.ink}` }} />
        </div>
      </div>
    </StageShell>
  );
};

/* ==================== A56 (原 AA139): 华尔街日报级非对称排版页 ==================== */
export const AA139EditorialPullQuoteGridSchema = z.object({
  theme: ThemeIdSchema.default("jack_purple"),
  transparentBg: z.boolean().default(true),
  bigNumber: z.string().default("87%"),
  headline: z.string().default("头部 B 端采购方明确要求\n供应商必须具备正规企业公户"),
  source: z.string().default("ENTERPRISE PROCUREMENT INSIGHT · 2026"),
});

export const AA139EditorialPullQuoteGrid: React.FC<z.infer<typeof AA139EditorialPullQuoteGridSchema>> = ({
  theme,
  transparentBg,
  bigNumber,
  headline,
  source,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const numSp = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const txtSp = spring({ frame: frame - 18, fps, config: { damping: 15, stiffness: 150 } });

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 58px" }}>
        <div style={{ width: "100%", borderRadius: t.radiusCard, background: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, padding: "64px 50px" }}>
          <div style={{ fontFamily: FONT_MONO, fontSize: 186, fontWeight: 900, color: t.accent, lineHeight: 0.95, marginBottom: 34, transform: `translateY(${interpolate(numSp, [0, 1], [60, 0])}px)`, opacity: numSp }}>
            {bigNumber}
          </div>
          <div style={{ height: 4, width: 140, background: t.ink, marginBottom: 34 }} />
          <div style={{ fontSize: 48, fontWeight: 900, color: t.ink, lineHeight: 1.35, whiteSpace: "pre-line", marginBottom: 42, opacity: txtSp }}>
            {headline}
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.inkMuted, letterSpacing: "0.14em" }}>{source}</div>
        </div>
      </div>
    </StageShell>
  );
};

/* ==================== A57 (原 AA140): 核心壁垒认证证书展示 ==================== */
export const AA140PatentCertShowcaseSchema = z.object({
  theme: ThemeIdSchema.default("editorial_gold"),
  transparentBg: z.boolean().default(true),
  certTitle: z.string().default("企业化合规全包交付证书"),
  pillars: z.array(z.string()).default(["正规工商与银行公户架构", "全套标准化法务风控合同", "可复制团队交付 SOP 体系"]),
});

export const AA140PatentCertShowcase: React.FC<z.infer<typeof AA140PatentCertShowcaseSchema>> = ({
  theme,
  transparentBg,
  certTitle,
  pillars,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const sp = spring({ frame, fps, config: { damping: 15, stiffness: 130 } });

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 58px" }}>
        <div style={{ width: "100%", borderRadius: t.radiusCard, background: t.surface, border: `3px solid ${t.accent}`, boxShadow: t.cardShadow, padding: "22px", transform: `scale(${interpolate(sp, [0, 1], [0.92, 1])})`, opacity: sp }}>
          <div style={{ border: `1.5px dashed ${t.accent}`, borderRadius: t.radiusInner, padding: "54px 40px", textAlign: "center" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 20, color: t.accent, fontWeight: 900, letterSpacing: "0.24em", marginBottom: 16 }}>CERTIFICATE OF EXCELLENCE</div>
            <div style={{ fontSize: 48, fontWeight: 900, color: t.ink, marginBottom: 42 }}>{certTitle}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {pillars.map((p, idx) => (
                <div key={idx} style={{ padding: "24px 28px", borderRadius: t.radiusInner, background: t.surfaceSub, fontSize: 30, fontWeight: 800, color: t.ink }}>
                  ✦ {p}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </StageShell>
  );
};

/* ==================== A62 (原 AA164): 思维导图分枝生长 ==================== */
export const AA164MindMapBranchGrowSchema = z.object({
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(true),
  root: z.string().default("一站式全包"),
  branches: z.array(z.string()).default(["定位与高价产品包装", "正规主体与公户财税", "标准团队与 SOP 交付"]),
});

export const AA164MindMapBranchGrow: React.FC<z.infer<typeof AA164MindMapBranchGrowSchema>> = ({
  theme,
  transparentBg,
  root,
  branches,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const draw = interpolate(frame, [10, 46], [0, 1], clamp);

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <path d="M 320 960 C 420 960, 420 680, 520 680" fill="none" stroke={t.accent} strokeWidth={5} strokeDasharray={600} strokeDashoffset={600 * (1 - draw)} />
        <path d="M 320 960 L 520 960" fill="none" stroke={t.accentSecondary} strokeWidth={5} strokeDasharray={600} strokeDashoffset={600 * (1 - draw)} />
        <path d="M 320 960 C 420 960, 420 1240, 520 1240" fill="none" stroke={t.success} strokeWidth={5} strokeDasharray={600} strokeDashoffset={600 * (1 - draw)} />
      </svg>

      <div style={{ position: "absolute", left: 60, top: 960, transform: "translateY(-50%)", width: 270, padding: "36px 24px", borderRadius: t.radiusCard, background: t.accent, color: "#FFFFFF", fontSize: 38, fontWeight: 900, textAlign: "center", boxShadow: t.cardShadow }}>
        {root}
      </div>

      {[680, 960, 1240].map((y, idx) => {
        const sp = spring({ frame: frame - (24 + idx * 12), fps, config: { damping: 14, stiffness: 165 } });
        return (
          <div key={idx} style={{ position: "absolute", left: 520, right: 60, top: y, transform: `translateY(-50%) scale(${sp})`, padding: "34px 32px", borderRadius: t.radiusCard, background: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, fontSize: 32, fontWeight: 900, color: t.ink, boxShadow: t.cardShadow }}>
            {branches[idx]}
          </div>
        );
      })}
    </StageShell>
  );
};

/* ==================== A63 (原 AA167): 季度双柱分组同比图 ==================== */
export const AA167GroupedBarQuarterSchema = z.object({
  theme: ThemeIdSchema.default("jack_purple"),
  transparentBg: z.boolean().default(true),
  title: z.string().default("季度签约额同比双柱对照"),
});

export const AA167GroupedBarQuarter: React.FC<z.infer<typeof AA167GroupedBarQuarterSchema>> = ({
  theme,
  transparentBg,
  title,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const data = [
    { q: "Q1", a: 120, b: 220 },
    { q: "Q2", a: 130, b: 290 },
    { q: "Q3", a: 115, b: 360 },
    { q: "Q4", a: 140, b: 430 },
  ];

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 56px" }}>
        <div style={{ width: "100%", borderRadius: t.radiusCard, background: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, padding: "54px 44px" }}>
          <div style={{ fontSize: 46, fontWeight: 900, color: t.ink, marginBottom: 24 }}>{title}</div>
          <div style={{ display: "flex", gap: 30, marginBottom: 42, fontSize: 24, fontWeight: 800 }}>
            <span style={{ color: t.inkMuted }}>■ 转型前（单干）</span>
            <span style={{ color: t.accent }}>■ 转型后（企业全包）</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 26, height: 460, alignItems: "flex-end" }}>
            {data.map((d, idx) => {
              const p = interpolate(frame, [10 + idx * 10, 44 + idx * 10], [0, 1], clamp);
              return (
                <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 430 }}>
                    <div style={{ width: 58, height: d.a * p, borderRadius: 6, background: t.borderStrong }} />
                    <div style={{ width: 58, height: d.b * p, borderRadius: 6, background: t.accent }} />
                  </div>
                  <div style={{ fontFamily: FONT_MONO, fontSize: 24, fontWeight: 900, color: t.ink, marginTop: 18 }}>{d.q}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </StageShell>
  );
};
