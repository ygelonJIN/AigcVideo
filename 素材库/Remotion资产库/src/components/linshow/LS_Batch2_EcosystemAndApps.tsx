import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES } from "../../themes/tokens";
import { FullBleedBaseSchema, FullBleedCamera, FullBleedHeader, FullBleedStage } from "../full_bleed/FullBleedKit";
import { LsChip } from "./LinShowKit";

const getCue = (cueFrames: number[] | undefined, idx: number, fallback: number) =>
  cueFrames && typeof cueFrames[idx] === "number" ? cueFrames[idx] : fallback;

const Sweep: React.FC<{ color: string; period?: number; opacity?: number }> = ({
  color,
  period = 76,
  opacity = 0.2,
}) => {
  const frame = useCurrentFrame();
  const x = ((frame % period) / period) * 160 - 30;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: "inherit", pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: -30,
          bottom: -30,
          left: `${x}%`,
          width: "24%",
          transform: "skewX(-20deg)",
          background: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          opacity,
        }}
      />
    </div>
  );
};

/* ============================================================================
 * LS09 · 双机位 App 瀑布流联动展板（列表滚动 + 右侧高亮转化）
 * ========================================================================== */
export const LS09_AppFeedShowcaseSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("产品双机位 · 瀑布流入口联动"),
  subtitle: z.string().default("DUAL DEVICE · FEED TO CONVERT"),
  leftHeader: z.string().default("推荐榜单"),
  rightHeader: z.string().default("详情转化"),
  items: z.array(z.string()).default(["爆款热播 Top 1", "高能反转 Top 2", "都市逆袭 Top 3", "AI 漫剧新榜"]),
});

export const LS09_AppFeedShowcase: React.FC<z.infer<typeof LS09_AppFeedShowcaseSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  subtitle,
  leftHeader,
  rightHeader,
  items,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const lIn = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 16, stiffness: 120 } });
  const rIn = spring({ frame: Math.max(0, frame - getCue(cueFrames, 0, 18)), fps, config: { damping: 15, stiffness: 125 } });
  const activeRow = Math.floor(frame / 26) % items.length;
  const scrollY = interpolate(frame, [0, 120], [0, -28], { extrapolateRight: "clamp" });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "yaw_swing_rl"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={382} />

        <div style={{ position: "absolute", left: 68, right: 68, top: 540, display: "flex", gap: 34, alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              width: 416,
              height: 700,
              borderRadius: 44,
              backgroundColor: t.deviceBody,
              border: `6px solid ${t.deviceBezel}`,
              padding: 18,
              boxSizing: "border-box",
              boxShadow: t.cardShadow,
              opacity: lIn,
              transform: `translate3d(0, ${interpolate(lIn, [0, 1], [60, 0])}px, 0) rotate(-3deg)`,
              overflow: "hidden",
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 900, color: t.highlight, marginBottom: 18, textAlign: "center" }}>{leftHeader}</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, transform: `translate3d(0, ${scrollY}px, 0)` }}>
              {items.map((it, i) => {
                const isAct = i === activeRow;
                return (
                  <div
                    key={i}
                    style={{
                      padding: "20px 18px",
                      borderRadius: 16,
                      backgroundColor: isAct ? t.accent : t.surface,
                      border: `2px solid ${isAct ? t.highlight : t.border}`,
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                    }}
                  >
                    <div style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: isAct ? t.highlight : t.surfaceSub, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 900, fontFamily: FONT_MONO, color: isAct ? t.onHighlight : t.inkMuted }}>
                      0{i + 1}
                    </div>
                    <div style={{ fontSize: 23, fontWeight: 800, color: isAct ? t.onAccent : t.ink }}>{it}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              position: "relative",
              width: 416,
              height: 700,
              borderRadius: 44,
              backgroundColor: t.deviceBody,
              border: `6px solid ${t.accent}`,
              padding: 22,
              boxSizing: "border-box",
              boxShadow: `0 28px 66px ${t.accentGlow}`,
              overflow: "hidden",
              opacity: rIn,
              transform: `translate3d(0, ${interpolate(rIn, [0, 1], [100, 26])}px, 0) rotate(3deg)`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Sweep color={t.highlight} period={70} opacity={0.18} />
            <div>
              <div style={{ fontSize: 24, fontWeight: 900, color: t.accentSecondary, marginBottom: 20, textAlign: "center" }}>{rightHeader}</div>
              <div style={{ width: "100%", height: 320, borderRadius: 20, background: `linear-gradient(155deg, ${t.accent} 0%, ${t.surfaceDark} 100%)`, border: `2px solid ${t.borderStrong}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 900, color: t.onAccent }}>
                全集免费看
              </div>
              <div style={{ marginTop: 22, fontSize: 26, fontWeight: 800, color: t.ink }}>零付费门槛 · 广告变现</div>
              <div style={{ marginTop: 10, fontSize: 20, fontWeight: 600, color: t.inkMuted }}>停留时长直接拉升 3.2×</div>
            </div>
            <div style={{ width: "100%", padding: "18px 0", borderRadius: 14, backgroundColor: t.highlight, color: t.onHighlight, fontSize: 26, fontWeight: 900, textAlign: "center", transform: `scale(${(1 + Math.sin(frame * 0.2) * 0.03).toFixed(3)})` }}>
              立即观看
            </div>
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS10 · 国民级三柱战略大盘（逐层点亮解锁 + 高亮焦点轮换）
 * ========================================================================== */
export const LS10_ThreePillarBoardSchema = z.object({
  ...FullBleedBaseSchema,
  boardTitle: z.string().default("国民级短剧 App 三大支柱"),
  boardEn: z.string().default("THREE CORE PILLARS"),
  pillars: z
    .array(z.object({ label: z.string(), en: z.string(), desc: z.string() }))
    .default([
      { label: "剧", en: "Content", desc: "买 / 投 / 授权，解决爆款供给" },
      { label: "观众", en: "Audience", desc: "抖音引流 + 撒金币促活留存" },
      { label: "广告体系", en: "Ad System", desc: "接入成熟商业化引擎变现" },
    ]),
});

export const LS10_ThreePillarBoard: React.FC<z.infer<typeof LS10_ThreePillarBoardSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  boardTitle,
  boardEn,
  pillars,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const colors = [t.accent, t.danger, t.accentSecondary];
  const focus = frame < 36 ? 0 : frame < 70 ? 1 : 2;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "left_dolly"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={boardTitle} subtitle={boardEn} top={388} />

        <div style={{ position: "absolute", left: 60, right: 60, top: 552, display: "flex", flexDirection: "column", gap: 26 }}>
          {pillars.map((pItem, i) => {
            const st = getCue(cueFrames, i, 6 + i * 20);
            const sp = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 14, stiffness: 125 } });
            const isAct = i === focus;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  height: 204,
                  borderRadius: 24,
                  background: isAct ? `linear-gradient(125deg, ${colors[i % colors.length]} 0%, ${t.surfaceDark} 100%)` : t.surface,
                  border: `${isAct ? 3 : 2}px solid ${isAct ? t.highlight : t.border}`,
                  boxShadow: isAct ? `0 22px 54px ${t.accentGlow}` : t.cardShadow,
                  padding: "28px 36px",
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  overflow: "hidden",
                  opacity: sp,
                  transform: `translate3d(${interpolate(sp, [0, 1], [-80, 0])}px, 0, 0) scale(${isAct ? 1.02 : 0.98})`,
                }}
              >
                {isAct && <Sweep color={t.highlight} period={68} opacity={0.22} />}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ fontSize: 60, fontWeight: 900, color: isAct ? t.onAccent : t.ink, lineHeight: 1.05 }}>{pItem.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700, fontFamily: FONT_MONO, color: t.highlight, letterSpacing: 2 }}>{pItem.en}</div>
                </div>
                <div style={{ width: 470, fontSize: 30, fontWeight: 800, color: isAct ? t.onAccent : t.inkSecondary, textAlign: "right", lineHeight: 1.35 }}>
                  {pItem.desc}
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
 * LS11 · 单柱子项展开轮播（买/投/授权 · 依次聚焦放大）
 * ========================================================================== */
export const LS11_PillarSubExpandSchema = z.object({
  ...FullBleedBaseSchema,
  pillarName: z.string().default("内容供给 · 三条腿走路"),
  subtitle: z.string().default("BUY / INVEST / LICENSE"),
  cards: z
    .array(z.object({ key: z.string(), en: z.string(), note: z.string() }))
    .default([
      { key: "买", en: "Buy", note: "已经拍出来的成熟剧" },
      { key: "投", en: "Invest", note: "还没拍出来，先给钱押注" },
      { key: "授权", en: "License", note: "开放 IP 版权批量改编" },
    ]),
});

export const LS11_PillarSubExpand: React.FC<z.infer<typeof LS11_PillarSubExpandSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  pillarName,
  subtitle,
  cards,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const dynamicFocus = frame < 38 ? 0 : frame < 74 ? 1 : 2;

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_bl_push"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={pillarName} subtitle={subtitle} top={396} />

        <div style={{ position: "absolute", left: 48, right: 48, top: 568, display: "flex", gap: 22, alignItems: "center", justifyContent: "center" }}>
          {cards.map((c, i) => {
            const st = getCue(cueFrames, i, 4 + i * 10);
            const isActive = i === dynamicFocus;
            const sp = spring({ frame: Math.max(0, frame - st), fps, config: { damping: 14, stiffness: 125 } });
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  flex: isActive ? 1.38 : 0.9,
                  height: isActive ? 560 : 440,
                  borderRadius: 28,
                  background: isActive ? `linear-gradient(155deg, ${t.accent} 0%, ${t.surfaceDark} 100%)` : t.surface,
                  border: `${isActive ? 4 : 2}px solid ${isActive ? t.highlight : t.border}`,
                  boxShadow: isActive ? `0 30px 72px ${t.accentGlow}` : t.cardShadow,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 20,
                  padding: 28,
                  boxSizing: "border-box",
                  overflow: "hidden",
                  opacity: isActive ? 1 : 0.65,
                  transform: `scale(${interpolate(sp, [0, 1], [0.8, 1])})`,
                }}
              >
                {isActive && <Sweep color={t.highlight} period={64} opacity={0.22} />}
                <div style={{ fontSize: 18, fontWeight: 700, fontFamily: FONT_MONO, color: isActive ? t.highlight : t.inkMuted, letterSpacing: 2 }}>
                  {c.en.toUpperCase()}
                </div>
                <div style={{ fontSize: isActive ? 104 : 68, fontWeight: 900, color: isActive ? t.onAccent : t.ink }}>{c.key}</div>
                <div style={{ fontSize: isActive ? 28 : 20, fontWeight: 700, color: isActive ? t.onAccent : t.inkSecondary, textAlign: "center", lineHeight: 1.4 }}>
                  {c.note}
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
 * LS12 · 战略大盘生态位填空盖章（空槽逐拍砸入实色块）
 * ========================================================================== */
export const LS12_BrandSlotFillSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("生态位全部补齐"),
  subtitle: z.string().default("SLOT FILLING · FULL MATRIX"),
  row1Slots: z.array(z.string()).default(["买", "投", "授权"]),
  row2Slots: z.array(z.string()).default(["抖音入口", "撒金币留存"]),
  row3Slot: z.string().default("巨量引擎广告体系"),
});

export const LS12_BrandSlotFill: React.FC<z.infer<typeof LS12_BrandSlotFillSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  subtitle,
  row1Slots,
  row2Slots,
  row3Slot,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const stamp = (d: number) => spring({ frame: Math.max(0, frame - d), fps, config: { damping: 11, stiffness: 175 } });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "diag_tl_drop"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={388} />

        <div style={{ position: "absolute", left: 56, right: 56, top: 552, display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: 24, borderRadius: 22, backgroundColor: t.surface, border: `2px solid ${t.border}` }}>
            <div style={{ width: 162, fontSize: 54, fontWeight: 900, color: t.accent, textAlign: "center" }}>剧</div>
            <div style={{ flex: 1, display: "flex", gap: 16 }}>
              {row1Slots.map((s, i) => {
                const p = stamp(getCue(cueFrames, i, 6 + i * 10));
                return (
                  <div key={i} style={{ flex: 1, height: 114, borderRadius: 16, backgroundColor: t.accent, color: t.onAccent, fontSize: 36, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", opacity: p, transform: `scale(${interpolate(p, [0, 1], [1.5, 1])})` }}>
                    {s}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: 24, borderRadius: 22, backgroundColor: t.surface, border: `2px solid ${t.border}` }}>
            <div style={{ width: 162, fontSize: 48, fontWeight: 900, color: t.danger, textAlign: "center" }}>观众</div>
            <div style={{ flex: 1, display: "flex", gap: 16 }}>
              {row2Slots.map((s, i) => {
                const p = stamp(getCue(cueFrames, 3 + i, 38 + i * 12));
                return (
                  <div key={i} style={{ flex: 1, height: 114, borderRadius: 16, backgroundColor: t.danger, color: t.onAccent, fontSize: 34, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", opacity: p, transform: `scale(${interpolate(p, [0, 1], [1.5, 1])})` }}>
                    {s}
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: 24, borderRadius: 22, backgroundColor: t.surface, border: `2px solid ${t.borderStrong}` }}>
            <div style={{ width: 162, fontSize: 42, fontWeight: 900, color: t.highlight, textAlign: "center" }}>广告</div>
            <div
              style={{
                position: "relative",
                flex: 1,
                height: 114,
                borderRadius: 16,
                backgroundColor: t.highlight,
                color: t.onHighlight,
                fontSize: 40,
                fontWeight: 900,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                opacity: stamp(getCue(cueFrames, 5, 64)),
                transform: `scale(${interpolate(stamp(getCue(cueFrames, 5, 64)), [0, 1], [1.45, 1])})`,
              }}
            >
              <Sweep color={t.onAccent} period={66} opacity={0.28} />
              {row3Slot}
            </div>
          </div>
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS13 · 5 层垂直链条流水线（逐层点亮 + 持续向下流动脉冲箭头）
 * ========================================================================== */
export const LS13_VerticalChainPipelineSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("字节体系 · 完整闭环"),
  subtitle: z.string().default("END-TO-END VERTICAL CHAIN"),
  stages: z
    .array(z.object({ brand: z.string(), role: z.string(), en: z.string() }))
    .default([
      { brand: "番茄小说", role: "IP 库", en: "IP Library" },
      { brand: "即梦 / AI", role: "制作", en: "Production" },
      { brand: "抖音", role: "引流", en: "Channel" },
      { brand: "红果短剧", role: "分发", en: "Distribute" },
      { brand: "巨量引擎", role: "变现", en: "Monetize" },
    ]),
});

export const LS13_VerticalChainPipeline: React.FC<z.infer<typeof LS13_VerticalChainPipelineSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  cueFrames,
  title,
  subtitle,
  stages,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const palette = [t.highlight, t.accentSecondary, t.accent, t.danger, t.accent];

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "bottom_rise"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={366} />

        <div style={{ position: "absolute", left: 86, right: 86, top: 506, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          {stages.map((st, i) => {
            const cue = getCue(cueFrames, i, 4 + i * 14);
            const p = spring({ frame: Math.max(0, frame - cue), fps, config: { damping: 14, stiffness: 125 } });
            const c = palette[i % palette.length];
            const arrowGlow = 0.25 + Math.max(0, Math.sin(frame * 0.28 - i * 0.9)) * 0.75;
            return (
              <React.Fragment key={i}>
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: 112,
                    borderRadius: 20,
                    backgroundColor: t.surface,
                    border: `2px solid ${c}`,
                    boxShadow: t.cardShadow,
                    padding: "0 32px",
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    overflow: "hidden",
                    opacity: p,
                    transform: `translate3d(0, ${interpolate(p, [0, 1], [30, 0])}px, 0) scale(${interpolate(p, [0, 1], [0.9, 1])})`,
                  }}
                >
                  <Sweep color={c} period={72 + i * 6} opacity={0.14} />
                  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <div style={{ width: 64, height: 64, borderRadius: 16, backgroundColor: c, color: c === t.highlight ? t.onHighlight : t.onAccent, fontSize: 24, fontWeight: 900, fontFamily: FONT_MONO, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      0{i + 1}
                    </div>
                    <div style={{ fontSize: 32, fontWeight: 900, color: t.ink }}>{st.brand}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 42, fontWeight: 900, color: c, lineHeight: 1.05 }}>{st.role}</div>
                    <div style={{ fontSize: 15, fontWeight: 700, fontFamily: FONT_MONO, color: t.inkMuted, letterSpacing: 1.6 }}>{st.en}</div>
                  </div>
                </div>
                {i < stages.length - 1 && (
                  <div style={{ fontSize: 24, fontWeight: 900, color: t.highlight, opacity: arrowGlow, lineHeight: 0.9, letterSpacing: 8 }}>
                    ⌄ ⌄ ⌄
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS14 · AI Prompt 输入生成条（打字机输入 → 按钮脉冲 → 生成进度条）
 * ========================================================================== */
export const LS14_AIPromptBarStageSchema = z.object({
  ...FullBleedBaseSchema,
  title: z.string().default("一句话生成商业动效"),
  subtitle: z.string().default("AI MOTION STUDIO WORKFLOW"),
  promptText: z.string().default("做一段讲清 AI 短剧生成成本的动效"),
  buttonText: z.string().default("生成"),
  costBadge: z.string().default("16:9 · 30s · 积分 -750"),
});

export const LS14_AIPromptBarStage: React.FC<z.infer<typeof LS14_AIPromptBarStageSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  title,
  subtitle,
  promptText,
  buttonText,
  costBadge,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const barIn = spring({ frame: Math.max(0, frame - 2), fps, config: { damping: 16, stiffness: 120 } });
  const chars = Math.min(promptText.length, Math.floor(interpolate(frame, [8, 56], [0, promptText.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const shown = promptText.slice(0, chars);
  const pulseBtn = frame > 60 ? 1 + Math.sin((frame - 60) * 0.25) * 0.06 : 1;
  const genPct = interpolate(frame, [66, 108], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "right_dolly"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={title} subtitle={subtitle} top={408} />

        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 110 }}>
          <div
            style={{
              width: 936,
              borderRadius: 28,
              backgroundColor: t.surface,
              border: `2px solid ${t.borderStrong}`,
              boxShadow: t.cardShadow,
              padding: "36px 36px",
              boxSizing: "border-box",
              opacity: barIn,
              transform: `scale(${interpolate(barIn, [0, 1], [0.88, 1])})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ flex: 1, minHeight: 92, borderRadius: 18, backgroundColor: t.surfaceSub, border: `2px solid ${t.border}`, padding: "22px 26px", boxSizing: "border-box", fontSize: 32, fontWeight: 800, color: t.ink, fontFamily: FONT_DISPLAY }}>
                {shown}
                <span style={{ display: "inline-block", width: 4, height: 34, backgroundColor: t.highlight, marginLeft: 6, opacity: frame % 16 < 9 ? 1 : 0, verticalAlign: "middle" }} />
              </div>
              <div style={{ padding: "24px 38px", borderRadius: 18, backgroundColor: t.accent, color: t.onAccent, fontSize: 32, fontWeight: 900, boxShadow: `0 12px 32px ${t.accentGlow}`, transform: `scale(${pulseBtn.toFixed(3)})` }}>
                {buttonText}
              </div>
            </div>

            <div style={{ marginTop: 26, height: 14, borderRadius: 8, backgroundColor: t.surfaceSub, overflow: "hidden" }}>
              <div style={{ width: `${genPct}%`, height: "100%", borderRadius: 8, background: `linear-gradient(90deg, ${t.accent} 0%, ${t.highlight} 100%)` }} />
            </div>

            <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <LsChip t={t} text={costBadge} active />
              <span style={{ fontSize: 22, fontWeight: 800, fontFamily: FONT_MONO, color: genPct > 0 ? t.highlight : t.inkMuted }}>
                {genPct > 0 ? `RENDERING ${Math.round(genPct)}%` : "READY"}
              </span>
            </div>
          </div>
        </AbsoluteFill>
      </FullBleedCamera>
    </FullBleedStage>
  );
};

/* ============================================================================
 * LS15 · 剧本暗色文档逐行高亮推进
 * ========================================================================== */
export const LS15_ScriptTeleprompterDocSchema = z.object({
  ...FullBleedBaseSchema,
  docTitle: z.string().default("剧本 · 第 01 集"),
  docSub: z.string().default("SCRIPT BREAKDOWN · LINE FOCUS"),
  lines: z
    .array(z.string())
    .default([
      "△ 萧烈翻身上马，一名士兵端来壮行酒，他接过，却没有喝。",
      "萧烈：封好，等弟兄们回来，一起喝。",
      "△ 他提起长枪，策马驰过阵前。",
      "萧烈：开拔！",
      "△ 苍茫大漠，骑兵先行，步卒紧随，三千人的队伍奔向北境。",
    ]),
});

export const LS15_ScriptTeleprompterDoc: React.FC<z.infer<typeof LS15_ScriptTeleprompterDocSchema>> = ({
  theme,
  transparentBg,
  sourceText,
  showSafeGuides,
  tiltIntensity,
  rig,
  docTitle,
  docSub,
  lines,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const activeIdx = Math.min(lines.length - 1, Math.floor(interpolate(frame, [0, 108], [0, lines.length])));

  return (
    <FullBleedStage t={t} transparentBg={transparentBg} sourceText={sourceText} showSafeGuides={showSafeGuides}>
      <FullBleedCamera rig={rig ?? "left_dolly"} tiltIntensity={tiltIntensity}>
        <FullBleedHeader t={t} title={docTitle} subtitle={docSub} top={388} />

        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            top: 544,
            borderRadius: 24,
            backgroundColor: t.surface,
            border: `2px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
            padding: "40px 44px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {lines.map((line, i) => {
            const isActive = i === activeIdx;
            const isDone = i < activeIdx;
            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  padding: "18px 24px",
                  borderRadius: 14,
                  backgroundColor: isActive ? t.accentSoft : "transparent",
                  borderLeft: `6px solid ${isActive ? t.highlight : "transparent"}`,
                  fontSize: 30,
                  fontWeight: isActive ? 900 : 600,
                  color: isActive ? t.ink : isDone ? t.inkSecondary : t.inkMuted,
                  opacity: isActive ? 1 : isDone ? 0.78 : 0.42,
                  lineHeight: 1.48,
                  overflow: "hidden",
                }}
              >
                {isActive && <Sweep color={t.highlight} period={52} opacity={0.16} />}
                {line}
              </div>
            );
          })}
        </div>
      </FullBleedCamera>
    </FullBleedStage>
  );
};
