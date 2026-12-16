import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { HollowCutoutStage } from "../visual_charts/VG_Shared";

const BaseEditorial = {
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
};

const BaseJack = {
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
};

const BaseDark = {
  theme: ThemeIdSchema.default("jingpin"),
  transparentBg: z.boolean().default(true),
};

// A69 (GL03): GLCardDealFan
export const GL03CardDealFanSchema = z.object({
  ...BaseEditorial,
  title: z.string().default("一站式全包三大核心交付"),
  cards: z.array(z.object({ code: z.string(), name: z.string(), desc: z.string() })).default([
    { code: "01", name: "商业定位", desc: "高客单产品包" },
    { code: "02", name: "企业架构", desc: "标准化交付SOP" },
    { code: "03", name: "合规兜底", desc: "财税主体与合同" },
  ]),

  cueFrames: z.array(z.number()).optional(),
});
export const GL03CardDealFan: React.FC<z.infer<typeof GL03CardDealFanSchema>> = ({
  theme,
  transparentBg,
  title,
  cards,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 48px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0,0,0,0.85)", marginBottom: 42, textAlign: "center" }}>{title}</div>
      <div style={{ display: "flex", gap: 20, width: "100%", justifyContent: "center" }}>
        {cards.map((c, i) => {
          const sp = spring({ frame: frame - (cueFrames?.[i] ?? (4 + i * 10)), fps, config: { damping: 13, stiffness: 115 } });
          const y = interpolate(sp, [0, 1], [520, 0]);
          const rot = interpolate(sp, [0, 1], [24 - i * 8, (i - 1) * 3]);
          return (
            <div key={i} style={{ width: 296, height: 420, padding: "36px 26px", borderRadius: t.radiusCard, backgroundColor: i === 1 ? t.accent : t.surface, border: `${t.borderWidth}px solid ${i === 1 ? t.accentSecondary : t.borderStrong}`, boxShadow: t.cardShadow, color: i === 1 ? "#FFFFFF" : t.ink, display: "flex", flexDirection: "column", justifyContent: "space-between", transform: `translateY(${y}px) rotate(${rot}deg) scale(${0.8 + sp * 0.2})`, opacity: sp }}>
              <span style={{ fontFamily: FONT_MONO, fontSize: 28, fontWeight: 900, color: i === 1 ? "#FFFFFF" : t.accent }}>CARD // {c.code}</span>
              <div>
                <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.2 }}>{c.name}</div>
                <div style={{ fontSize: 26, fontWeight: 700, opacity: 0.85, marginTop: 14 }}>{c.desc}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// A70 (GL04): GLAccordionFoldReveal
export const GL04AccordionFoldRevealSchema = z.object({
  ...BaseEditorial,
  title: z.string().default("为什么企业化后利润翻倍？"),
  panels: z.array(z.object({ label: z.string(), val: z.string(), sub: z.string() })).default([
    { label: "客单价", val: "3.5×", sub: "从散单到企服年包" },
    { label: "交付人效", val: "+140%", sub: "SOP 标准化去人治" },
    { label: "综合税负", val: "降至 6%", sub: "合规专票对公结算" },
  ]),

  cueFrames: z.array(z.number()).optional(),
});
export const GL04AccordionFoldReveal: React.FC<z.infer<typeof GL04AccordionFoldRevealSchema>> = ({
  theme,
  transparentBg,
  title,
  panels,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 52px", perspective: 1400, opacity: transparentBg ? exit : 1 }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0,0,0,0.85)", marginBottom: 38 }}>{title}</div>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 18 }}>
        {panels.map((p, i) => {
          const unfold = spring({ frame: frame - (cueFrames?.[i] ?? (4 + i * 10)), fps, config: { damping: 14, stiffness: 110 } });
          const rx = interpolate(unfold, [0, 1], [-88, 0]);
          return (
            <div key={i} style={{ padding: "34px 38px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, display: "flex", justifyContent: "space-between", alignItems: "center", transformOrigin: "top center", transform: `rotateX(${rx}deg)`, opacity: unfold }}>
              <div>
                <div style={{ fontSize: 38, fontWeight: 900, color: t.ink }}>{p.label}</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: t.inkMuted, marginTop: 6 }}>{p.sub}</div>
              </div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 56, fontWeight: 900, color: t.accent }}>{p.val}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// A72 (GL06): GLComicPanelsGrid
export const GL06ComicPanelsGridSchema = z.object({
  ...BaseEditorial,
  panels: z.array(z.object({ tag: z.string(), title: z.string() })).default([
    { tag: "痛点", title: "有手艺没标准\n天天被人比价" },
    { tag: "破局", title: "打包成企业服务\n按年度/项目签" },
    { tag: "结果", title: "单客产值翻3倍\n合规拿大单" },
  ]),

  cueFrames: z.array(z.number()).optional(),
});
export const GL06ComicPanelsGrid: React.FC<z.infer<typeof GL06ComicPanelsGridSchema>> = ({
  theme,
  transparentBg,
  panels,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 48px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {panels.map((p, i) => {
          const sp = spring({ frame: frame - (cueFrames?.[i] ?? (4 + i * 11)), fps, config: { damping: 14, stiffness: 130 } });
          const isWide = i === 2;
          return (
            <div key={i} style={{ gridColumn: isWide ? "1 / span 2" : "auto", padding: "38px 34px", borderRadius: t.radiusCard, backgroundColor: isWide ? t.accent : t.surface, border: `${t.borderWidth * 1.5}px solid ${isWide ? t.accentSecondary : t.borderStrong}`, boxShadow: t.cardShadow, color: isWide ? "#FFFFFF" : t.ink, transform: `translateY(${interpolate(sp, [0, 1], [60, 0])}px) scale(${0.88 + sp * 0.12})`, opacity: sp }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: isWide ? "rgba(255,255,255,0.85)" : t.accent, marginBottom: 14 }}>{p.tag}</div>
              <div style={{ fontSize: 40, fontWeight: 900, whiteSpace: "pre-line", lineHeight: 1.3 }}>{p.title}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// A74 (GL11): DeviceMacBookPro
export const GL11DeviceMacBookProSchema = z.object({
  ...BaseJack,
  url: z.string().default("app.tradesail.io/dashboard"),
  title: z.string().default("一键导出海关采购决策人名单"),
  metric: z.string().default("31 条精准直连"),
  imageUrl: z.string().default(""),
  hollowMode: z.boolean().default(false),
});
export const GL11DeviceMacBookPro: React.FC<z.infer<typeof GL11DeviceMacBookProSchema>> = ({
  theme,
  transparentBg,
  url,
  title,
  metric,
  imageUrl,
  hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const open = spring({ frame: frame - 4, fps, config: { damping: 15, stiffness: 85 } });
  const rx = interpolate(open, [0, 1], [-65, 0]);
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a74-hollow-mask" holes={[{ x: 132, y: 524, width: 816, height: 454, radius: 8 }]}>
        <div style={{ position: "absolute", left: 50, top: 460, width: 980, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 860, height: 540, borderRadius: "28px 28px 8px 8px", border: `4px solid ${t.deviceBezel}`, padding: "22px 18px 18px", boxShadow: `0 0 0 18px ${t.deviceScreen} inset`, position: "relative" }}>
            <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 110, height: 18, borderRadius: "0 0 10px 10px", backgroundColor: t.deviceScreen, zIndex: 3 }} />
            <div style={{ width: "100%", height: 38, borderRadius: "12px 12px 0 0", backgroundColor: t.surfaceSub, borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 8 }}>
              {t.windowDots.map((dot, idx) => (
                <span key={idx} style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: dot }} />
              ))}
              <span style={{ marginLeft: 12, fontFamily: FONT_MONO, fontSize: 16, color: t.inkMuted }}>{url}</span>
            </div>
          </div>
          <div style={{ width: 980, height: 26, borderRadius: "4px 4px 18px 18px", background: `linear-gradient(180deg, ${t.borderStrong} 0%, ${t.deviceBezel} 100%)`, boxShadow: "0 20px 50px rgba(0,0,0,0.45)", display: "flex", justifyContent: "center" }}>
            <div style={{ width: 140, height: 8, borderRadius: "0 0 8px 8px", backgroundColor: t.deviceBody }} />
          </div>
        </div>
      </HollowCutoutStage>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, perspective: 1400, opacity: transparentBg ? exit : 1 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: 860, height: 540, borderRadius: "28px 28px 8px 8px", backgroundColor: t.deviceScreen, border: `4px solid ${t.deviceBezel}`, padding: "22px 18px 18px", boxShadow: t.cardShadow, transformOrigin: "bottom center", transform: `rotateX(${rx}deg)`, position: "relative" }}>
          <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 110, height: 18, borderRadius: "0 0 10px 10px", backgroundColor: t.deviceScreen, zIndex: 3 }} />
          <div style={{ width: "100%", height: "100%", borderRadius: 12, backgroundColor: t.surface, overflow: "hidden", display: "flex", flexDirection: "column" }}>
            <div style={{ height: 38, backgroundColor: t.surfaceSub, borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", padding: "0 16px", gap: 8 }}>
              {t.windowDots.map((dot, idx) => (
                <span key={idx} style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: dot }} />
              ))}
              <span style={{ marginLeft: 12, fontFamily: FONT_MONO, fontSize: 16, color: t.inkMuted }}>{url}</span>
            </div>
            {imageUrl ? (
              <Img src={imageUrl} style={{ width: "100%", flex: 1, objectFit: "contain", backgroundColor: t.surface }} />
            ) : (
              <div style={{ flex: 1, padding: "42px 46px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div style={{ fontSize: 40, fontWeight: 900, color: t.ink }}>{title}</div>
                <div style={{ display: "flex", gap: 18 }}>
                  {["海关提单核验 ✓", "采购总监职务 ✓", "WhatsApp 已验通 ✓"].map((it, i) => (
                    <div key={i} style={{ flex: 1, padding: "22px 18px", borderRadius: t.radiusInner, backgroundColor: t.surfaceSub, border: `1.5px solid ${t.borderStrong}`, fontSize: 22, fontWeight: 800, color: t.ink }}>{it}</div>
                  ))}
                </div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 52, fontWeight: 900, color: t.accent }}>{metric}</div>
              </div>
            )}
          </div>
        </div>
        <div style={{ width: 980, height: 26, borderRadius: "4px 4px 18px 18px", background: `linear-gradient(180deg, ${t.borderStrong} 0%, ${t.deviceBezel} 100%)`, boxShadow: "0 20px 50px rgba(0,0,0,0.45)", display: "flex", justifyContent: "center" }}>
          <div style={{ width: 140, height: 8, borderRadius: "0 0 8px 8px", backgroundColor: t.deviceBody }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A75 (GL12): DeviceProDisplayXDR
export const GL12DeviceProDisplayXDRSchema = z.object({
  ...BaseJack,
  headline: z.string().default("企业经营全链路驾驶舱"),
  kpis: z.array(z.object({ k: z.string(), v: z.string() })).default([
    { k: "对公回款", v: "¥1.28M" },
    { k: "净毛利率", v: "56.4%" },
    { k: "大客户留存", v: "89%" },
  ]),
  imageUrl: z.string().default(""),
  hollowMode: z.boolean().default(false),
});
export const GL12DeviceProDisplayXDR: React.FC<z.infer<typeof GL12DeviceProDisplayXDRSchema>> = ({
  theme,
  transparentBg,
  headline,
  kpis,
  imageUrl,
  hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const sp = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a75-hollow-mask" holes={[{ x: 92, y: 452, width: 896, height: 526, radius: 6 }]}>
        <div style={{ position: "absolute", left: 80, top: 440, width: 920, display: "flex", flexDirection: "column", alignItems: "center", opacity: sp }}>
          <div style={{ width: 920, height: 550, borderRadius: 16, border: `12px solid ${t.deviceBezel}`, boxShadow: t.cardShadow }} />
          <div style={{ width: 96, height: 120, background: `linear-gradient(90deg, ${t.deviceBezel}, ${t.borderStrong}, ${t.deviceBezel})` }} />
          <div style={{ width: 320, height: 18, borderRadius: 6, background: `linear-gradient(180deg, ${t.borderStrong}, ${t.deviceBezel})` }} />
        </div>
      </HollowCutoutStage>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, opacity: transparentBg ? exit : 1 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.86 + sp * 0.14})`, opacity: sp }}>
        <div style={{ width: 920, height: 550, borderRadius: 16, backgroundColor: t.deviceScreen, border: `12px solid ${t.deviceBezel}`, boxShadow: t.cardShadow, overflow: "hidden" }}>
          {imageUrl ? (
            <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "contain", backgroundColor: t.surface }} />
          ) : (
            <div style={{ width: "100%", height: "100%", backgroundColor: t.surface, padding: "46px 46px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div style={{ fontSize: 44, fontWeight: 900, color: t.ink }}>{headline}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
                {kpis.map((kp, i) => (
                  <div key={i} style={{ padding: "32px 24px", borderRadius: t.radiusInner, backgroundColor: t.surfaceSub, border: `2px solid ${t.borderStrong}` }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: t.inkMuted }}>{kp.k}</div>
                    <div style={{ fontFamily: FONT_MONO, fontSize: 52, fontWeight: 900, color: t.accent, marginTop: 14 }}>{kp.v}</div>
                  </div>
                ))}
              </div>
              <div style={{ height: 14, borderRadius: 99, backgroundColor: t.surfaceSub, overflow: "hidden" }}>
                <div style={{ width: `${sp * 84}%`, height: "100%", backgroundColor: t.success }} />
              </div>
            </div>
          )}
        </div>
        <div style={{ width: 96, height: 120, background: `linear-gradient(90deg, ${t.deviceBezel}, ${t.borderStrong}, ${t.deviceBezel})` }} />
        <div style={{ width: 320, height: 18, borderRadius: 6, background: `linear-gradient(180deg, ${t.borderStrong}, ${t.deviceBezel})` }} />
      </div>
    </AbsoluteFill>
  );
};

// A76 (GL14): DeviceIPhone14Pro
export const GL14DeviceIPhone14ProSchema = z.object({
  ...BaseJack,
  appTitle: z.string().default("WhatsApp 直连验通结果"),
  status: z.string().default("✓ 号码有效 · 在线可直聊"),
  detail: z.string().default("已跳过前台 · 直达采购总监"),
  imageUrl: z.string().default(""),
  hollowMode: z.boolean().default(false),
});
export const GL14DeviceIPhone14Pro: React.FC<z.infer<typeof GL14DeviceIPhone14ProSchema>> = ({
  theme,
  transparentBg,
  appTitle,
  status,
  detail,
  imageUrl,
  hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const sp = spring({ frame, fps, config: { damping: 14, stiffness: 115 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a76-hollow-mask" holes={[{ x: 365, y: 440, width: 350, height: 700, radius: 42 }]}>
        <div style={{ position: "absolute", left: 345, top: 420, width: 390, height: 740, borderRadius: 56, border: `10px solid ${t.deviceBezel}`, boxShadow: `0 0 0 10px ${t.deviceBody} inset, ${t.cardShadow}`, opacity: sp }}>
          <div style={{ position: "absolute", top: 24, left: "50%", transform: "translateX(-50%)", width: 120, height: 30, borderRadius: 99, backgroundColor: t.deviceScreen }} />
        </div>
      </HollowCutoutStage>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, opacity: transparentBg ? exit : 1 }}>
      <div style={{ width: 520, height: 1040, borderRadius: 72, backgroundColor: t.deviceBody, border: `10px solid ${t.deviceBezel}`, padding: 14, boxShadow: t.cardShadow, transform: `scale(${0.82 + sp * 0.18})`, opacity: sp, position: "relative" }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 56, backgroundColor: t.surface, overflow: "hidden", position: "relative", display: "flex", flexDirection: "column" }}>
          <div style={{ position: "absolute", top: 20, left: "50%", transform: "translateX(-50%)", width: 148, height: 38, borderRadius: 99, backgroundColor: t.deviceScreen, zIndex: 5 }} />
          {imageUrl ? (
            <Img src={imageUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ flex: 1, padding: "110px 36px 48px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontFamily: FONT_MONO, fontSize: 20, fontWeight: 900, color: t.accent }}>VERIFIED CONTACT</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: t.ink, marginTop: 14, lineHeight: 1.25 }}>{appTitle}</div>
              </div>
              <div style={{ padding: "34px 28px", borderRadius: t.radiusCard, backgroundColor: t.surfaceSub, border: `2px solid ${t.success}` }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: t.success }}>{status}</div>
                <div style={{ fontSize: 26, fontWeight: 700, color: t.inkMuted, marginTop: 14 }}>{detail}</div>
              </div>
              <div style={{ padding: "24px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: "#FFFFFF", textAlign: "center", fontSize: 30, fontWeight: 900 }}>发送定制报价单</div>
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A77 (GL17): DeviceEcosystemTrio
export const GL17DeviceEcosystemTrioSchema = z.object({
  ...BaseJack,
  title: z.string().default("企业数字资产 · 全端打通交付"),
  centerMetric: z.string().default("PC + 平板 + 手机 全闭环"),
});
export const GL17DeviceEcosystemTrio: React.FC<z.infer<typeof GL17DeviceEcosystemTrioSchema>> = ({
  theme,
  transparentBg,
  title,
  centerMetric,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const sp1 = spring({ frame: frame - 4, fps, config: { damping: 15, stiffness: 100 } });
  const sp2 = spring({ frame: frame - 14, fps, config: { damping: 14, stiffness: 110 } });
  const sp3 = spring({ frame: frame - 24, fps, config: { damping: 13, stiffness: 120 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, opacity: transparentBg ? exit : 1 }}>
      <div style={{ fontSize: 44, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0,0,0,0.85)", marginBottom: 40 }}>{title}</div>
      <div style={{ position: "relative", width: 920, height: 620 }}>
        <div style={{ position: "absolute", left: 70, top: 20, width: 780, height: 470, borderRadius: 24, backgroundColor: t.deviceBody, border: `10px solid ${t.deviceBezel}`, padding: 28, boxShadow: t.cardShadow, opacity: sp1, transform: `scale(${0.86 + sp1 * 0.14})` }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 12, backgroundColor: t.surface, padding: "32px 36px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div style={{ fontFamily: FONT_MONO, fontSize: 22, fontWeight: 900, color: t.accent }}>ENTERPRISE HQ</div>
            <div style={{ fontSize: 42, fontWeight: 900, color: t.ink }}>{centerMetric}</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 20, bottom: 20, width: 420, height: 300, borderRadius: 24, backgroundColor: t.deviceBody, border: `10px solid ${t.deviceBezel}`, padding: 18, boxShadow: t.cardShadow, opacity: sp2, transform: `translateY(${interpolate(sp2, [0, 1], [60, 0])}px)` }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 12, backgroundColor: t.surfaceSub, padding: 22, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <span style={{ fontSize: 24, fontWeight: 900, color: t.accent }}>报价展示端</span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 38, fontWeight: 900, color: t.ink }}>3 档标准套餐</span>
          </div>
        </div>
        <div style={{ position: "absolute", right: 30, bottom: 0, width: 240, height: 430, borderRadius: 42, backgroundColor: t.deviceBody, border: `6px solid ${t.accent}`, padding: 10, boxShadow: t.cardShadow, opacity: sp3, transform: `translateY(${interpolate(sp3, [0, 1], [80, 0])}px)` }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 32, backgroundColor: t.accent, color: "#FFF", padding: "36px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between", textAlign: "center" }}>
            <span style={{ fontFamily: FONT_MONO, fontSize: 18, fontWeight: 800 }}>MOBILE WA</span>
            <span style={{ fontSize: 30, fontWeight: 900 }}>实时成交回款 ✓</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A78 (GL23): OglParticleWaveGrid
export const GL23OglParticleWaveGridSchema = z.object({
  ...BaseDark,
  stat: z.string().default("10,000+"),
  caption: z.string().default("实时清洗过滤全球采购商数据库"),
});
export const GL23OglParticleWaveGrid: React.FC<z.infer<typeof GL23OglParticleWaveGridSchema>> = ({
  theme,
  transparentBg,
  stat,
  caption,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const sp = spring({ frame, fps, config: { damping: 16, stiffness: 100 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 52px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ width: "100%", padding: "54px 44px", borderRadius: t.radiusCard, backgroundColor: t.surfaceDark, border: `2px solid ${t.accent}`, boxShadow: t.cardShadow, textAlign: "center", opacity: sp }}>
        <svg viewBox="0 0 800 220" style={{ width: "100%", height: 200, marginBottom: 24 }}>
          {Array.from({ length: 16 }, (_, x) =>
            Array.from({ length: 5 }, (_, y) => {
              const px = 40 + x * 48;
              const wave = Math.sin(frame * 0.18 + x * 0.45 + y * 0.7) * 22;
              const py = 50 + y * 34 + wave;
              return <circle key={`${x}-${y}`} cx={px} cy={py} r={4 + (4 - y) * 0.8} fill={y % 2 === 0 ? t.accent : t.accentSecondary} opacity={0.45 + (4 - y) * 0.12} />;
            })
          )}
        </svg>
        <div style={{ fontFamily: FONT_MONO, fontSize: 104, fontWeight: 900, color: "#FFFFFF", lineHeight: 1 }}>{stat}</div>
        <div style={{ fontSize: 32, fontWeight: 800, color: t.accentSecondary, marginTop: 18 }}>{caption}</div>
      </div>
    </AbsoluteFill>
  );
};

// A80 (GL26): OglHelixChain
export const GL26OglHelixChainSchema = z.object({
  ...BaseEditorial,
  title: z.string().default("商业变现 × 财税合规 双螺旋驱动"),
  pairs: z.array(z.object({ left: z.string(), right: z.string() })).default([
    { left: "高定产品包", right: "标准服务合同" },
    { left: "私域精准获客", right: "对公收款专票" },
    { left: "大客户年度复购", right: "知识产权保护" },
  ]),

  cueFrames: z.array(z.number()).optional(),
});
export const GL26OglHelixChain: React.FC<z.infer<typeof GL26OglHelixChainSchema>> = ({
  theme,
  transparentBg,
  title,
  pairs,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 48px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ fontSize: 42, fontWeight: 900, color: "#F8FAFC", textShadow: "0 4px 18px rgba(0,0,0,0.85)", marginBottom: 42, textAlign: "center" }}>{title}</div>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 30 }}>
        {pairs.map((pr, i) => {
          const sp = spring({ frame: frame - (cueFrames?.[i] ?? (4 + i * 10)), fps, config: { damping: 14, stiffness: 120 } });
          const sway = Math.sin(frame * 0.08 + i * 1.4) * 18;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", opacity: sp, transform: `scale(${0.86 + sp * 0.14})` }}>
              <div style={{ width: "42%", padding: "26px 24px", borderRadius: t.radiusCard, backgroundColor: t.accent, color: "#FFFFFF", fontSize: 30, fontWeight: 900, textAlign: "center", boxShadow: t.cardShadow, transform: `translateX(${sway}px)` }}>{pr.left}</div>
              <div style={{ flex: 1, height: 4, backgroundColor: t.accentSecondary }} />
              <div style={{ width: "42%", padding: "26px 24px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, color: t.ink, fontSize: 30, fontWeight: 900, textAlign: "center", boxShadow: t.cardShadow, transform: `translateX(${-sway}px)` }}>{pr.right}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// A81 (GL27): OglFlowmapRibbon
export const GL27OglFlowmapRibbonSchema = z.object({
  ...BaseEditorial,
  title: z.string().default("从个体手艺到品牌公司的 3 级跳"),
  nodes: z.array(z.string()).default(["第1月 · 定盘", "第2月 · 接大单", "第3月 · 团队化"]),

  cueFrames: z.array(z.number()).optional(),
});
export const GL27OglFlowmapRibbon: React.FC<z.infer<typeof GL27OglFlowmapRibbonSchema>> = ({
  theme,
  transparentBg,
  title,
  nodes,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const draw = spring({ frame: frame - 4, fps, config: { damping: 18, stiffness: 65 } });
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 48px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ width: "100%", padding: "50px 38px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: t.ink, marginBottom: 24 }}>{title}</div>
        <svg viewBox="0 0 860 320" style={{ width: "100%", height: 300 }}>
          <path d="M 50 250 C 200 250, 220 120, 430 160 C 640 200, 680 60, 810 60" fill="none" stroke={t.accent} strokeWidth="14" strokeLinecap="round" strokeDasharray="980" strokeDashoffset={980 * (1 - draw)} />
          {[
            { x: 50, y: 250, label: nodes[0] },
            { x: 430, y: 160, label: nodes[1] },
            { x: 810, y: 60, label: nodes[2] },
          ].map((pt, i) => {
            const np = spring({ frame: frame - (cueFrames?.[i] ?? (10 + i * 12)), fps, config: { damping: 14, stiffness: 130 } });
            return (
              <g key={i} opacity={np}>
                <circle cx={pt.x} cy={pt.y} r="18" fill={t.success} stroke="#FFFFFF" strokeWidth="4" />
                <text x={i === 2 ? 730 : i === 0 ? 110 : pt.x} y={pt.y - 32} textAnchor="middle" fill={t.ink} fontSize="26" fontWeight="900">{pt.label}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// A82 (GL28): OglHologramBarTower
export const GL28OglHologramBarTowerSchema = z.object({
  ...BaseEditorial,
  title: z.string().default("企业化前后 3 年产值跃迁"),
  bars: z.array(z.object({ yr: z.string(), val: z.string(), h: z.number() })).default([
    { yr: "个人单干", val: "35W", h: 120 },
    { yr: "转型首年", val: "140W", h: 240 },
    { yr: "标准复制", val: "420W", h: 380 },
  ]),
});
export const GL28OglHologramBarTower: React.FC<z.infer<typeof GL28OglHologramBarTowerSchema>> = ({
  theme,
  transparentBg,
  title,
  bars,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];
  const exit = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: transparentBg ? "transparent" : t.bgCanvas, justifyContent: "center", alignItems: "center", fontFamily: FONT_DISPLAY, padding: "0 48px", opacity: transparentBg ? exit : 1 }}>
      <div style={{ width: "100%", padding: "50px 40px", borderRadius: t.radiusCard, backgroundColor: t.surfaceDark, border: `2px solid ${t.accent}`, boxShadow: t.cardShadow }}>
        <div style={{ fontSize: 42, fontWeight: 900, color: "#FFFFFF", textAlign: "center", marginBottom: 38 }}>{title}</div>
        <div style={{ height: 420, display: "flex", justifyContent: "space-around", alignItems: "flex-end", borderBottom: `3px solid ${t.accent}`, paddingBottom: 16 }}>
          {bars.map((b, i) => {
            const sp = spring({ frame: frame - (6 + i * 10), fps, config: { damping: 14, stiffness: 85 } });
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 180 }}>
                <div style={{ fontFamily: FONT_MONO, fontSize: 36, fontWeight: 900, color: i === 2 ? t.success : t.accentSecondary, marginBottom: 12, opacity: sp }}>{b.val}</div>
                <div style={{ width: 110, height: b.h * sp, borderRadius: "8px 8px 0 0", background: i === 2 ? `linear-gradient(180deg, ${t.success}, ${t.accent})` : `linear-gradient(180deg, ${t.accentSecondary}, ${t.accent})`, boxShadow: `0 -10px 30px ${t.accentGlow}` }} />
                <div style={{ fontSize: 26, fontWeight: 800, color: "#FFFFFF", marginTop: 14 }}>{b.yr}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
