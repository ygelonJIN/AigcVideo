import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { vgBase, vgBox, vgFg, VGStage, VGTitle } from "../visual_charts/VG_Shared";

// ============================================================================
// P14: 电子税务局·个税与社保基数自动比对界面（Ant Design Pro / shadcn Data Table 风格）
// ============================================================================
export const ProTaxSocialCompareUISchema = z.object({
  ...vgBase,
  title: z.string().default("电子税务局个税与社保自动比对预警"),
  badge: z.string().default("TAX SYSTEM UI"),
  systemTitle: z.string().default("电子税务局 / 社保费与个税智能比对台"),
  companyCode: z.string().default("纳税人识别号 91330106MA2K****8X / 2026年Q3"),
  rows: z
    .array(
      z.object({
        item: z.string(),
        taxVal: z.string(),
        socialVal: z.string(),
        diff: z.string(),
        risk: z.boolean(),
      })
    )
    .default([
      { item: "申报在职人数", taxVal: "18 人", socialVal: "7 人", diff: "差额 11 人", risk: true },
      { item: "月均申报工资基数", taxVal: "¥14,800", socialVal: "¥4,520", diff: "低报 69%", risk: true },
      { item: "外包/劳务代发占比", taxVal: "¥92,000", socialVal: "无参保记录", diff: "疑似拆薪", risk: true },
      { item: "对公代扣代缴状态", taxVal: "已申报", socialVal: "已核定", diff: "口径正常", risk: false },
    ]),
  alertBanner: z.string().default("系统检出 3 项口径不一致，已自动推送金税四期核查提示"),

  cueFrames: z.array(z.number()).optional(),
});

export const ProTaxSocialCompareUI: React.FC<z.infer<typeof ProTaxSocialCompareUISchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  systemTitle,
  companyCode,
  rows,
  alertBanner,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const alertPop = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 14, stiffness: 150 } });

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: 0 }}>
          {/* 系统顶栏 */}
          <div
            style={{
              backgroundColor: t.surfaceDark,
              color: t.onAccent,
              padding: "16px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontSize: 21, fontWeight: 900 }}>{systemTitle}</div>
              <div style={{ fontSize: 14, fontFamily: FONT_MONO, opacity: 0.78, marginTop: 4 }}>{companyCode}</div>
            </div>
            <div
              style={{
                padding: "6px 14px",
                borderRadius: t.radiusTag,
                backgroundColor: t.danger,
                color: vgFg(t),
                fontSize: 15,
                fontWeight: 900,
              }}
            >
              异常 3 项
            </div>
          </div>

          <div style={{ padding: "20px 24px 24px" }}>
            {/* 表头 */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1.35fr 1fr 1fr 1.05fr",
                gap: 12,
                padding: "12px 16px",
                borderRadius: t.radiusTag,
                backgroundColor: t.surfaceSub,
                border: `1px solid ${t.border}`,
                fontSize: 16,
                fontWeight: 900,
                color: t.inkSecondary,
              }}
            >
              <span>核查维度</span>
              <span style={{ textAlign: "right" }}>个税申报口径</span>
              <span style={{ textAlign: "right" }}>社保缴费口径</span>
              <span style={{ textAlign: "center" }}>比对结论</span>
            </div>

            {/* 数据行逐条扫描入场 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
              {rows.map((r, idx) => {
                const enter = spring({
                  frame: Math.max(0, frame - (cueFrames?.[idx] ?? (10 + idx * 9))),
                  fps,
                  config: { damping: 16, stiffness: 150 },
                });
                return (
                  <div
                    key={r.item + idx}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.35fr 1fr 1fr 1.05fr",
                      gap: 12,
                      alignItems: "center",
                      padding: "16px 16px",
                      borderRadius: t.radiusInner,
                      backgroundColor: r.risk ? t.dangerSoft : t.surfaceSub,
                      border: `1px solid ${r.risk ? t.danger : t.border}`,
                      opacity: enter,
                      transform: `translateY(${interpolate(enter, [0, 1], [14, 0])}px)`,
                    }}
                  >
                    <span style={{ fontSize: 19, fontWeight: 900, color: t.ink }}>{r.item}</span>
                    <span style={{ fontSize: 20, fontFamily: FONT_MONO, fontWeight: 900, color: t.ink, textAlign: "right" }}>
                      {r.taxVal}
                    </span>
                    <span
                      style={{
                        fontSize: 20,
                        fontFamily: FONT_MONO,
                        fontWeight: 900,
                        color: r.risk ? t.danger : t.inkSecondary,
                        textAlign: "right",
                      }}
                    >
                      {r.socialVal}
                    </span>
                    <span
                      style={{
                        textAlign: "center",
                        padding: "6px 10px",
                        borderRadius: t.radiusTag,
                        backgroundColor: r.risk ? t.danger : t.successSoft,
                        color: r.risk ? vgFg(t) : t.success,
                        fontSize: 15,
                        fontWeight: 900,
                      }}
                    >
                      {r.diff}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 底部风控横幅 */}
            <div
              style={{
                marginTop: 18,
                padding: "15px 20px",
                borderRadius: t.radiusInner,
                backgroundColor: t.danger,
                color: vgFg(t),
                fontSize: 19,
                fontWeight: 900,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transform: `scale(${interpolate(alertPop, [0, 1], [0.95, 1])})`,
                opacity: alertPop,
              }}
            >
              <span>{alertBanner}</span>
              <span style={{ fontFamily: FONT_MONO, fontSize: 15 }}>ALERT</span>
            </div>
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P15: 企查查式·工商股权穿透与风险隔离拓扑图（React Flow / AntV G6 风格）
// ============================================================================
export const ProEquityPenetrationGraphSchema = z.object({
  ...vgBase,
  title: z.string().default("双层股权穿透与风险隔离防火墙架构"),
  badge: z.string().default("EQUITY FLOW"),
  founderName: z.string().default("创始人（自然人股东）"),
  founderSub: z.string().default("不直接担任业务公司法人，隔离连带风险"),
  midLeft: z.object({ name: z.string(), share: z.string(), role: z.string() }).default({
    name: "家族控股有限公司",
    share: "持股 90%",
    role: "资金池 / 利润免税分红",
  }),
  midRight: z.object({ name: z.string(), share: z.string(), role: z.string() }).default({
    name: "核心团队持股平台",
    share: "持股 10%",
    role: "有限合伙 / 绑定骨干激励",
  }),
  bottomNodes: z
    .array(z.object({ name: z.string(), share: z.string(), tag: z.string(), highlight: z.boolean() }))
    .default([
      { name: "业务运营子公司", share: "控股 70%", tag: "对外签约防火墙", highlight: true },
      { name: "知产与品牌公司", share: "控股 100%", tag: "商标专利安全锁定", highlight: false },
      { name: "供应链交付主体", share: "控股 80%", tag: "独立核算降税负", highlight: false },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const ProEquityPenetrationGraph: React.FC<z.infer<typeof ProEquityPenetrationGraphSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  founderName,
  founderSub,
  midLeft,
  midRight,
  bottomNodes,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const p1 = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 4)), fps, config: { damping: 16, stiffness: 140 } });
  const edge1 = interpolate(frame, [(cueFrames?.[0] ?? 4) + 10, cueFrames?.[1] ?? 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p2 = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 24)), fps, config: { damping: 16, stiffness: 140 } });
  const edge2 = interpolate(frame, [(cueFrames?.[1] ?? 24) + 10, cueFrames?.[2] ?? 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p3 = spring({ frame: Math.max(0, frame - (cueFrames?.[2] ?? 44)), fps, config: { damping: 16, stiffness: 140 } });
  const dashOffset = -(frame * 1.4);

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div
          style={{
            ...vgBox(t),
            padding: "24px 26px 26px",
            backgroundImage: `radial-gradient(${t.gridColor} 1.5px, transparent 1.5px)`,
            backgroundSize: "20px 20px",
          }}
        >
          {/* 顶层自然人节点 */}
          <div style={{ display: "flex", justifyContent: "center" }}>
            <div
              style={{
                width: 520,
                backgroundColor: t.surfaceDark,
                color: t.onAccent,
                borderRadius: t.radiusInner,
                padding: "16px 22px",
                textAlign: "center",
                transform: `scale(${interpolate(p1, [0, 1], [0.92, 1])})`,
                opacity: p1,
              }}
            >
              <div style={{ fontSize: 13, fontFamily: FONT_MONO, color: t.highlight, fontWeight: 800 }}>
                ULTIMATE BENEFICIAL OWNER
              </div>
              <div style={{ fontSize: 25, fontWeight: 900, marginTop: 4 }}>{founderName}</div>
              <div style={{ fontSize: 15, opacity: 0.82, marginTop: 4 }}>{founderSub}</div>
            </div>
          </div>

          {/* 第一层连线 */}
          <svg width="884" height="64" viewBox="0 0 884 64" style={{ display: "block" }}>
            <path
              d="M 442 0 C 442 32, 224 24, 224 64"
              fill="none"
              stroke={t.accent}
              strokeWidth="3"
              strokeDasharray="7 5"
              strokeDashoffset={dashOffset}
              opacity={edge1}
            />
            <path
              d="M 442 0 C 442 32, 660 24, 660 64"
              fill="none"
              stroke={t.accentSecondary}
              strokeWidth="3"
              strokeDasharray="7 5"
              strokeDashoffset={dashOffset}
              opacity={edge1}
            />
            {edge1 > 0.4 && (
              <>
                <rect x="262" y="18" width="96" height="24" rx={t.radiusTag} fill={t.accent} />
                <text x="310" y="35" textAnchor="middle" fill={vgFg(t)} fontSize="13" fontWeight="900">
                  {midLeft.share}
                </text>
                <rect x="526" y="18" width="96" height="24" rx={t.radiusTag} fill={t.accentSecondary} />
                <text x="574" y="35" textAnchor="middle" fill={vgFg(t)} fontSize="13" fontWeight="900">
                  {midRight.share}
                </text>
              </>
            )}
          </svg>

          {/* 中层两家控股/持股平台 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, opacity: p2, transform: `translateY(${interpolate(p2, [0, 1], [14, 0])}px)` }}>
            {[midLeft, midRight].map((m, idx) => (
              <div
                key={m.name}
                style={{
                  backgroundColor: t.surface,
                  border: `2px solid ${idx === 0 ? t.accent : t.borderStrong}`,
                  borderRadius: t.radiusInner,
                  padding: "16px 20px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 22, fontWeight: 900, color: t.ink }}>{m.name}</span>
                  <span style={{ fontSize: 14, fontFamily: FONT_MONO, fontWeight: 900, color: t.accent }}>
                    LAYER 02
                  </span>
                </div>
                <div style={{ fontSize: 16, color: t.inkSecondary, fontWeight: 700, marginTop: 6 }}>{m.role}</div>
              </div>
            ))}
          </div>

          {/* 第二层连线（防火墙层 → 3个业务主体） */}
          <svg width="884" height="68" viewBox="0 0 884 68" style={{ display: "block" }}>
            {[146, 442, 738].map((tx, idx) => (
              <g key={tx} opacity={edge2}>
                <path
                  d={`M 224 0 C 224 34, ${tx} 28, ${tx} 68`}
                  fill="none"
                  stroke={idx === 0 ? t.danger : t.accent}
                  strokeWidth="3"
                  strokeDasharray="7 5"
                  strokeDashoffset={dashOffset}
                />
                <rect x={tx - 46} y="24" width="92" height="24" rx={t.radiusTag} fill={t.surface} stroke={t.borderStrong} strokeWidth="1.5" />
                <text x={tx} y="41" textAnchor="middle" fill={t.ink} fontSize="13" fontWeight="900">
                  {bottomNodes[idx]?.share}
                </text>
              </g>
            ))}
          </svg>

          {/* 底层 3 个业务子公司 */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, opacity: p3, transform: `translateY(${interpolate(p3, [0, 1], [16, 0])}px)` }}>
            {bottomNodes.slice(0, 3).map((b) => (
              <div
                key={b.name}
                style={{
                  backgroundColor: b.highlight ? t.dangerSoft : t.surfaceSub,
                  border: `1.5px solid ${b.highlight ? t.danger : t.borderStrong}`,
                  borderRadius: t.radiusInner,
                  padding: "16px 16px 18px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ fontSize: 20, fontWeight: 900, color: t.ink }}>{b.name}</div>
                <div
                  style={{
                    alignSelf: "flex-start",
                    padding: "4px 10px",
                    borderRadius: t.radiusTag,
                    backgroundColor: b.highlight ? t.danger : t.accent,
                    color: vgFg(t),
                    fontSize: 14,
                    fontWeight: 900,
                  }}
                >
                  {b.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// ============================================================================
// P19: 真实微信工作群 / 客户谈判多轮对话推进卡（Mobile Chat Kit 风格）
// ============================================================================
export const ProWeChatDealThreadSchema = z.object({
  ...vgBase,
  title: z.string().default("从质疑到当场打款的真实成交推进"),
  badge: z.string().default("DEAL CHAT"),
  chatHeader: z.string().default("王总（华辰实业采购负责人）"),
  messages: z
    .array(
      z.object({
        side: z.enum(["left", "right"]),
        sender: z.string(),
        text: z.string(),
        cardTitle: z.string().optional(),
        cardSub: z.string().optional(),
      })
    )
    .default([
      {
        side: "left",
        sender: "客户王总",
        text: "你们和普通个人工作室有什么区别？我们集团采购必须走对公专票和合规验收。",
      },
      {
        side: "right",
        sender: "企业全包顾问",
        text: "我们是独立企业主体，全套 6% 专票 + 标准交付 SOP + 违约兜底条款，这是资质包。",
        cardTitle: "《企业合规资质与标准交付协议.pdf》",
        cardSub: "2.8 MB / 对公专票直开",
      },
      {
        side: "left",
        sender: "客户王总",
        text: "法务刚看完了，条款很规范！直接按年度方案签，今天安排财务打首付款。",
      },
      {
        side: "right",
        sender: "财务对公通知",
        text: "已收到华辰实业对公首付款，项目交付群已自动建档启动。",
        cardTitle: "对公银行入账 ¥128,000.00",
        cardSub: "已核验 / 专票开具中",
      },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const ProWeChatDealThread: React.FC<z.infer<typeof ProWeChatDealThreadSchema>> = ({
  theme,
  transparentBg,
  title,
  badge,
  chatHeader,
  messages,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: 0 }}>
          {/* 仿微信顶栏 */}
          <div
            style={{
              backgroundColor: t.surfaceDark,
              color: t.onAccent,
              padding: "16px 24px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 22, fontWeight: 900 }}>{chatHeader}</span>
            <span style={{ fontSize: 14, fontFamily: FONT_MONO, color: t.highlight, fontWeight: 800 }}>
              VERIFIED CHAT
            </span>
          </div>

          {/* 聊天消息流 */}
          <div style={{ padding: "22px 26px 26px", display: "flex", flexDirection: "column", gap: 16 }}>
            {messages.map((m, idx) => {
              const pop = spring({
                frame: Math.max(0, frame - (cueFrames?.[idx] ?? (8 + idx * 18))),
                fps,
                config: { damping: 15, stiffness: 145 },
              });
              const isRight = m.side === "right";
              return (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isRight ? "flex-end" : "flex-start",
                    opacity: pop,
                    transform: `translateY(${interpolate(pop, [0, 1], [18, 0])}px)`,
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 800, color: t.inkMuted, marginBottom: 5 }}>
                    {m.sender}
                  </div>
                  <div
                    style={{
                      maxWidth: "82%",
                      padding: "14px 18px",
                      borderRadius: t.radiusInner,
                      backgroundColor: isRight ? t.accent : t.surfaceSub,
                      color: isRight ? vgFg(t) : t.ink,
                      border: `1px solid ${isRight ? t.accent : t.borderStrong}`,
                      fontSize: 20,
                      lineHeight: 1.48,
                      fontWeight: 700,
                    }}
                  >
                    <div>{m.text}</div>
                    {m.cardTitle && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "12px 14px",
                          borderRadius: t.radiusTag,
                          backgroundColor: t.surface,
                          color: t.ink,
                          border: `1px solid ${t.borderStrong}`,
                        }}
                      >
                        <div style={{ fontSize: 18, fontWeight: 900, color: t.accent }}>{m.cardTitle}</div>
                        {m.cardSub && (
                          <div style={{ fontSize: 14, color: t.inkMuted, fontWeight: 700, marginTop: 3 }}>
                            {m.cardSub}
                          </div>
                        )}
                      </div>
                    )}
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
// P21: 纯透明·多条实时系统/微信风控与成交弹窗叠层（Sonner / Magic UI Animated List 风格）
// ============================================================================
export const ProSystemToastStackSchema = z.object({
  ...vgBase,
  mode: z.enum(["alert", "deal"]).default("alert"),
  toasts: z
    .array(
      z.object({
        app: z.string(),
        time: z.string(),
        title: z.string(),
        body: z.string(),
        tag: z.string(),
      })
    )
    .default([
      {
        app: "电子税务局预警",
        time: "刚刚",
        title: "公私混用流水异常提示",
        body: "检出个人账户月度高频收款 ¥18.4万，请核对申报口径",
        tag: "高危",
      },
      {
        app: "社保缴费比对",
        time: "2分钟前",
        title: "个税与社保人数不一致",
        body: "申报个税 18 人，当前实缴社保仅 7 人，存在补缴风险",
        tag: "核查",
      },
      {
        app: "企业法务提醒",
        time: "5分钟前",
        title: "外包合同缺少知产归属条款",
        body: "建议立即补签补充协议，避免核心成果权属争议",
        tag: "待处理",
      },
    ]),
});

export const ProSystemToastStack: React.FC<z.infer<typeof ProSystemToastStackSchema>> = ({
  theme,
  transparentBg,
  mode,
  toasts,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const isAlert = mode === "alert";

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ width: 880, display: "flex", flexDirection: "column", gap: 16 }}>
        {toasts.map((item, idx) => {
          const pop = spring({
            frame: Math.max(0, frame - (4 + idx * 14)),
            fps,
            config: { damping: 14, stiffness: 160 },
          });
          return (
            <div
              key={item.title + idx}
              style={{
                backgroundColor: t.surface,
                borderRadius: t.radiusCard,
                border: `2px solid ${isAlert ? t.danger : t.accent}`,
                boxShadow: t.cardShadow,
                padding: "20px 24px",
                opacity: pop,
                transform: `translateY(${interpolate(pop, [0, 1], [-24, 0])}px) scale(${interpolate(pop, [0, 1], [0.94, 1])})`,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      backgroundColor: isAlert ? t.danger : t.success,
                      display: "inline-block",
                    }}
                  />
                  <span style={{ fontSize: 17, fontWeight: 900, color: t.inkSecondary }}>{item.app}</span>
                  <span style={{ fontSize: 15, fontFamily: FONT_MONO, color: t.inkMuted }}>{item.time}</span>
                </div>
                <span
                  style={{
                    padding: "4px 12px",
                    borderRadius: t.radiusTag,
                    backgroundColor: isAlert ? t.danger : t.accent,
                    color: vgFg(t),
                    fontSize: 14,
                    fontWeight: 900,
                  }}
                >
                  {item.tag}
                </span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 900, color: t.ink }}>{item.title}</div>
              <div style={{ fontSize: 19, fontWeight: 600, color: t.inkSecondary, lineHeight: 1.4 }}>{item.body}</div>
            </div>
          );
        })}
      </div>
    </VGStage>
  );
};
