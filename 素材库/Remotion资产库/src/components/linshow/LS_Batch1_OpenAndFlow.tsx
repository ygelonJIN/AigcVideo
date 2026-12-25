import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES } from "../../themes/tokens";
import { FullBleedBaseSchema, FullBleedCamera, FullBleedHeader, FullBleedStage } from "../full_bleed/FullBleedKit";
import { LsChip, SlantedChapterBadge } from "./LinShowKit";

/* 公共扫光条（第 3 拍持续微动，避免定格死板） */
const AmbientSweep: React.FC<{ color: string; period?: number; opacity?: number }> = ({
  color,
  period = 84,
  opacity = 0.22,
}) => {
  const frame = useCurrentFrame();
  const x = ((frame % period) / period) * 160 - 30;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        borderRadius: "inherit",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -40,
          bottom: -40,
          left: `${x}%`,
          width: "22%",
          transform: "skewX(-20deg)",
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          opacity,
        }}
      />
    </div>
  );
};

const getCue = (cueFrames: number[] | undefined, idx: number, fallback: number) =>
  cueFrames && typeof cueFrames[idx] === "number" ? cueFrames[idx] : fallback;

/* ============================================================================
 * LS01 · 矩阵磁贴焦点爆发开场（多拍逐格翻亮 → 中心徽标弹入 → 标题定帧 + 扫光）
 * ========================================================================== */
export const LS01_MosaicWallIntroSchema = z.object({
  ...FullBleedBaseSchema,
  badgeText: z.string().default("核心局"),
  title: z.string().default("全民红果时代"),
  yearTag: z.string().default("2025 — 2026"),
  subtitle: z.string().default("免费模式如何改写整条内容链"),
  tags: z.array(z.string()).default(["短剧", "流量", "IP", "AI", "广告", "闭环", "留存", "变现"]),
});

export const LS01_MosaicWallIntro: React.FC<z.infer<typeof LS01_MosaicWallIntroSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  badgeText,
  title,
  yearTag,
  subtitle,
  tags,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const logoStart = getCue(cueFrames, 0, 14);
  const textStart = getCue(cueFrames, 1, 34);
  const logoSpring = spring({ frame: Math.max(0, frame - logoStart), fps, config: { damping: 12, stiffness: 145 } });
  const textIn = spring({ frame: Math.max(0, frame - textStart), fps, config: { damping: 16, stiffness: 125 } });
  const pulse = 1 + Math.sin(frame * 0.16) * 0.04;
  const ringRot = frame * 0.8;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "top_pullback"} tiltIntensity={tiltIntensity}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 60, paddingBottom: 180 }}>
          {/* 第 1 拍：四角动态标签磁贴依次翻亮 */}
          <div style={{ position: "relative", width: 920, height: 820, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {tags.slice(0, 8).map((tg, i) => {
              const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
              const rx = 345;
              const ry = 290;
              const tx = Math.cos(angle) * rx;
              const ty = Math.sin(angle) * ry + Math.sin(frame * 0.08 + i) * 8;
              const p = spring({ frame: Math.max(0, frame - (2 + i * 3)), fps, config: { damping: 14, stiffness: 150 } });
              return (
                <div
                  key={tg}
                  style={{
                    position: "absolute",
                    padding: "14px 28px",
                    borderRadius: 14,
                    backgroundColor: t.surface,
                    border: `2px solid ${i % 2 === 0 ? t.accent : t.borderStrong}`,
                    boxShadow: t.cardShadow,
                    color: i % 2 === 0 ? t.ink : t.highlight,
                    fontSize: 28,
                    fontWeight: 900,
                    opacity: p,
                    transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${interpolate(p, [0, 1], [0.4, 1])})`,
                  }}
                >
                  {tg}
                </div>
              );
            })}

            {/* 外环持续旋转轨道 */}
            <div
              style={{
                position: "absolute",
                width: 470,
                height: 470,
                borderRadius: "50%",
                border: `3px dashed ${t.accentSecondary}`,
                opacity: 0.5,
                transform: `rotate(${ringRot}deg)`,
              }}
            />

            {/* 第 2 拍：中心徽标弹出 + 扫光 */}
            <div
              style={{
                position: "relative",
                width: 268,
                height: 268,
                borderRadius: 68,
                background: `linear-gradient(145deg, ${t.accent} 0%, ${t.surfaceDark} 100%)`,
                border: `4px solid ${t.highlight}`,
                boxShadow: `0 28px 72px rgba(0,0,0,0.48), 0 0 60px ${t.accentGlow}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                opacity: logoSpring,
                transform: `scale(${(interpolate(logoSpring, [0, 1], [0.35, 1]) * pulse).toFixed(4)})`,
              }}
            >
              <AmbientSweep color={t.highlight} period={72} opacity={0.28} />
              <span style={{ fontSize: 64, fontWeight: 900, color: t.onAccent, letterSpacing: 4, zIndex: 1 }}>
                {badgeText}
              </span>
            </div>
          </div>

          {/* 第 2 拍后半：标题组砸落 */}
          <div
            style={{
              marginTop: -70,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              opacity: textIn,
              transform: `translate3d(0, ${interpolate(textIn, [0, 1], [36, 0])}px, 0)`,
            }}
          >
            <LsChip t={t} text={yearTag} active />
            <div style={{ fontSize: 78, fontWeight: 900, color: t.ink, letterSpacing: 4 }}>{title}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: t.inkSecondary }}>{subtitle}</div>
          </div>
        </AbsoluteFill>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS02 · 三方角色破框对立卡（左/右/中逐拍进场 + 焦点轮流亮起）
 * ========================================================================== */
export const LS02_TrioCutoutCollageSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("谁在主导这场内容大洗牌"),
  subtitle: z.string().default("KEY PLAYERS · THREE FORCES"),
  cards: z
    .array(z.object({ role: z.string(), name: z.string(), stat: z.string() }))
    .default([
      { role: "IP 源头", name: "番茄小说", stat: "海量版权池" },
      { role: "核心平台", name: "红果短剧", stat: "免费分发核" },
      { role: "流量引擎", name: "抖音 / 巨量", stat: "引流 + 变现" },
    ]),
});

export const LS02_TrioCutoutCollage: React.FC<z.infer<typeof LS02_TrioCutoutCollageSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  subtitle,
  cards,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const focusIdx = frame < 36 ? 0 : frame < 68 ? 1 : frame < 96 ? 2 : 1;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_tl_drop"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={388} />

        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            top: 560,
            height: 670,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
          }}
        >
          {cards.slice(0, 3).map((c, i) => {
            const st = getCue(cueFrames, i, 6 + i * 16);
            const p = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 14, stiffness: 130 } });
            const isFocus = i === focusIdx;
            const rot = i === 0 ? -4 : i === 2 ? 4 : 0;
            const accent = i === 1 ? t.accent : i === 2 ? t.danger : t.accentSecondary;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  flex: isFocus ? 1.24 : 0.92,
                  height: isFocus ? 560 : 470,
                  borderRadius: 24,
                  background: isFocus
                    ? `linear-gradient(165deg, ${t.accent} 0%, ${t.surfaceDark} 100%)`
                    : t.surface,
                  border: `${isFocus ? 4 : 2}px solid ${isFocus ? t.highlight : t.borderStrong}`,
                  boxShadow: isFocus ? `0 30px 72px ${t.accentGlow}` : t.cardShadow,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "36px 24px",
                  boxSizing: "border-box",
                  overflow: "hidden",
                  opacity: p * (isFocus ? 1 : 0.78),
                  transform: `translate3d(0, ${interpolate(p, [0, 1], [90, 0])}px, ${isFocus ? 32 : 0}px) rotate(${rot}deg) scale(${interpolate(p, [0, 1], [0.82, 1])})`,
                }}
              >
                {isFocus && <AmbientSweep color={t.highlight} period={68} opacity={0.22} />}
                <LsChip t={t} text={c.role} active={isFocus} />
                <div
                  style={{
                    width: isFocus ? 136 : 104,
                    height: isFocus ? 136 : 104,
                    borderRadius: "50%",
                    backgroundColor: isFocus ? t.highlight : accent,
                    color: isFocus ? t.onHighlight : t.onAccent,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: isFocus ? 56 : 42,
                    fontWeight: 900,
                    fontFamily: FONT_MONO,
                    boxShadow: `0 12px 32px rgba(0,0,0,0.3)`,
                  }}
                >
                  0{i + 1}
                </div>
                <div style={{ textAlign: "center", zIndex: 1 }}>
                  <div style={{ fontSize: isFocus ? 40 : 30, fontWeight: 900, color: isFocus ? t.onAccent : t.ink }}>
                    {c.name}
                  </div>
                  <div style={{ marginTop: 10, fontSize: 22, fontWeight: 700, color: isFocus ? t.highlight : t.inkMuted }}>
                    {c.stat}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS03 · 竖向钱流分账拆解（多拍逐级灌流 + 数字跳动 + 流光条）
 * ========================================================================== */
export const LS03_SankeyRevenueFlowSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("100 块收入，最后分给了谁？"),
  subtitle: z.string().default("REVENUE SPLIT · WATERFALL FLOW"),
  topLabel: z.string().default("用户 / 广告总盘"),
  topAmount: z.string().default("¥100"),
  nodes: z
    .array(z.object({ label: z.string(), share: z.number(), note: z.string() }))
    .default([
      { label: "投流买量", share: 62, note: "最大吞金兽" },
      { label: "平台抽成", share: 20, note: "渠道过路费" },
      { label: "制作承制", share: 12, note: "编剧 / 拍摄" },
      { label: "真实净利", share: 6, note: "落袋部分" },
    ]),
});

export const LS03_SankeyRevenueFlow: React.FC<z.infer<typeof LS03_SankeyRevenueFlowSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  subtitle,
  topLabel,
  topAmount,
  nodes,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const topIn = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 16, stiffness: 130 } });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "left_dolly"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={382} />

        <div style={{ position: "absolute", left: 82, right: 82, top: 536, display: "flex", flexDirection: "column", gap: 18 }}>
          {/* 顶层总额卡 */}
          <div
            style={{
              position: "relative",
              padding: "22px 34px",
              borderRadius: 18,
              background: `linear-gradient(90deg, ${t.accent} 0%, ${t.accentSecondary} 100%)`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              boxShadow: `0 18px 42px ${t.accentGlow}`,
              overflow: "hidden",
              opacity: topIn,
              transform: `scale(${interpolate(topIn, [0, 1], [0.9, 1])})`,
            }}
          >
            <AmbientSweep color={t.onAccent} period={78} opacity={0.22} />
            <span style={{ fontSize: 32, fontWeight: 900, color: t.onAccent }}>{topLabel}</span>
            <span style={{ fontSize: 56, fontWeight: 900, fontFamily: FONT_MONO, color: t.onAccent }}>{topAmount}</span>
          </div>

          {nodes.map((n, i) => {
            const st = getCue(cueFrames, i, 12 + i * 16);
            const p = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 15, stiffness: 125 } });
            const fill = interpolate(frame, [st, st + 26], [0, Math.max(10, Math.min(100, n.share))], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: Easing.out(Easing.cubic),
            });
            const isDanger = i === 0;
            const isFinal = i === nodes.length - 1;
            const color = isDanger ? t.danger : isFinal ? t.highlight : t.accent;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  backgroundColor: t.surface,
                  border: `2px solid ${isFinal ? t.highlight : isDanger ? t.danger : t.border}`,
                  borderRadius: 18,
                  padding: "20px 28px",
                  boxShadow: t.cardShadow,
                  opacity: p,
                  transform: `translate3d(${interpolate(p, [0, 1], [-48, 0])}px, 0, 0)`,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span style={{ fontSize: 30, fontWeight: 900, color: t.ink }}>{n.label}</span>
                    <span style={{ fontSize: 20, fontWeight: 700, color: t.inkMuted }}>{n.note}</span>
                  </div>
                  <span style={{ fontSize: 44, fontWeight: 900, fontFamily: FONT_MONO, color }}>
                    ¥{Math.round(fill)}
                  </span>
                </div>
                <div style={{ position: "relative", width: "100%", height: 26, borderRadius: 8, backgroundColor: t.surfaceSub, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${fill}%`,
                      height: "100%",
                      borderRadius: 8,
                      background: `linear-gradient(90deg, ${color} 0%, ${t.accentSecondary} 100%)`,
                      position: "relative",
                    }}
                  >
                    <AmbientSweep color={t.onAccent} period={58 + i * 10} opacity={0.28} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS04 · 3D 双环轨道生态核（多拍标签入轨 + 持续公转）
 * ========================================================================== */
export const LS04_HeroBadgeOrbitStageSchema = z.object({
  ...FullBleedBaseSchema,
  headline: z.string().default("内容生态 · 轨道重构"),
  subtitle: z.string().default("CORE ECOSYSTEM ORBIT"),
  badgeMain: z.string().default("核心"),
  orbitTags: z.array(z.string()).default(["剧本", "爆款", "分账", "投流", "留存", "IP库"]),
});

export const LS04_HeroBadgeOrbitStage: React.FC<z.infer<typeof LS04_HeroBadgeOrbitStageSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  headline,
  subtitle,
  badgeMain,
  orbitTags,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const enter = spring({ frame: Math.max(0, frame - 4), fps, config: { damping: 14, stiffness: 120 } });
  const angleBase = frame * 0.042;
  const pulse = 1 + Math.sin(frame * 0.14) * 0.045;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "yaw_swing_lr"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={headline} subtitle={subtitle} top={392} />

        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 140 }}>
          <div style={{ position: "relative", width: 820, height: 560, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "absolute", width: 720, height: 240, borderRadius: "50%", border: `3px solid ${t.accentSecondary}`, opacity: 0.55, transform: "rotate(-10deg)" }} />
            <div style={{ position: "absolute", width: 780, height: 290, borderRadius: "50%", border: `2px dashed ${t.highlight}`, opacity: 0.4, transform: "rotate(10deg)" }} />

            <div
              style={{
                position: "relative",
                width: 236,
                height: 236,
                borderRadius: "50%",
                background: `radial-gradient(circle at 32% 30%, ${t.accentSecondary} 0%, ${t.accent} 62%, ${t.surfaceDark} 100%)`,
                border: `4px solid ${t.highlight}`,
                boxShadow: `0 0 80px ${t.accentGlow}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                transform: `scale(${(interpolate(enter, [0, 1], [0.45, 1]) * pulse).toFixed(4)})`,
                zIndex: 6,
              }}
            >
              <AmbientSweep color={t.highlight} period={64} opacity={0.28} />
              <span style={{ fontSize: 56, fontWeight: 900, color: t.onAccent, zIndex: 1 }}>{badgeMain}</span>
            </div>

            {orbitTags.map((tag, i) => {
              const st = getCue(cueFrames, i, 8 + i * 7);
              const pop = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 13, stiffness: 150 } });
              const a = angleBase + (i / orbitTags.length) * Math.PI * 2;
              const x = Math.cos(a) * 320;
              const y = Math.sin(a) * 124;
              const front = Math.sin(a) > 0;
              return (
                <div
                  key={tag}
                  style={{
                    position: "absolute",
                    padding: "14px 28px",
                    borderRadius: 14,
                    backgroundColor: front ? t.accent : t.surface,
                    border: `2px solid ${front ? t.highlight : t.borderStrong}`,
                    color: front ? t.onAccent : t.ink,
                    fontSize: 26,
                    fontWeight: 900,
                    boxShadow: t.cardShadow,
                    opacity: pop,
                    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(pop * (front ? 1.06 : 0.84)).toFixed(3)})`,
                    zIndex: front ? 10 : 2,
                  }}
                >
                  {tag}
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS05 · 竖屏手机播放壳 + 关键节点弹标（无假圆窗，右侧配动态指标卡）
 * ========================================================================== */
export const LS05_PhoneReelMockupSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("免费剧场 · 前 3 集钩子设计"),
  appName: z.string().default("红果短剧"),
  episodeTitle: z.string().default("第 01 集 · 开局即高能"),
  metrics: z
    .array(z.object({ label: z.string(), val: z.string() }))
    .default([
      { label: "完播率", val: "68%" },
      { label: "转集率", val: "54%" },
      { label: "日均时长", val: "110 min" },
    ]),
});

export const LS05_PhoneReelMockup: React.FC<z.infer<typeof LS05_PhoneReelMockupSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  appName,
  episodeTitle,
  metrics,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const phoneIn = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 16, stiffness: 120 } });
  const prog = interpolate(frame, [0, 120], [10, 94], { extrapolateRight: "clamp" });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "right_dolly"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} top={386} />

        <div style={{ position: "absolute", left: 68, right: 68, top: 520, display: "flex", alignItems: "center", gap: 38 }}>
          <div
            style={{
              width: 440,
              height: 750,
              borderRadius: 50,
              backgroundColor: t.deviceBody,
              border: `7px solid ${t.deviceBezel}`,
              boxShadow: `0 34px 80px rgba(0,0,0,0.48)`,
              padding: 16,
              boxSizing: "border-box",
              opacity: phoneIn,
              transform: `translate3d(0, ${interpolate(phoneIn, [0, 1], [70, 0])}px, 0)`,
            }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "100%",
                borderRadius: 36,
                background: `linear-gradient(175deg, ${t.accent} 0%, ${t.surfaceDark} 65%)`,
                overflow: "hidden",
                padding: 26,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <AmbientSweep color={t.onAccent} period={76} opacity={0.18} />
              <div style={{ alignSelf: "center", width: 112, height: 26, borderRadius: 16, backgroundColor: t.deviceBody }} />
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
                <div style={{ width: 92, height: 92, borderRadius: "50%", backgroundColor: t.highlight, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 36px ${t.accentGlow}` }}>
                  <div style={{ width: 0, height: 0, marginLeft: 8, borderTop: "16px solid transparent", borderBottom: "16px solid transparent", borderLeft: `28px solid ${t.onHighlight}` }} />
                </div>
                <LsChip t={t} text={appName} active />
              </div>
              <div>
                <div style={{ fontSize: 26, fontWeight: 900, color: t.onAccent, marginBottom: 12 }}>{episodeTitle}</div>
                <div style={{ height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.2)", overflow: "hidden" }}>
                  <div style={{ width: `${prog}%`, height: "100%", backgroundColor: t.highlight }} />
                </div>
              </div>
            </div>
          </div>

          {/* 右侧多拍依次弹出的核心指标 */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
            {metrics.map((m, i) => {
              const st = getCue(cueFrames, i, 14 + i * 18);
              const p = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 14, stiffness: 135 } });
              return (
                <div
                  key={i}
                  style={{
                    padding: "28px 30px",
                    borderRadius: 22,
                    backgroundColor: t.surface,
                    border: `2px solid ${i === 2 ? t.highlight : t.accent}`,
                    boxShadow: t.cardShadow,
                    opacity: p,
                    transform: `translate3d(${interpolate(p, [0, 1], [60, 0])}px, 0, 0)`,
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 700, color: t.inkMuted, marginBottom: 8 }}>{m.label}</div>
                  <div style={{ fontSize: 52, fontWeight: 900, fontFamily: FONT_MONO, color: i === 2 ? t.highlight : t.accent }}>
                    {m.val}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS06 · 选集解锁点阵矩阵（逐波扫描解锁，锁→免费动态翻转）
 * ========================================================================== */
export const LS06_GridUnlockWallSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("付费卡点 → 全集免费解锁"),
  subtitle: z.string().default("EPISODES 41 – 60 UNLOCK WAVE"),
  startIndex: z.number().default(41),
  freeCount: z.number().default(16),
});

export const LS06_GridUnlockWall: React.FC<z.infer<typeof LS06_GridUnlockWallSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  title,
  subtitle,
  startIndex,
  freeCount,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const waveIdx = Math.floor(interpolate(frame, [10, 82], [-1, freeCount], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_bl_push"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={396} />

        <div
          style={{
            position: "absolute",
            left: 84,
            right: 84,
            top: 560,
            padding: 34,
            borderRadius: 28,
            backgroundColor: t.surface,
            border: `2px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
            display: "grid",
            gridTemplateColumns: "repeat(5, 1fr)",
            gap: 18,
          }}
        >
          {Array.from({ length: 20 }).map((_, i) => {
            const enter = spring({ frame: Math.max(0, frame - (2 + i * 1.6)), fps, config: { damping: 14, stiffness: 160 } });
            const unlocked = i <= waveIdx && i < freeCount;
            const justFlipped = i === waveIdx;
            const flipScale = justFlipped ? 1.12 : 1;
            return (
              <div
                key={i}
                style={{
                  height: 118,
                  borderRadius: 16,
                  backgroundColor: unlocked ? t.accent : t.surfaceSub,
                  border: `2px solid ${justFlipped ? t.highlight : unlocked ? t.accentSecondary : t.border}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  opacity: enter,
                  transform: `scale(${(interpolate(enter, [0, 1], [0.68, 1]) * flipScale).toFixed(3)})`,
                  boxShadow: justFlipped ? `0 0 28px ${t.accentGlow}` : undefined,
                }}
              >
                <span style={{ fontSize: 36, fontWeight: 900, fontFamily: FONT_MONO, color: unlocked ? t.onAccent : t.inkMuted }}>
                  {startIndex + i}
                </span>
                <span style={{ fontSize: 16, fontWeight: 800, color: unlocked ? t.highlight : t.danger }}>
                  {unlocked ? "免费" : "锁住"}
                </span>
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS07 · 核心追问爆点大卡（分句砸入 + 荧光高亮扫过 + 问号脉冲）
 * ========================================================================== */
export const LS07_HeadlineQuestionCardSchema = z.object({
  ...FullBleedBaseSchema,
  tag: z.string().default("CORE QUESTION"),
  line1: z.string().default("为什么自己做一个"),
  highlightWord: z.string().default("免费"),
  line2: z.string().default("的短剧 App？"),
  sub: z.string().default("放着抽成不做，反而倒贴补贴用户"),
});

export const LS07_HeadlineQuestionCard: React.FC<z.infer<typeof LS07_HeadlineQuestionCardSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  tag,
  line1,
  highlightWord,
  line2,
  sub,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const cardIn = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 14, stiffness: 135 } });
  const hlIn = spring({ frame: Math.max(0, frame - getCue(cueFrames, 0, 22)), fps, config: { damping: 11, stiffness: 170 } });
  const subIn = spring({ frame: Math.max(0, frame - getCue(cueFrames, 1, 44)), fps, config: { damping: 16, stiffness: 130 } });
  const barW = interpolate(frame, [16, 56], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const qPulse = 1 + Math.sin(frame * 0.2) * 0.08;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_br_sweep"} tiltIntensity={tiltIntensity}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 150 }}>
          <div
            style={{
              position: "relative",
              width: 924,
              borderRadius: 28,
              backgroundColor: t.surface,
              border: `3px solid ${t.borderStrong}`,
              boxShadow: t.cardShadow,
              padding: "56px 52px",
              boxSizing: "border-box",
              overflow: "hidden",
              opacity: cardIn,
              transform: `translate3d(0, ${interpolate(cardIn, [0, 1], [68, 0])}px, 0) scale(${interpolate(cardIn, [0, 1], [0.9, 1])})`,
            }}
          >
            <AmbientSweep color={t.accentSecondary} period={84} opacity={0.14} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 34 }}>
              <LsChip t={t} text={tag} active />
              <div style={{ width: 68, height: 68, borderRadius: 18, backgroundColor: t.danger, color: t.onAccent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 42, fontWeight: 900, transform: `scale(${qPulse.toFixed(3)})` }}>
                ?
              </div>
            </div>

            <div style={{ fontSize: 64, fontWeight: 900, color: t.ink, lineHeight: 1.35, letterSpacing: 1 }}>
              {line1}
              <span
                style={{
                  display: "inline-block",
                  padding: "0 18px",
                  margin: "0 10px",
                  borderRadius: 14,
                  backgroundColor: t.highlight,
                  color: t.onHighlight,
                  transform: `scale(${interpolate(hlIn, [0, 1], [1.45, 1])})`,
                  opacity: hlIn,
                }}
              >
                {highlightWord}
              </span>
              <br />
              {line2}
            </div>

            <div style={{ marginTop: 34, height: 8, width: "100%", borderRadius: 4, backgroundColor: t.surfaceSub, overflow: "hidden" }}>
              <div style={{ width: `${barW}%`, height: "100%", backgroundColor: t.accent }} />
            </div>
            <div
              style={{
                marginTop: 22,
                fontSize: 30,
                fontWeight: 800,
                color: t.inkSecondary,
                opacity: subIn,
                transform: `translate3d(0, ${interpolate(subIn, [0, 1], [18, 0])}px, 0)`,
              }}
            >
              {sub}
            </div>
          </div>
        </AbsoluteFill>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS08 · 斜切章节旗标 + 三步要点推进卡
 * ========================================================================== */
export const LS08_ChapterFlagFrameSchema = z.object({
  ...FullBleedBaseSchema,
  chapterTitle: z.string().default("为什么自己做"),
  chapterSub: z.string().default("WHY BUILD IT"),
  windowTitle: z.string().default("从抽水渠道 → 自建国民入口"),
  steps: z.array(z.string()).default(["甩掉高价投流依赖", "沉淀自有用户资产池", "用广告闭环反向补贴"]),
});

export const LS08_ChapterFlagFrame: React.FC<z.infer<typeof LS08_ChapterFlagFrameSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  chapterTitle,
  chapterSub,
  windowTitle,
  steps,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const badgeIn = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 16, stiffness: 145 } });
  const winIn = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 15, stiffness: 115 } });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_tr_glide"} tiltIntensity={tiltIntensity}>
        <SlantedChapterBadge t={t} title={chapterTitle} enSub={chapterSub} top={376} left={58} progress={badgeIn} />

        <div
          style={{
            position: "absolute",
            left: 62,
            right: 62,
            top: 528,
            borderRadius: 28,
            backgroundColor: t.surface,
            border: `2px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
            padding: "48px 44px",
            boxSizing: "border-box",
            overflow: "hidden",
            opacity: winIn,
            transform: `translate3d(0, ${interpolate(winIn, [0, 1], [54, 0])}px, 0)`,
          }}
        >
          <AmbientSweep color={t.highlight} period={88} opacity={0.14} />
          <div style={{ fontSize: 48, fontWeight: 900, color: t.ink, marginBottom: 38, lineHeight: 1.25 }}>
            {windowTitle}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {steps.map((s, i) => {
              const st = getCue(cueFrames, i, 20 + i * 20);
              const p = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 14, stiffness: 135 } });
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    padding: "24px 28px",
                    borderRadius: 18,
                    backgroundColor: i === steps.length - 1 ? t.accentSoft : t.surfaceSub,
                    border: `2px solid ${i === steps.length - 1 ? t.accent : t.border}`,
                    opacity: p,
                    transform: `translate3d(${interpolate(p, [0, 1], [-46, 0])}px, 0, 0)`,
                  }}
                >
                  <div style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: t.accent, color: t.onAccent, fontSize: 26, fontWeight: 900, fontFamily: FONT_MONO, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    0{i + 1}
                  </div>
                  <div style={{ fontSize: 32, fontWeight: 800, color: t.ink, fontFamily: FONT_DISPLAY }}>{s}</div>
                </div>
              );
            })}
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};
