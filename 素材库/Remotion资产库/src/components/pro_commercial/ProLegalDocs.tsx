import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { vgBase, vgBox, vgFg, VGStage, VGTitle } from "../visual_charts/VG_Shared";

// ============================================================================
// P04: 红头文件逐行扫读高亮卡（政策/税务/工商新规拆解）
// ============================================================================
export const ProRedHeaderDocScanSchema = z.object({
  ...vgBase,
  title: z.string().default("红头文件关键合规条款扫读"),
  badge: z.string().default("POLICY BRIEF"),
  issuer: z.string().default("国家税务与市场监管联合通知"),
  docNo: z.string().default("税总合规发〔2026〕18号"),
  docTitle: z.string().default("关于规范灵活就业与企业用工税务申报的指导意见"),
  clauses: z
    .array(
      z.object({
        no: z.string(),
        prefix: z.string(),
        highlight: z.string(),
        suffix: z.string(),
        tag: z.string(),
      })
    )
    .default([
      {
        no: "一、",
        prefix: "所有个人收款账户单月高频经营流水超过限额，系统将自动触发",
        highlight: "公私混用税务比对预警",
        suffix: "。",
        tag: "风控红线",
      },
      {
        no: "二、",
        prefix: "异地用工与远程交付团队须建立完整考勤、合同及支付凭证，做到",
        highlight: "业务流与资金流一致",
        suffix: "。",
        tag: "核查重点",
      },
      {
        no: "三、",
        prefix: "小微主体完成规范化建账及合规申报后，可依法享受",
        highlight: "普惠性税费减免政策",
        suffix: "。",
        tag: "红利窗口",
      },
    ]),
  stampText: z.string().default("合规必读"),
});

export const ProRedHeaderDocScan: React.FC<z.infer<typeof ProRedHeaderDocScanSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  issuer,
  docNo,
  docTitle,
  clauses,
  stampText,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const docIn = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const stampPop = spring({ frame: Math.max(0, frame - 66), fps, config: { damping: 12, stiffness: 180 } });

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
            border: `${t.borderWidth}px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
            padding: "34px 40px 36px",
            position: "relative",
            overflow: "hidden",
            transform: `translateY(${interpolate(docIn, [0, 1], [26, 0])}px)`,
            opacity: docIn,
          }}
        >
          {/* 红头抬头 */}
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 34, fontWeight: 900, color: t.stamp, letterSpacing: 4 }}>
              {issuer}
            </div>
            <div style={{ fontSize: 17, fontFamily: FONT_MONO, color: t.inkMuted, marginTop: 8, fontWeight: 700 }}>
              {docNo}
            </div>
            {/* 红头双横线 */}
            <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ height: 4, backgroundColor: t.stamp }} />
              <div style={{ height: 1.5, backgroundColor: t.stamp }} />
            </div>
          </div>

          {/* 公文标题 */}
          <div
            style={{
              textAlign: "center",
              fontSize: 25,
              fontWeight: 900,
              color: t.paperInk,
              marginTop: 22,
              marginBottom: 22,
              lineHeight: 1.4,
            }}
          >
            {docTitle}
          </div>

          {/* 条款逐行扫读区 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {clauses.map((cl, idx) => {
              const startF = 16 + idx * 16;
              const hiProg = interpolate(frame, [startF, startF + 14], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const tagPop = spring({
                frame: Math.max(0, frame - (startF + 8)),
                fps,
                config: { damping: 14, stiffness: 150 },
              });
              const isActive = frame >= startF && frame < startF + 18;
              return (
                <div
                  key={cl.no + idx}
                  style={{
                    padding: "16px 20px",
                    borderRadius: t.radiusInner,
                    backgroundColor: isActive ? t.accentSoft : t.surfaceSub,
                    border: `1px solid ${isActive ? t.accent : t.border}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 16,
                  }}
                >
                  <div style={{ fontSize: 22, lineHeight: 1.65, color: t.paperInk, fontWeight: 600, flex: 1 }}>
                    <span style={{ fontWeight: 900, color: t.stamp }}>{cl.no}</span>
                    {cl.prefix}
                    <span
                      style={{
                        position: "relative",
                        display: "inline-block",
                        padding: "0 6px",
                        margin: "0 2px",
                        fontWeight: 900,
                        color: hiProg > 0.35 ? t.onHighlight : t.paperInk,
                        backgroundImage: `linear-gradient(90deg, ${t.highlight} ${hiProg * 100}%, transparent ${hiProg * 100}%)`,
                        borderRadius: 4,
                      }}
                    >
                      {cl.highlight}
                    </span>
                    {cl.suffix}
                  </div>
                  <div
                    style={{
                      flexShrink: 0,
                      padding: "6px 12px",
                      borderRadius: t.radiusTag,
                      backgroundColor: idx === 0 ? t.danger : t.accent,
                      color: vgFg(t),
                      fontSize: 15,
                      fontWeight: 900,
                      transform: `scale(${tagPop})`,
                      opacity: tagPop,
                      marginTop: 4,
                    }}
                  >
                    {cl.tag}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 右下角公章 */}
          <div
            style={{
              position: "absolute",
              right: 42,
              bottom: 24,
              width: 122,
              height: 122,
              borderRadius: "50%",
              border: `4px solid ${t.stamp}`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: t.stamp,
              transform: `rotate(-14deg) scale(${interpolate(stampPop, [0, 1], [1.9, 1])})`,
              opacity: stampPop * 0.88,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                width: 106,
                height: 106,
                borderRadius: "50%",
                border: `1.5px solid ${t.stamp}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: 2 }}>{stampText}</span>
              <span style={{ fontSize: 11, fontFamily: FONT_MONO, fontWeight: 800, marginTop: 2 }}>VERIFIED</span>
            </div>
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P05: 合同条款红线批注审核卡（法务避坑 / 条款修订）
// ============================================================================
export const ProContractRedlineSchema = z.object({
  ...vgBase,
  title: z.string().default("合同高危条款法务红线批注"),
  badge: z.string().default("LEGAL REDLINE"),
  contractTitle: z.string().default("《年度商业合作与外包服务协议》"),
  docMeta: z.string().default("审核版本 V2.4 / 风险检出 3 处"),
  clauses: z
    .array(
      z.object({
        clauseNo: z.string(),
        original: z.string(),
        riskPhrase: z.string(),
        revision: z.string(),
        riskLevel: z.string(),
      })
    )
    .default([
      {
        clauseNo: "第 4.2 条",
        original: "项目验收标准以甲方最终口头满意为准，",
        riskPhrase: "甲方有权无限期顺延尾款结算",
        revision: "改为：交付后 5 个工作日内书面验收，逾期视为通过并付清尾款。",
        riskLevel: "高危",
      },
      {
        clauseNo: "第 7.1 条",
        original: "合作期内乙方产出的一切通用底层方法论及工具，",
        riskPhrase: "知识产权无偿永久归甲方独占",
        revision: "改为：仅项目定制成果归甲方，乙方既有底层工具仍归乙方所有。",
        riskLevel: "高危",
      },
      {
        clauseNo: "第 9.3 条",
        original: "若发生单方提前解约，违约方须承担",
        riskPhrase: "合同总额 300% 的惩罚性违约金",
        revision: "改为：按已完成工作量结算，违约金上限不超过未履行部分 20%。",
        riskLevel: "中危",
      },
    ]),
  summaryBadge: z.string().default("修订后回款与知产风险降低 90%"),
});

export const ProContractRedline: React.FC<z.infer<typeof ProContractRedlineSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  contractTitle,
  docMeta,
  clauses,
  summaryBadge,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "24px 28px 26px" }}>
          {/* 顶部文档头 */}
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
            <div>
              <div style={{ fontSize: 24, fontWeight: 900, color: t.ink }}>{contractTitle}</div>
              <div style={{ fontSize: 16, color: t.inkMuted, marginTop: 4, fontWeight: 700 }}>{docMeta}</div>
            </div>
            <div
              style={{
                padding: "6px 14px",
                borderRadius: t.radiusTag,
                backgroundColor: t.dangerSoft,
                color: t.danger,
                fontSize: 16,
                fontWeight: 900,
              }}
            >
              REDLINE REVIEW
            </div>
          </div>

          {/* 3 条条款 + 红线删除线 + 修订批注 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {clauses.map((item, idx) => {
              const baseF = 10 + idx * 18;
              const strikeP = interpolate(frame, [baseF, baseF + 12], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const revPop = spring({
                frame: Math.max(0, frame - (baseF + 10)),
                fps,
                config: { damping: 15, stiffness: 140 },
              });
              return (
                <div
                  key={item.clauseNo + idx}
                  style={{
                    backgroundColor: t.surfaceSub,
                    borderRadius: t.radiusInner,
                    border: `1px solid ${t.border}`,
                    padding: "16px 18px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 17, fontFamily: FONT_MONO, fontWeight: 900, color: t.accent }}>
                      {item.clauseNo}
                    </span>
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: t.radiusTag,
                        backgroundColor: t.danger,
                        color: vgFg(t),
                        fontSize: 14,
                        fontWeight: 900,
                      }}
                    >
                      {item.riskLevel}陷阱
                    </span>
                  </div>

                  {/* 原文 + 动态红线划掉 */}
                  <div style={{ fontSize: 20, lineHeight: 1.5, color: t.ink, fontWeight: 600 }}>
                    {item.original}
                    <span
                      style={{
                        position: "relative",
                        display: "inline-block",
                        color: t.danger,
                        fontWeight: 900,
                        backgroundColor: t.dangerSoft,
                        padding: "0 6px",
                        borderRadius: 4,
                      }}
                    >
                      {item.riskPhrase}
                      <span
                        style={{
                          position: "absolute",
                          left: 0,
                          top: "52%",
                          height: 3.5,
                          width: `${strikeP * 100}%`,
                          backgroundColor: t.danger,
                        }}
                      />
                    </span>
                  </div>

                  {/* 法务修订建议框 */}
                  <div
                    style={{
                      padding: "10px 14px",
                      borderRadius: t.radiusTag,
                      backgroundColor: t.surface,
                      border: `1px solid ${t.borderStrong}`,
                      fontSize: 18,
                      fontWeight: 800,
                      color: t.success,
                      opacity: revPop,
                      transform: `translateX(${interpolate(revPop, [0, 1], [16, 0])}px)`,
                    }}
                  >
                    {item.revision}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 底部汇总条 */}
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
            <span style={{ fontSize: 20, fontWeight: 900 }}>{summaryBadge}</span>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: t.highlight, fontWeight: 900 }}>
              LEGAL SAFE
            </span>
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P06: 银行流水 / 税务对账高密度滚动表（公私混用 / 金税四期核验）
// ============================================================================
export const ProBankTaxLedgerSchema = z.object({
  ...vgBase,
  title: z.string().default("金税四期流水与发票自动比对台账"),
  badge: z.string().default("TAX AUDIT LEDGER"),
  accountInfo: z.string().default("对公基本户 6228 **** 9042 / 2026年Q3"),
  rows: z
    .array(
      z.object({
        date: z.string(),
        desc: z.string(),
        party: z.string(),
        amount: z.string(),
        status: z.string(),
        alert: z.boolean(),
      })
    )
    .default([
      { date: "08-03", desc: "年度技术服务费", party: "星云科技有限公司", amount: "+128,000", status: "三流一致", alert: false },
      { date: "08-07", desc: "个人微信提现转入", party: "张** 私人账户", amount: "+86,500", status: "公私混用", alert: true },
      { date: "08-12", desc: "设计外包结算款", party: "极光设计工作室", amount: "-42,000", status: "缺进项票", alert: true },
      { date: "08-19", desc: "企业咨询首付款", party: "华辰实业集团", amount: "+215,000", status: "已开专票", alert: false },
      { date: "08-24", desc: "大额无备注转出", party: "李** 私人卡", amount: "-150,000", status: "风控预警", alert: true },
      { date: "08-29", desc: "园区代发合规薪酬", party: "合规服务专户", amount: "-94,200", status: "完税入账", alert: false },
    ]),
  totalFlow: z.string().default("¥715,700"),
  alertCount: z.string().default("3 笔高危"),
  alertAmount: z.string().default("¥278,500"),
});

export const ProBankTaxLedger: React.FC<z.infer<typeof ProBankTaxLedgerSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  accountInfo,
  rows,
  totalFlow,
  alertCount,
  alertAmount,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const footerPop = spring({ frame: Math.max(0, frame - 56), fps, config: { damping: 14, stiffness: 140 } });

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "22px 24px 24px" }}>
          {/* 账户信息头 */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 14,
              borderBottom: `1px solid ${t.border}`,
              marginBottom: 14,
            }}
          >
            <div style={{ fontSize: 18, fontFamily: FONT_MONO, fontWeight: 800, color: t.inkSecondary }}>
              {accountInfo}
            </div>
            <div
              style={{
                padding: "5px 12px",
                borderRadius: t.radiusTag,
                backgroundColor: t.accentSoft,
                color: t.accent,
                fontSize: 15,
                fontWeight: 900,
              }}
            >
              自动核验中
            </div>
          </div>

          {/* 表头 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "86px 1.25fr 1.15fr 132px 116px",
              gap: 10,
              padding: "10px 14px",
              borderRadius: t.radiusTag,
              backgroundColor: t.surfaceDark,
              color: t.onAccent,
              fontSize: 15,
              fontWeight: 800,
            }}
          >
            <span>日期</span>
            <span>业务摘要</span>
            <span>对方户名</span>
            <span style={{ textAlign: "right" }}>金额 (元)</span>
            <span style={{ textAlign: "center" }}>核验状态</span>
          </div>

          {/* 流水明细逐行滑入与异常高亮 */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
            {rows.map((r, idx) => {
              const rowIn = spring({
                frame: Math.max(0, frame - (8 + idx * 7)),
                fps,
                config: { damping: 16, stiffness: 150 },
              });
              return (
                <div
                  key={r.date + idx}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "86px 1.25fr 1.15fr 132px 116px",
                    gap: 10,
                    alignItems: "center",
                    padding: "13px 14px",
                    borderRadius: t.radiusTag,
                    backgroundColor: r.alert ? t.dangerSoft : t.surfaceSub,
                    border: `1px solid ${r.alert ? t.danger : t.border}`,
                    opacity: rowIn,
                    transform: `translateY(${interpolate(rowIn, [0, 1], [14, 0])}px)`,
                  }}
                >
                  <span style={{ fontSize: 16, fontFamily: FONT_MONO, fontWeight: 700, color: t.inkMuted }}>
                    {r.date}
                  </span>
                  <span style={{ fontSize: 18, fontWeight: 800, color: t.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {r.desc}
                  </span>
                  <span style={{ fontSize: 16, fontWeight: 600, color: t.inkSecondary, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {r.party}
                  </span>
                  <span
                    style={{
                      fontSize: 18,
                      fontFamily: FONT_MONO,
                      fontWeight: 900,
                      textAlign: "right",
                      color: r.alert ? t.danger : t.ink,
                    }}
                  >
                    {r.amount}
                  </span>
                  <span
                    style={{
                      textAlign: "center",
                      padding: "4px 8px",
                      borderRadius: t.radiusTag,
                      backgroundColor: r.alert ? t.danger : t.successSoft,
                      color: r.alert ? vgFg(t) : t.success,
                      fontSize: 14,
                      fontWeight: 900,
                    }}
                  >
                    {r.status}
                  </span>
                </div>
              );
            })}
          </div>

          {/* 底部统计汇总 */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 12,
              marginTop: 16,
              paddingTop: 14,
              borderTop: `1px solid ${t.border}`,
              opacity: footerPop,
              transform: `translateY(${interpolate(footerPop, [0, 1], [12, 0])}px)`,
            }}
          >
            <div style={{ backgroundColor: t.surfaceSub, borderRadius: t.radiusInner, padding: "12px 16px" }}>
              <div style={{ fontSize: 15, color: t.inkMuted, fontWeight: 700 }}>抽检总流水</div>
              <div style={{ fontSize: 28, fontFamily: FONT_MONO, fontWeight: 900, color: t.ink, marginTop: 4 }}>
                {totalFlow}
              </div>
            </div>
            <div style={{ backgroundColor: t.dangerSoft, borderRadius: t.radiusInner, padding: "12px 16px", border: `1px solid ${t.danger}` }}>
              <div style={{ fontSize: 15, color: t.danger, fontWeight: 800 }}>异常待处理</div>
              <div style={{ fontSize: 28, fontFamily: FONT_MONO, fontWeight: 900, color: t.danger, marginTop: 4 }}>
                {alertCount}
              </div>
            </div>
            <div style={{ backgroundColor: t.dangerSoft, borderRadius: t.radiusInner, padding: "12px 16px", border: `1px solid ${t.danger}` }}>
              <div style={{ fontSize: 15, color: t.danger, fontWeight: 800 }}>涉险敞口金额</div>
              <div style={{ fontSize: 28, fontFamily: FONT_MONO, fontWeight: 900, color: t.danger, marginTop: 4 }}>
                {alertAmount}
              </div>
            </div>
          </div>
        </div>
      </div>
    </VGStage>
  );
};
