import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { vgBase, vgBox, vgFg, VGStage, VGTitle } from "../visual_charts/VG_Shared";

// ============================================================================
// P16: 老板算账器·单干高税 vs 企业合规实时差额对比（Stripe Calc / Billing 风格）
// ============================================================================
export const ProTaxCostCalculatorSchema = z.object({
  ...vgBase,
  title: z.string().default("同赚 100 万，两套架构到手差多少"),
  badge: z.string().default("TAX CALCULATOR"),
  baseIncome: z.string().default("年度营收基准 ¥1,000,000"),
  leftTitle: z.string().default("个人收款 / 裸奔模式"),
  leftLines: z
    .array(z.object({ label: z.string(), val: z.string() }))
    .default([
      { label: "劳务报酬/个税阶梯", val: "-¥268,000" },
      { label: "无进项票额外补税", val: "-¥60,000" },
      { label: "公私混用滞纳风险", val: "-¥45,000" },
    ]),
  leftNet: z.number().default(627000),
  rightTitle: z.string().default("企业合规全包架构"),
  rightLines: z
    .array(z.object({ label: z.string(), val: z.string() }))
    .default([
      { label: "小微企业所得税 5%", val: "-¥42,000" },
      { label: "成本专票合法抵扣", val: "-¥38,000" },
      { label: "合规薪资与个税筹划", val: "-¥98,000" },
    ]),
  rightNet: z.number().default(822000),
  deltaText: z.string().default("合法多留利润 +¥195,000 / 年"),

  cueFrames: z.array(z.number()).optional(),
});

export const ProTaxCostCalculator: React.FC<z.infer<typeof ProTaxCostCalculatorSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  baseIncome,
  leftTitle,
  leftLines,
  leftNet,
  rightTitle,
  rightLines,
  rightNet,
  deltaText,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const countP = interpolate(frame, [14, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const deltaPop = spring({ frame: Math.max(0, frame - 54), fps, config: { damping: 13, stiffness: 150 } });
  const fmt = (n: number) => `¥${Math.round(n).toLocaleString("en-US")}`;

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "22px 26px 26px" }}>
          {/* 顶部基准条 */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 14,
              borderBottom: `1px solid ${t.border}`,
              marginBottom: 18,
            }}
          >
            <span style={{ fontSize: 20, fontFamily: FONT_MONO, fontWeight: 900, color: t.ink }}>{baseIncome}</span>
            <span style={{ fontSize: 15, fontWeight: 800, color: t.inkMuted }}>实时逐项核算</span>
          </div>

          {/* 左右双栏账单 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            {/* 左栏：个人/裸奔 */}
            <div
              style={{
                backgroundColor: t.dangerSoft,
                border: `1.5px solid ${t.danger}`,
                borderRadius: t.radiusInner,
                padding: "20px 20px 22px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ fontSize: 21, fontWeight: 900, color: t.danger }}>{leftTitle}</div>
              {leftLines.map((l, idx) => {
                const rp = spring({ frame: Math.max(0, frame - (cueFrames?.[idx] ?? (10 + idx * 8))), fps, config: { damping: 16, stiffness: 150 } });
                return (
                  <div
                    key={l.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      borderRadius: t.radiusTag,
                      backgroundColor: t.surface,
                      fontSize: 17,
                      fontWeight: 700,
                      opacity: rp,
                    }}
                  >
                    <span style={{ color: t.inkSecondary }}>{l.label}</span>
                    <span style={{ fontFamily: FONT_MONO, fontWeight: 900, color: t.danger }}>{l.val}</span>
                  </div>
                );
              })}
              <div style={{ marginTop: 6, paddingTop: 12, borderTop: `1px dashed ${t.danger}` }}>
                <div style={{ fontSize: 15, color: t.inkMuted, fontWeight: 700 }}>预计税后实到手</div>
                <div style={{ fontSize: 40, fontFamily: FONT_MONO, fontWeight: 900, color: t.danger, marginTop: 4 }}>
                  {fmt(leftNet * countP)}
                </div>
              </div>
            </div>

            {/* 右栏：企业合规 */}
            <div
              style={{
                backgroundColor: t.accentSoft,
                border: `2px solid ${t.accent}`,
                borderRadius: t.radiusInner,
                padding: "20px 20px 22px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ fontSize: 21, fontWeight: 900, color: t.accent }}>{rightTitle}</div>
              {rightLines.map((l, idx) => {
                const rp = spring({ frame: Math.max(0, frame - (cueFrames?.[idx] ?? (14 + idx * 8))), fps, config: { damping: 16, stiffness: 150 } });
                return (
                  <div
                    key={l.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      borderRadius: t.radiusTag,
                      backgroundColor: t.surface,
                      fontSize: 17,
                      fontWeight: 700,
                      opacity: rp,
                    }}
                  >
                    <span style={{ color: t.inkSecondary }}>{l.label}</span>
                    <span style={{ fontFamily: FONT_MONO, fontWeight: 900, color: t.accent }}>{l.val}</span>
                  </div>
                );
              })}
              <div style={{ marginTop: 6, paddingTop: 12, borderTop: `1px dashed ${t.accent}` }}>
                <div style={{ fontSize: 15, color: t.inkMuted, fontWeight: 700 }}>合规税后实到手</div>
                <div style={{ fontSize: 40, fontFamily: FONT_MONO, fontWeight: 900, color: t.accent, marginTop: 4 }}>
                  {fmt(rightNet * countP)}
                </div>
              </div>
            </div>
          </div>

          {/* 底部巨型差额高亮条 */}
          <div
            style={{
              marginTop: 18,
              padding: "18px 24px",
              borderRadius: t.radiusInner,
              backgroundColor: t.surfaceDark,
              color: t.onAccent,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transform: `scale(${interpolate(deltaPop, [0, 1], [0.94, 1])})`,
              opacity: deltaPop,
            }}
          >
            <span style={{ fontSize: 26, fontWeight: 900, color: t.highlight }}>{deltaText}</span>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, fontWeight: 900 }}>NET SAVING</span>
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P17: 高仿真数电专票亮证卡（真实数电增值税专用发票网格版式 + 局部聚焦高亮）
// ============================================================================
export const ProOfficialInvoiceCardSchema = z.object({
  ...vgBase,
  title: z.string().default("数电增值税专用发票三流一致核验"),
  badge: z.string().default("E-INVOICE"),
  invoiceType: z.string().default("电子发票（增值税专用发票）"),
  invoiceNo: z.string().default("26332000000184920311"),
  issueDate: z.string().default("2026年08月28日"),
  buyerName: z.string().default("华辰实业集团有限公司"),
  sellerName: z.string().default("星云企业服务有限公司"),
  serviceName: z.string().default("*现代服务*企业合规与商业化全包服务费"),
  amountExTax: z.string().default("¥120,754.72"),
  taxRate: z.string().default("6%"),
  taxAmount: z.string().default("¥7,245.28"),
  totalAmount: z.string().default("¥128,000.00"),
  stampText: z.string().default("发票专用章"),
  cueFrames: z.array(z.number()).optional(),
});

export const ProOfficialInvoiceCard: React.FC<z.infer<typeof ProOfficialInvoiceCardSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  invoiceType,
  invoiceNo,
  issueDate,
  buyerName,
  sellerName,
  serviceName,
  amountExTax,
  taxRate,
  taxAmount,
  totalAmount,
  stampText,
  cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const cardIn = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const focusPop = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 26)), fps, config: { damping: 14, stiffness: 150 } });
  const stampPop = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 48)), fps, config: { damping: 12, stiffness: 180 } });

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div
          style={{
            width: 936,
            backgroundColor: t.paper,
            color: t.paperInk,
            borderRadius: t.radiusCard,
            border: `2px solid ${t.stamp}`,
            boxShadow: t.cardShadow,
            padding: "28px 32px 30px",
            position: "relative",
            transform: `translateY(${interpolate(cardIn, [0, 1], [24, 0])}px)`,
            opacity: cardIn,
          }}
        >
          {/* 发票抬头 */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16 }}>
            <div style={{ width: 220 }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 30, fontWeight: 900, color: t.stamp }}>{invoiceType}</div>
              <div style={{ height: 3, backgroundColor: t.stamp, marginTop: 6 }} />
              <div style={{ height: 1, backgroundColor: t.stamp, marginTop: 3 }} />
            </div>
            <div style={{ width: 240, textAlign: "right", fontSize: 13, fontFamily: FONT_MONO, color: t.inkSecondary, lineHeight: 1.6 }}>
              <div>发票号码：{invoiceNo}</div>
              <div>开票日期：{issueDate}</div>
            </div>
          </div>

          {/* 购销方双栏框 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              border: `1.5px solid ${t.stamp}`,
              borderBottom: "none",
            }}
          >
            <div style={{ padding: "12px 16px", borderRight: `1.5px solid ${t.stamp}` }}>
              <div style={{ fontSize: 14, fontWeight: 900, color: t.stamp }}>购买方信息</div>
              <div style={{ fontSize: 19, fontWeight: 900, color: t.paperInk, marginTop: 4 }}>{buyerName}</div>
            </div>
            <div style={{ padding: "12px 16px" }}>
              <div style={{ fontSize: 14, fontWeight: 900, color: t.stamp }}>销售方信息</div>
              <div style={{ fontSize: 19, fontWeight: 900, color: t.paperInk, marginTop: 4 }}>{sellerName}</div>
            </div>
          </div>

          {/* 明细表格 */}
          <div style={{ border: `1.5px solid ${t.stamp}` }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2.2fr 1fr 0.6fr 1fr",
                backgroundColor: t.dangerSoft,
                borderBottom: `1px solid ${t.stamp}`,
                padding: "10px 14px",
                fontSize: 15,
                fontWeight: 900,
                color: t.stamp,
              }}
            >
              <span>项目名称</span>
              <span style={{ textAlign: "right" }}>金额</span>
              <span style={{ textAlign: "center" }}>税率</span>
              <span style={{ textAlign: "right" }}>税额（可抵扣）</span>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2.2fr 1fr 0.6fr 1fr",
                padding: "18px 14px",
                alignItems: "center",
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              <span style={{ color: t.paperInk }}>{serviceName}</span>
              <span style={{ fontFamily: FONT_MONO, textAlign: "right", color: t.paperInk }}>{amountExTax}</span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  textAlign: "center",
                  fontWeight: 900,
                  color: t.onHighlight,
                  backgroundColor: t.highlight,
                  padding: "4px 6px",
                  borderRadius: 4,
                  transform: `scale(${interpolate(focusPop, [0, 1], [0.85, 1])})`,
                }}
              >
                {taxRate}
              </span>
              <span style={{ fontFamily: FONT_MONO, textAlign: "right", fontWeight: 900, color: t.accent }}>
                {taxAmount}
              </span>
            </div>

            {/* 价税合计栏 */}
            <div
              style={{
                borderTop: `1.5px solid ${t.stamp}`,
                padding: "14px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: t.surfaceSub,
              }}
            >
              <span style={{ fontSize: 17, fontWeight: 900, color: t.stamp }}>价税合计（小写）</span>
              <span style={{ fontSize: 30, fontFamily: FONT_MONO, fontWeight: 900, color: t.paperInk }}>
                {totalAmount}
              </span>
            </div>
          </div>

          {/* 底部核验状态 */}
          <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 16, fontWeight: 800, color: t.accent }}>
              全国增值税发票查验平台已核验 / 三流一致可全额抵扣
            </span>
          </div>

          {/* 椭圆发票专用章 */}
          <div
            style={{
              position: "absolute",
              right: 46,
              bottom: 22,
              width: 152,
              height: 92,
              borderRadius: "50%",
              border: `3.5px solid ${t.stamp}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: t.stamp,
              transform: `rotate(-10deg) scale(${interpolate(stampPop, [0, 1], [1.8, 1])})`,
              opacity: stampPop * 0.85,
              pointerEvents: "none",
            }}
          >
            <span style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2 }}>{stampText}</span>
            <span style={{ fontSize: 11, fontFamily: FONT_MONO, fontWeight: 800, marginTop: 3 }}>91330106MA2K</span>
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P18: 三列高密度决策对比矩阵（Vercel / shadcn Comparison Matrix 风格）
// ============================================================================
export const ProDecisionMatrix3ColSchema = z.object({
  ...vgBase,
  title: z.string().default("三种经营模式 5 大核心维度对比"),
  badge: z.string().default("DECISION MATRIX"),
  cols: z.tuple([z.string(), z.string(), z.string()]).default(["个人单干", "散装外包", "企业化全包"]),
  recommendTag: z.string().default("推荐方案"),
  rows: z
    .array(
      z.object({
        metric: z.string(),
        c1: z.string(),
        c2: z.string(),
        c3: z.string(),
      })
    )
    .default([
      { metric: "财税合规性", c1: "公私混用高危", c2: "缺票各自甩锅", c3: "三流一致专票" },
      { metric: "风险隔离度", c1: "个人无限连带", c2: "合同漏洞频发", c3: "双层架构隔离" },
      { metric: "大客户准入", c1: "无法进采购库", c2: "资质拼凑被拒", c3: "直接对公签约" },
      { metric: "交付稳定性", c1: "全靠个人死扛", c2: "沟通反复返工", c3: "标准 SOP 交付" },
      { metric: "综合隐性成本", c1: "税负+时间极高", c2: "返工成本 3x", c3: "一口价可量化" },
    ]),
});

export const ProDecisionMatrix3Col: React.FC<z.infer<typeof ProDecisionMatrix3ColSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  cols,
  recommendTag,
  rows,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "22px 24px 26px" }}>
          {/* 表头 4 列 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.05fr 1fr 1fr 1.15fr",
              gap: 10,
              alignItems: "stretch",
              marginBottom: 12,
            }}
          >
            <div style={{ padding: "14px 12px", fontSize: 17, fontWeight: 900, color: t.inkMuted, display: "flex", alignItems: "center" }}>
              核心评估维度
            </div>
            <div style={{ padding: "14px 12px", borderRadius: t.radiusTag, backgroundColor: t.surfaceSub, textAlign: "center", fontSize: 19, fontWeight: 900, color: t.inkSecondary }}>
              {cols[0]}
            </div>
            <div style={{ padding: "14px 12px", borderRadius: t.radiusTag, backgroundColor: t.surfaceSub, textAlign: "center", fontSize: 19, fontWeight: 900, color: t.inkSecondary }}>
              {cols[1]}
            </div>
            <div
              style={{
                padding: "12px 12px",
                borderRadius: t.radiusTag,
                backgroundColor: t.accent,
                color: vgFg(t),
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 900, padding: "2px 8px", borderRadius: 4, backgroundColor: t.highlight, color: t.onHighlight }}>
                {recommendTag}
              </span>
              <span style={{ fontSize: 20, fontWeight: 900 }}>{cols[2]}</span>
            </div>
          </div>

          {/* 5 行对比项逐行入场 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {rows.map((r, idx) => {
              const enter = spring({
                frame: Math.max(0, frame - (8 + idx * 8)),
                fps,
                config: { damping: 16, stiffness: 150 },
              });
              return (
                <div
                  key={r.metric + idx}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.05fr 1fr 1fr 1.15fr",
                    gap: 10,
                    alignItems: "stretch",
                    opacity: enter,
                    transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      padding: "15px 12px",
                      fontSize: 18,
                      fontWeight: 900,
                      color: t.ink,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    {r.metric}
                  </div>
                  <div
                    style={{
                      padding: "15px 12px",
                      borderRadius: t.radiusTag,
                      backgroundColor: t.dangerSoft,
                      color: t.danger,
                      fontSize: 16,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                    }}
                  >
                    {r.c1}
                  </div>
                  <div
                    style={{
                      padding: "15px 12px",
                      borderRadius: t.radiusTag,
                      backgroundColor: t.surfaceSub,
                      color: t.inkSecondary,
                      fontSize: 16,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                    }}
                  >
                    {r.c2}
                  </div>
                  <div
                    style={{
                      padding: "15px 12px",
                      borderRadius: t.radiusTag,
                      backgroundColor: t.accentSoft,
                      border: `1.5px solid ${t.accent}`,
                      color: t.accent,
                      fontSize: 17,
                      fontWeight: 900,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                    }}
                  >
                    {r.c3}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P20: 分阶段落地交付甘特图（Frappe Gantt / Linear Roadmap 风格，W1–W4 全流程推进）
// ============================================================================
export const ProMilestoneGanttSchema = z.object({
  ...vgBase,
  title: z.string().default("30 天企业化全包落地甘特排期"),
  badge: z.string().default("DELIVERY GANTT"),
  weeks: z.tuple([z.string(), z.string(), z.string(), z.string()]).default(["第 1 周", "第 2 周", "第 3 周", "第 4 周"]),
  tasks: z
    .array(
      z.object({
        name: z.string(),
        owner: z.string(),
        startPct: z.number(),
        widthPct: z.number(),
        deliverable: z.string(),
      })
    )
    .default([
      { name: "主体股权架构搭建", owner: "工商组", startPct: 0, widthPct: 30, deliverable: "执照+双层章程" },
      { name: "对公账户与财税建账", owner: "财税组", startPct: 18, widthPct: 34, deliverable: "专票资质+三流模板" },
      { name: "合同库与知产保护", owner: "法务组", startPct: 36, widthPct: 32, deliverable: "避坑合同+商标受理" },
      { name: "交付 SOP 与报价体系", owner: "增长组", startPct: 54, widthPct: 32, deliverable: "标准化产品包" },
      { name: "首单对公签约跑通", owner: "全包陪跑", startPct: 74, widthPct: 26, deliverable: "回款闭环验收" },
    ]),
  summary: z.string().default("4 周并行推进，无需老板东奔西跑，按里程碑验收交付"),

  cueFrames: z.array(z.number()).optional(),
});

export const ProMilestoneGantt: React.FC<z.infer<typeof ProMilestoneGanttSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  weeks,
  tasks,
  summary,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];

  const scanX = interpolate(frame, [8, 72], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "22px 24px 24px" }}>
          {/* 顶部周刻度 */}
          <div style={{ display: "grid", gridTemplateColumns: "230px 1fr", gap: 14, marginBottom: 12 }}>
            <div style={{ fontSize: 16, fontWeight: 900, color: t.inkMuted, paddingLeft: 6 }}>交付模块 / 负责组</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {weeks.map((w, i) => (
                <div
                  key={w}
                  style={{
                    textAlign: "center",
                    padding: "6px 0",
                    borderRadius: t.radiusTag,
                    backgroundColor: i === 3 ? t.accentSoft : t.surfaceSub,
                    color: i === 3 ? t.accent : t.inkSecondary,
                    fontSize: 16,
                    fontWeight: 900,
                  }}
                >
                  {w}
                </div>
              ))}
            </div>
          </div>

          {/* 甘特泳道主体 */}
          <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 12 }}>
            {tasks.map((tk, idx) => {
              const barP = interpolate(frame, [(cueFrames?.[idx] ?? (10 + idx * 8)), (cueFrames?.[idx] ?? (10 + idx * 8)) + 26], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const barColor = idx === tasks.length - 1 ? t.danger : t.chart[idx % t.chart.length];
              return (
                <div
                  key={tk.name}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "230px 1fr",
                    gap: 14,
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      backgroundColor: t.surfaceSub,
                      borderRadius: t.radiusTag,
                      padding: "10px 12px",
                      border: `1px solid ${t.border}`,
                    }}
                  >
                    <div style={{ fontSize: 17, fontWeight: 900, color: t.ink }}>{tk.name}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: t.inkMuted, marginTop: 2 }}>{tk.owner}</div>
                  </div>

                  {/* 右侧时间轨道 */}
                  <div
                    style={{
                      position: "relative",
                      height: 54,
                      borderRadius: t.radiusTag,
                      backgroundColor: t.surfaceSub,
                      border: `1px solid ${t.border}`,
                      overflow: "hidden",
                    }}
                  >
                    {/* 4 周竖向参考线 */}
                    {[25, 50, 75].map((x) => (
                      <div
                        key={x}
                        style={{
                          position: "absolute",
                          left: `${x}%`,
                          top: 0,
                          bottom: 0,
                          width: 1,
                          backgroundColor: t.border,
                        }}
                      />
                    ))}

                    {/* 甘特进度条 */}
                    <div
                      style={{
                        position: "absolute",
                        left: `${tk.startPct}%`,
                        top: 7,
                        bottom: 7,
                        width: `${tk.widthPct * barP}%`,
                        borderRadius: t.radiusTag,
                        backgroundColor: barColor,
                        display: "flex",
                        alignItems: "center",
                        padding: "0 12px",
                        overflow: "hidden",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <span style={{ fontSize: 14, fontWeight: 900, color: vgFg(t) }}>
                        {barP > 0.45 ? tk.deliverable : ""}
                      </span>
                    </div>

                    {/* 实时扫描竖线 */}
                    <div
                      style={{
                        position: "absolute",
                        left: `${scanX}%`,
                        top: 0,
                        bottom: 0,
                        width: 2,
                        backgroundColor: t.danger,
                        opacity: 0.45,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* 底部摘要 */}
          <div
            style={{
              marginTop: 18,
              padding: "14px 20px",
              borderRadius: t.radiusInner,
              backgroundColor: t.surfaceDark,
              color: t.onAccent,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 19, fontWeight: 900 }}>{summary}</span>
            <span style={{ fontSize: 15, fontFamily: FONT_MONO, color: t.highlight, fontWeight: 900 }}>30 DAYS</span>
          </div>
        </div>
      </div>
    </VGStage>
  );
};
