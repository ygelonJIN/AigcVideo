import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import {
  CheckLegendBar,
  cueAt,
  Editorial3DCanvas,
  EditorialTitle,
  NV3DBaseSchema,
  ZFloat,
} from "./NV3D_Primitives";

/* ============================================================================
 * NV27 · 3D 多方立场站队三栏板（各栏不同景深抬升）
 * ========================================================================== */
export const NV27_ThreeForcesBoardSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("局中三方，各自算盘"),
  subtitle: z.string().default("THREE STAKEHOLDERS · STANCE BOARD"),
  cols: z
    .array(z.object({ role: z.string(), stance: z.string(), note: z.string() }))
    .default([
      { role: "监管 / 政策方", stance: "收紧核查", note: "严盯会计披露与出口合规" },
      { role: "英伟达核心层", stance: "绑定生态", note: "以投促买锁住长期订单" },
      { role: "下游 AI 厂商", stance: "抱团取暖", note: "靠担保与融资续命扩张" },
    ]),
});

export const NV27_ThreeForcesBoard: React.FC<z.infer<typeof NV27_ThreeForcesBoardSchema>> = ({
  theme, transparentBg, sourceText, cueFrames, title, subtitle, cols,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const accents = [t.danger, t.accent, t.accentSecondary];
  const depths = [32, 62, 32];

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="swing_rl" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} mb={44} />
      <div style={{ width: 920, display: "flex", gap: 22, transformStyle: "preserve-3d" }}>
        {cols.slice(0, 3).map((c, i) => {
          const p = spring({ frame: Math.max(0, frame - cueAt(cueFrames, i, 6 + i * 16)), fps, config: { damping: 14, stiffness: 135 } });
          return (
            <ZFloat
              key={i}
              z={depths[i]}
              style={{
                flex: i === 1 ? 1.12 : 1,
                backgroundColor: t.surface,
                borderTop: `6px solid ${accents[i]}`,
                borderRadius: 12,
                boxShadow: `0 22px 54px rgba(0,0,0,0.18)`,
                padding: "32px 24px",
                opacity: p,
                transform: `translateZ(${depths[i]}px) translateY(${interpolate(p, [0, 1], [44, 0])}px)`,
              }}
            >
              <div style={{ fontSize: 20, fontWeight: 800, color: t.inkMuted, marginBottom: 16 }}>{c.role}</div>
              <div style={{ fontSize: 38, fontWeight: 900, color: accents[i], marginBottom: 18 }}>{c.stance}</div>
              <div style={{ fontSize: 23, fontWeight: 700, color: t.inkSecondary, lineHeight: 1.5 }}>{c.note}</div>
            </ZFloat>
          );
        })}
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV28 · 3D 杂志风大数字冲击屏（刻度标尺 + 浮空数字）
 * ========================================================================== */
export const NV28_KeyNumberHeroSchema = z.object({
  ...NV3DBaseSchema,
  kicker: z.string().default("SINGLE-DAY SHOCK"),
  targetVal: z.number().default(16.34),
  prefix: z.string().default("-"),
  suffix: z.string().default("%"),
  label: z.string().default("10 个交易日累计回撤"),
});

export const NV28_KeyNumberHero: React.FC<z.infer<typeof NV28_KeyNumberHeroSchema>> = ({
  theme, transparentBg, sourceText, kicker, targetVal, prefix, suffix, label,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const val = interpolate(frame, [4, 52], [0, targetVal], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const ruleW = interpolate(frame, [14, 58], [0, 620], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="close_pull" sourceText={sourceText}>
      <div style={{ width: 880, padding: "64px 52px", borderRadius: 16, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, boxShadow: `0 28px 68px rgba(0,0,0,0.18)`, display: "flex", flexDirection: "column", alignItems: "center", transformStyle: "preserve-3d" }}>
        <ZFloat z={24} style={{ fontSize: 21, fontWeight: 800, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 4, marginBottom: 18 }}>
          {kicker}
        </ZFloat>
        <ZFloat z={72} style={{ fontSize: 164, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, lineHeight: 1, textShadow: `0 18px 40px rgba(0,0,0,0.14)` }}>
          {prefix}{val.toFixed(2)}{suffix}
        </ZFloat>
        <div style={{ width: ruleW, height: 5, backgroundColor: t.accent, marginTop: 32, marginBottom: 26, borderRadius: 3 }} />
        <ZFloat z={36} style={{ fontSize: 38, fontWeight: 900, color: t.ink }}>
          {label}
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV29 · 3D 财务健康度核查清单卡 + 悬浮结论徽章
 * ========================================================================== */
export const NV29_ChecklistAuditCardSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("财务健康度 · 四项速查"),
  subtitle: z.string().default("AUDIT CHECKLIST · 4 SIGNALS"),
  summaryTag: z.string().default("2 项亮灯 · 2 项预警"),
  rows: z
    .array(z.object({ text: z.string(), pass: z.boolean() }))
    .default([
      { text: "自由现金流匹配净利润", pass: true },
      { text: "前五大客户集中度偏高", pass: false },
      { text: "表外租赁担保持续增加", pass: false },
      { text: "核心研发投入保持领先", pass: true },
    ]),
});

export const NV29_ChecklistAuditCard: React.FC<z.infer<typeof NV29_ChecklistAuditCardSchema>> = ({
  theme, transparentBg, sourceText, cueFrames, title, subtitle, summaryTag, rows,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const badgePop = spring({ frame: Math.max(0, frame - 66), fps, config: { damping: 12, stiffness: 160 } });

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="dolly_left" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} mb={34} />
      <div style={{ position: "relative", width: 880, backgroundColor: t.surface, border: `1.5px solid ${t.borderStrong}`, borderRadius: 14, boxShadow: `0 26px 64px rgba(0,0,0,0.18)`, padding: "40px 44px 56px", boxSizing: "border-box", transformStyle: "preserve-3d" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {rows.map((r, i) => {
            const p = spring({ frame: Math.max(0, frame - cueAt(cueFrames, i, 8 + i * 14)), fps, config: { damping: 14, stiffness: 140 } });
            const c = r.pass ? t.accent : t.danger;
            return (
              <ZFloat
                key={i}
                z={r.pass ? 22 : 40}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "20px 24px",
                  borderRadius: 10,
                  backgroundColor: t.surfaceSub,
                  borderLeft: `6px solid ${c}`,
                  opacity: p,
                }}
              >
                <span style={{ fontSize: 30, fontWeight: 800, color: t.ink }}>{r.text}</span>
                <span style={{ fontSize: 28, fontWeight: 900, color: c }}>{r.pass ? "✓" : "✕"}</span>
              </ZFloat>
            );
          })}
        </div>
        <ZFloat z={68} style={{ position: "absolute", right: 32, bottom: -24, padding: "12px 26px", borderRadius: 8, backgroundColor: t.surfaceDark, border: `2px solid ${t.highlight}`, color: t.highlight, fontSize: 22, fontWeight: 900, boxShadow: `0 18px 40px rgba(0,0,0,0.3)`, opacity: badgePop }}>
          {summaryTag}
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV30 · 3D 核心追问留白停顿卡（01:40 精工 3D 版）
 * ========================================================================== */
export const NV30_QuestionPauseCardSchema = z.object({
  ...NV3DBaseSchema,
  kicker: z.string().default("WAIT A SECOND"),
  line1: z.string().default("那这背后，"),
  line2: z.string().default("到底是谁想搞垮他？"),
});

export const NV30_QuestionPauseCard: React.FC<z.infer<typeof NV30_QuestionPauseCardSchema>> = ({
  theme, transparentBg, sourceText, kicker, line1, line2,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p1 = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 16, stiffness: 120 } });
  const p2 = spring({ frame: Math.max(0, frame - 20), fps, config: { damping: 14, stiffness: 140 } });
  const ul = interpolate(frame, [32, 62], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="diag_br" sourceText={sourceText}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transformStyle: "preserve-3d" }}>
        <ZFloat z={24} style={{ fontSize: 22, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, letterSpacing: 5, marginBottom: 24 }}>
          {kicker}
        </ZFloat>
        <ZFloat z={30} style={{ fontSize: 64, fontWeight: 900, color: t.inkMuted, opacity: p1, marginBottom: 14 }}>
          {line1}
        </ZFloat>
        <ZFloat z={68} style={{ position: "relative", paddingBottom: 20 }}>
          <div style={{ fontSize: 82, fontWeight: 900, color: t.ink, opacity: p2 }}>{line2}</div>
          <div style={{ position: "absolute", left: 0, bottom: 0, width: `${ul}%`, height: 9, backgroundColor: t.danger, borderRadius: 4 }} />
        </ZFloat>
      </div>
    </Editorial3DCanvas>
  );
};

/* ============================================================================
 * NV31 · 3D 正反两面收官双栏账本
 * ========================================================================== */
export const NV31_EndgameDualColumnSchema = z.object({
  ...NV3DBaseSchema,
  title: z.string().default("一分钟看懂最终结论"),
  subtitle: z.string().default("FINAL LEDGER · SUPPORT VS RISK"),
  leftTitle: z.string().default("短期支撑"),
  leftItems: z.array(z.string()).default(["算力刚需仍在增长", "软件生态壁垒极深", "大厂资本开支托底"]),
  rightTitle: z.string().default("长期隐忧"),
  rightItems: z.array(z.string()).default(["循环融资透支预期", "地缘与出口限制", "高估值容错率极低"]),
});

export const NV31_EndgameDualColumn: React.FC<z.infer<typeof NV31_EndgameDualColumnSchema>> = ({
  theme, transparentBg, sourceText, cueFrames, title, subtitle, leftTitle, leftItems, rightTitle, rightItems,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <Editorial3DCanvas t={t} transparentBg={transparentBg} rig="dolly_right" sourceText={sourceText}>
      <EditorialTitle t={t} title={title} sub={subtitle} mb={36} />
      <div style={{ width: 920, display: "flex", alignItems: "stretch", backgroundColor: t.surface, borderRadius: 16, border: `1.5px solid ${t.borderStrong}`, boxShadow: `0 26px 66px rgba(0,0,0,0.18)`, overflow: "hidden", transformStyle: "preserve-3d" }}>
        <div style={{ flex: 1, padding: "40px 36px", borderRight: `1.5px solid ${t.border}` }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: t.accent, marginBottom: 28 }}>{leftTitle}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {leftItems.map((it, i) => {
              const p = spring({ frame: Math.max(0, frame - cueAt(cueFrames, i, 8 + i * 12)), fps, config: { damping: 15, stiffness: 135 } });
              return <div key={i} style={{ fontSize: 28, fontWeight: 800, color: t.ink, opacity: p }}>+ {it}</div>;
            })}
          </div>
        </div>
        <div style={{ flex: 1, padding: "40px 36px" }}>
          <div style={{ fontSize: 34, fontWeight: 900, color: t.danger, marginBottom: 28 }}>{rightTitle}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {rightItems.map((it, i) => {
              const p = spring({ frame: Math.max(0, frame - cueAt(cueFrames, i + 3, 20 + i * 12)), fps, config: { damping: 15, stiffness: 135 } });
              return <div key={i} style={{ fontSize: 28, fontWeight: 800, color: t.ink, opacity: p }}>− {it}</div>;
            })}
          </div>
        </div>
      </div>
      <CheckLegendBar t={t} items={[{ label: "短期基本面", color: t.accent, checked: true }, { label: "长期风险面", color: t.danger, checked: true }]} />
    </Editorial3DCanvas>
  );
};
