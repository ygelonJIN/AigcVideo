import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { BaseDark, BaseEditorial, BaseJack, DuStage, cardShell, innerShell, pillStyle } from "./shared";

// ============================================================================
// A93 <- DU02-TimelineDelivery (daisyui: timeline.css)
// ============================================================================
export const DU02TimelineDeliverySchema = z.object({
  ...BaseEditorial,
  eyebrow: z.string().default("90-DAY ROADMAP"),
  title: z.string().default("从个体手艺到公司运转时间轴"),
  nodes: z
    .array(z.object({ day: z.string(), title: z.string(), sub: z.string() }))
    .default([
      { day: "DAY 01", title: "商业模型拆解", sub: "毛利核算与单品定价" },
      { day: "DAY 15", title: "主体与资质落地", sub: "营业执照与前置许可" },
      { day: "DAY 40", title: "核心工艺SOP化", sub: "摆脱单人依赖可复制" },
      { day: "DAY 75", title: "首月闭环试运营", sub: "公户回款与财税归档" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const DU02TimelineDelivery: React.FC<z.infer<typeof DU02TimelineDeliverySchema>> = ({
  theme,
  transparentBg,
  eyebrow,
  title,
  nodes,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const spineH = interpolate(frame, [6, 70], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <DuStage theme={theme} transparentBg={transparentBg} eyebrow={eyebrow} title={title}>
      <div style={cardShell(t, { width: "100%", padding: "42px 34px", position: "relative" })}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 46,
            bottom: 46,
            width: 4,
            marginLeft: -2,
            backgroundColor: t.border,
          }}
        >
          <div
            style={{
              width: "100%",
              height: `${spineH}%`,
              background: `linear-gradient(180deg, ${t.accent}, ${t.accentSecondary})`,
            }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {nodes.map((n, i) => {
            const isLeft = i % 2 === 0;
            const sp = spring({ frame: frame - (cueFrames?.[i] ?? (8 + i * 14)), fps, config: { damping: 14, stiffness: 120 } });
            const shift = interpolate(sp, [0, 1], [isLeft ? -60 : 60, 0]);
            return (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 48px 1fr",
                  alignItems: "center",
                  opacity: sp,
                }}
              >
                <div style={{ display: "flex", justifyContent: "flex-end", paddingRight: 18 }}>
                  {isLeft ? (
                    <div
                      style={innerShell(t, {
                        padding: "18px 22px",
                        width: "100%",
                        transform: `translateX(${shift}px)`,
                      })}
                    >
                      <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: t.accent }}>
                        {n.day}
                      </div>
                      <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>{n.title}</div>
                      <div style={{ fontSize: 20, color: t.inkMuted, marginTop: 6 }}>{n.sub}</div>
                    </div>
                  ) : (
                    <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800, color: t.inkMuted }}>
                      {n.day}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", justifyContent: "center", position: "relative", zIndex: 2 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: t.radiusPill,
                      backgroundColor: t.accent,
                      border: `4px solid ${t.surface}`,
                      boxShadow: `0 0 18px ${t.accentGlow}`,
                      transform: `scale(${sp})`,
                    }}
                  />
                </div>

                <div style={{ display: "flex", justifyContent: "flex-start", paddingLeft: 18 }}>
                  {!isLeft ? (
                    <div
                      style={innerShell(t, {
                        padding: "18px 22px",
                        width: "100%",
                        transform: `translateX(${shift}px)`,
                      })}
                    >
                      <div style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800, color: t.accent }}>
                        {n.day}
                      </div>
                      <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>{n.title}</div>
                      <div style={{ fontSize: 20, color: t.inkMuted, marginTop: 6 }}>{n.sub}</div>
                    </div>
                  ) : (
                    <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 800, color: t.inkMuted }}>
                      {n.day}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DuStage>
  );
};

// ============================================================================
// A94 <- DU03-BreadcrumbsPath (daisyui: breadcrumbs.css)
// ============================================================================
export const DU03BreadcrumbsPathSchema = z.object({
  ...BaseDark,
  eyebrow: z.string().default("ASSET HIERARCHY"),
  title: z.string().default("企业合规档案层级定位"),
  crumbs: z.array(z.string()).default(["企业主体", "合规许可", "食品经营", "公私分离账套"]),
  statusNote: z.string().default("全部 12 项前置资质与财务规范已归档"),

  cueFrames: z.array(z.number()).optional(),
});

export const DU03BreadcrumbsPath: React.FC<z.infer<typeof DU03BreadcrumbsPathSchema>> = ({
  theme,
  transparentBg,
  eyebrow,
  title,
  crumbs,
  statusNote,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const badgeSp = spring({ frame: frame - 48, fps, config: { damping: 12, stiffness: 130 } });

  return (
    <DuStage theme={theme} transparentBg={transparentBg} eyebrow={eyebrow} title={title}>
      <div style={cardShell(t, { width: "100%", padding: "40px 36px" })}>
        <div
          style={innerShell(t, {
            padding: "24px 28px",
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
          })}
        >
          {crumbs.map((c, i) => {
            const sp = spring({ frame: frame - (cueFrames?.[i] ?? (6 + i * 10)), fps, config: { damping: 13, stiffness: 130 } });
            const isLast = i === crumbs.length - 1;
            return (
              <React.Fragment key={i}>
                <div
                  style={{
                    padding: "10px 20px",
                    borderRadius: t.radiusPill,
                    backgroundColor: isLast ? t.accent : t.surface,
                    border: `${t.borderWidth}px solid ${isLast ? t.accentSecondary : t.borderStrong}`,
                    color: isLast ? "#FFFFFF" : t.ink,
                    fontSize: 24,
                    fontWeight: isLast ? 900 : 700,
                    transform: `translateX(${interpolate(sp, [0, 1], [-24, 0])}px)`,
                    opacity: sp,
                  }}
                >
                  {c}
                </div>
                {!isLast && (
                  <span style={{ fontFamily: FONT_MONO, fontSize: 24, color: t.inkMuted, opacity: sp }}>
                    /
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 28,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            transform: `translateY(${interpolate(badgeSp, [0, 1], [20, 0])}px)`,
            opacity: badgeSp,
          }}
        >
          <div style={{ fontSize: 24, fontWeight: 700, color: t.inkMuted }}>{statusNote}</div>
          <div style={{ ...pillStyle(t, t.success, "#FFFFFF"), padding: "10px 22px", fontSize: 20 }}>
            AUDIT PASS
          </div>
        </div>
      </div>
    </DuStage>
  );
};

// ============================================================================
// A95 <- DU06-NavbarCommandHeader (daisyui: navbar.css)
// ============================================================================
export const DU06NavbarCommandHeaderSchema = z.object({
  ...BaseJack,
  eyebrow: z.string().default("ENTERPRISE NAVBAR"),
  title: z.string().default("全包服务中枢一键检索"),
  brand: z.string().default("匠企全包 OS"),
  query: z.string().default("餐饮食品经营许可 + 公户搭建"),
  resultsLabel: z.string().default("MATCHED DELIVERABLES"),
  results: z
    .array(z.object({ title: z.string(), dept: z.string() }))
    .default([
      { title: "食品经营许可前置平面图预审", dept: "合规部" },
      { title: "对公基本户开立与公私分离指引", dept: "财税部" },
      { title: "核心菜品成本卡与定价模型", dept: "商业部" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const DU06NavbarCommandHeader: React.FC<z.infer<typeof DU06NavbarCommandHeaderSchema>> = ({
  theme,
  transparentBg,
  eyebrow,
  title,
  brand,
  query,
  resultsLabel,
  results,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const typedLen = Math.floor(
    interpolate(frame, [cueFrames?.[0] ?? 10, cueFrames?.[1] ?? 44], [0, query.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  const dropSp = spring({ frame: frame - (cueFrames?.[1] ?? 42), fps, config: { damping: 14, stiffness: 120 } });

  return (
    <DuStage theme={theme} transparentBg={transparentBg} eyebrow={eyebrow} title={title}>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={cardShell(t, {
            padding: "22px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
          })}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: t.radiusInner,
                backgroundColor: t.accent,
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 900,
                fontSize: 24,
              }}
            >
              匠
            </div>
            <span style={{ fontSize: 26, fontWeight: 900 }}>{brand}</span>
          </div>

          <div
            style={innerShell(t, {
              flex: 1,
              padding: "14px 20px",
              fontSize: 22,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderColor: t.accent,
            })}
          >
            <span>
              {query.slice(0, typedLen)}
              <span style={{ color: t.accent, opacity: frame % 16 < 8 ? 1 : 0 }}>|</span>
            </span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 18, color: t.inkMuted }}>⌘K</span>
          </div>
        </div>

        <div
          style={cardShell(t, {
            padding: "26px 28px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            transform: `translateY(${interpolate(dropSp, [0, 1], [-24, 0])}px)`,
            opacity: dropSp,
          })}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 18, color: t.inkMuted }}>{resultsLabel} · {results.length}</div>
          {results.map((r, i) => {
            const isFocus = i === 0;
            return (
              <div
                key={i}
                style={innerShell(t, {
                  padding: "20px 24px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  backgroundColor: isFocus ? t.accent : t.surfaceSub,
                  color: isFocus ? "#FFFFFF" : t.ink,
                })}
              >
                <span style={{ fontSize: 25, fontWeight: 800 }}>{r.title}</span>
                <span
                  style={{
                    ...pillStyle(t, isFocus ? "rgba(255,255,255,0.22)" : t.surface, isFocus ? "#FFFFFF" : t.accent),
                    padding: "6px 16px",
                    fontSize: 18,
                  }}
                >
                  {r.dept}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </DuStage>
  );
};

// ============================================================================
// A96 <- DU07-MegaMenuMatrix (daisyui: megamenu.css)
// ============================================================================
export const DU20ListDeliverablesSchema = z.object({
  ...BaseDark,
  eyebrow: z.string().default("DELIVERABLES LIST"),
  title: z.string().default("首月核心实体交付物清单"),
  items: z
    .array(z.object({ idx: z.string(), title: z.string(), owner: z.string(), status: z.string() }))
    .default([
      { idx: "01", title: "爆品毛利核算与定价模型表", owner: "商业组", status: "已交付" },
      { idx: "02", title: "公司主体与行业前置许可证", owner: "合规组", status: "已下证" },
      { idx: "03", title: "核心工艺标准化 SOP 手册", owner: "运营组", status: "已定稿" },
      { idx: "04", title: "公私分离账套与用工合同包", owner: "法财组", status: "已归档" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const DU20ListDeliverables: React.FC<z.infer<typeof DU20ListDeliverablesSchema>> = ({
  theme,
  transparentBg,
  eyebrow,
  title,
  items,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <DuStage theme={theme} transparentBg={transparentBg} eyebrow={eyebrow} title={title}>
      <div style={cardShell(t, { width: "100%", padding: "30px 30px", display: "flex", flexDirection: "column", gap: 16 })}>
        {items.map((it, i) => {
          const sp = spring({ frame: frame - (cueFrames?.[i] ?? (6 + i * 11)), fps, config: { damping: 14, stiffness: 125 } });
          return (
            <div
              key={i}
              style={innerShell(t, {
                padding: "22px 24px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                transform: `translateX(${interpolate(sp, [0, 1], [-48, 0])}px)`,
                opacity: sp,
              })}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <span style={{ fontFamily: FONT_MONO, fontSize: 30, fontWeight: 900, color: t.accent }}>{it.idx}</span>
                <div>
                  <div style={{ fontSize: 25, fontWeight: 900 }}>{it.title}</div>
                  <div style={{ fontSize: 19, color: t.inkMuted, marginTop: 4 }}>负责团队：{it.owner}</div>
                </div>
              </div>
              <span style={{ ...pillStyle(t, t.success, "#FFFFFF"), padding: "8px 18px", fontSize: 18 }}>
                {it.status}
              </span>
            </div>
          );
        })}
      </div>
    </DuStage>
  );
};

// ============================================================================
// A99 <- DU31-ChatConsultFlow (daisyui: chat.css)
// ============================================================================
export const DU31ChatConsultFlowSchema = z.object({
  ...BaseJack,
  eyebrow: z.string().default("ADVISORY DIALOGUE"),
  title: z.string().default("手艺人最常问的转型痛点"),
  messages: z
    .array(z.object({ side: z.enum(["left", "right"]), role: z.string(), text: z.string() }))
    .default([
      { side: "left", role: "主厨张师傅", text: "我做菜口碑很好，但开店总算不清账，证照和合同也一头雾水。" },
      { side: "right", role: "全包交付顾问", text: "手艺您来把关，商业定价、SOP复制和工商财税我们一站式全包。" },
      { side: "left", role: "主厨张师傅", text: "不用我自己分别找代账、设计和法务对接吗？" },
      { side: "right", role: "全包交付顾问", text: "完全不用，一个团队闭环交付，直接跑通合规可复制的单店模型。" },
    ]),

  cueFrames: z.array(z.number()).optional(),
});

export const DU31ChatConsultFlow: React.FC<z.infer<typeof DU31ChatConsultFlowSchema>> = ({
  theme,
  transparentBg,
  eyebrow,
  title,
  messages,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  return (
    <DuStage theme={theme} transparentBg={transparentBg} eyebrow={eyebrow} title={title}>
      <div style={cardShell(t, { width: "100%", padding: "36px 32px", display: "flex", flexDirection: "column", gap: 20 })}>
        {messages.map((m, i) => {
          const sp = spring({ frame: frame - (cueFrames?.[i] ?? (6 + i * 18)), fps, config: { damping: 14, stiffness: 125 } });
          const isRight = m.side === "right";
          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: isRight ? "flex-end" : "flex-start",
                opacity: sp,
                transform: `translateY(${interpolate(sp, [0, 1], [24, 0])}px)`,
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 700, color: t.inkMuted, marginBottom: 6 }}>{m.role}</div>
              <div
                style={{
                  maxWidth: "82%",
                  padding: "20px 24px",
                  borderRadius: t.radiusInner,
                  backgroundColor: isRight ? t.accent : t.surfaceSub,
                  color: isRight ? "#FFFFFF" : t.ink,
                  border: `${t.borderWidth}px solid ${isRight ? t.accentSecondary : t.border}`,
                  fontSize: 23,
                  fontWeight: 700,
                  lineHeight: 1.45,
                }}
              >
                {m.text}
              </div>
            </div>
          );
        })}
      </div>
    </DuStage>
  );
};
