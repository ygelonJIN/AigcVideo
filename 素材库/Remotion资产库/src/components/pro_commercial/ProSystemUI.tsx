import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { vgBase, vgBox, vgFg, VGStage, VGTitle } from "../visual_charts/VG_Shared";

// ============================================================================
// P14: 电子税务局·个税与社保基数自动比对界面（Ant Design Pro / shadcn Data Table 风格）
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

  // 顶层节点第 0 帧立即进场，防 cueFrames[0] 过晚导致空屏
  const p1 = spring({ frame, fps, config: { damping: 16, stiffness: 140 } });
  const edge1 = interpolate(frame, [(cueFrames?.[0] ?? 4) + 10, cueFrames?.[1] ?? 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p2 = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 24)), fps, config: { damping: 16, stiffness: 140 } });
  const edge2 = interpolate(frame, [(cueFrames?.[1] ?? 24) + 10, cueFrames?.[2] ?? 56], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p3 = spring({ frame: Math.max(0, frame - (cueFrames?.[2] ?? 44)), fps, config: { damping: 16, stiffness: 140 } });
  const dashOffset = -(frame * 1.4);

  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transformStyle: "preserve-3d" }}>
        <div style={{ transform: "translateZ(30px)" }}>
          <VGTitle title={title} badge={badge} t={t} />
        </div>
        <div
          style={{
            ...vgBox(t),
            padding: "24px 26px 26px",
            backgroundImage: `radial-gradient(${t.gridColor} 1.5px, transparent 1.5px)`,
            backgroundSize: "20px 20px",
            transformStyle: "preserve-3d",
          }}
        >
          {/* 顶层自然人节点（最高层悬浮） */}
          <div style={{ display: "flex", justifyContent: "center", transform: "translateZ(56px)" }}>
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

          {/* 中层两家控股/持股平台（中层悬浮） */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, opacity: p2, transform: `translateZ(34px) translateY(${interpolate(p2, [0, 1], [14, 0])}px)`, transformStyle: "preserve-3d" }}>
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

          {/* 底层 3 个业务子公司（浅浮层） */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, opacity: p3, transform: `translateZ(18px) translateY(${interpolate(p3, [0, 1], [16, 0])}px)` }}>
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
