import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import {
  WD3DWorld,
  WDBaseSchema,
  WDEditorialTag,
  WDStage,
  clamp01,
  mix,
  useWDCueProgress,
  useWDCueSpring,
} from "../warner_deal/WD_Kit";

/* ============================================================================
 * A159 · MDMultiRowWaffleStack3D（三赛道 3D 倾斜点阵叠层板）
 * ========================================================================== */
const TrackItemSchema = z.object({
  name: z.string(),
  fromPct: z.number(),
  toPct: z.number(),
});

export const MDMultiRowWaffleStack3DSchema = z.object({
  ...WDBaseSchema,
  eyebrow: z.string().default("MULTI-TRACK · 3D"),
  title: z.string().default("三大赛道渗透率全面爆发"),
  tracks: z.array(TrackItemSchema).default([
    { name: "CT 影像设备", fromPct: 10.1, toPct: 48.6 },
    { name: "超导 MR 磁共振", fromPct: 0.6, toPct: 41.6 },
    { name: "核医学核心设备", fromPct: 0.0, toPct: 73.8 },
  ]),
});

export const MDMultiRowWaffleStack3D: React.FC<
  z.infer<typeof MDMultiRowWaffleStack3DSchema>
> = ({ theme, transparentBg, cueFrames, eyebrow, title, tracks }) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const p0 = useWDCueProgress(cueFrames, 0, 6, 30);
  const p1 = useWDCueProgress(cueFrames, 1, 24, 30);
  const p2 = useWDCueProgress(cueFrames, 2, 42, 30);
  const ps = [p0, p1, p2];

  const worldRX = 22 + Math.sin(frame / 28) * 1.4;
  const worldRY = -12 + Math.cos(frame / 34) * 1.8;

  return (
    <WDStage t={t} transparentBg={transparentBg}>
      <WDEditorialTag t={t} eyebrow={eyebrow} title={title} top={412} left={48} />

      <WD3DWorld rotateX={worldRX} rotateY={worldRY} perspective={1280} origin="50% 52%">
        {tracks.slice(0, 3).map((tr, i) => {
          const p = ps[i] ?? 1;
          const cur = mix(tr.fromPct, tr.toPct, p);
          const lit = Math.round((cur / 100) * 20);
          const z = (2 - i) * 34 + 16;
          const top = 580 + i * 212;
          const col = i === 2 ? (t.isDark ? t.danger : t.accent) : i === 1 ? t.accent : t.accentSecondary;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 60,
                right: 60,
                top,
                height: 174,
                borderRadius: t.radiusCard + 4,
                backgroundColor: t.surface,
                border: `2px solid ${i === 2 ? col : t.borderStrong}`,
                boxShadow: i === 2 ? `0 26px 56px ${t.accentGlow}` : t.isDark ? "0 18px 40px rgba(0,0,0,0.45)" : "0 14px 32px rgba(0,0,0,0.1)",
                padding: "24px 34px",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                transform: `translateZ(${z}px) translateX(${mix(-40, 0, clamp01(p * 1.8))}px)`,
                opacity: clamp01(p * 2),
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: t.ink }}>{tr.name}</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
                  <span style={{ fontSize: 22, fontWeight: 700, color: t.inkMuted, fontFamily: FONT_MONO }}>
                    {tr.fromPct.toFixed(1)}% →
                  </span>
                  <span style={{ fontSize: 52, fontWeight: 900, color: col, fontFamily: FONT_MONO, lineHeight: 1 }}>
                    {cur.toFixed(1)}%
                  </span>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(20, 1fr)", gap: 8 }}>
                {Array.from({ length: 20 }, (_, idx) => (
                  <div
                    key={idx}
                    style={{
                      height: 30,
                      borderRadius: 5,
                      backgroundColor: idx < lit ? col : t.surfaceSub,
                      border: idx < lit ? "none" : `1px solid ${t.border}`,
                      boxShadow: idx < lit ? `0 0 8px ${t.accentGlow}` : "none",
                    }}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </WD3DWorld>
    </WDStage>
  );
};

/* ============================================================================
 * A160 · MDGrowthBarTrend3D（多期阶梯柱+折线双轴图 · 2.5D）
 * ========================================================================== */
export const MDGrowthBarTrend3DSchema = z.object({
  ...WDBaseSchema,
  eyebrow: z.string().default("MARKET GROWTH · 2.5D"),
  title: z.string().default("行业规模阶梯扩张曲线"),
  peakBadge: z.string().default("6 年翻 3.2×"),
  bars: z
    .array(z.object({ year: z.string(), val: z.number(), label: z.string() }))
    .default([
      { year: "2020", val: 28, label: "280亿" },
      { year: "2021", val: 36, label: "360亿" },
      { year: "2022", val: 48, label: "480亿" },
      { year: "2023", val: 62, label: "620亿" },
      { year: "2024", val: 78, label: "780亿" },
      { year: "2025", val: 92, label: "920亿" },
    ]),
});

export const MDGrowthBarTrend3D: React.FC<
  z.infer<typeof MDGrowthBarTrend3DSchema>
> = ({ theme, transparentBg, cueFrames, eyebrow, title, peakBadge, bars }) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const cardIn = useWDCueSpring(cueFrames, 0, 0, { damping: 16, stiffness: 110 });
  const drawP = useWDCueProgress(cueFrames, 1, 14, 42);
  const badgeIn = useWDCueSpring(cueFrames, 2, 54, { damping: 12, stiffness: 160 });

  const settle = interpolate(frame, [0, 75], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const worldRX = mix(15, 5, settle) + Math.sin(frame / 30) * 1.0;
  const worldRY = mix(-10, -2, settle) + Math.cos(frame / 36) * 1.2;

  const list = bars.slice(0, 6);
  const maxV = Math.max(...list.map((b) => b.val), 100);
  const chartW = 840;
  const stepX = chartW / Math.max(1, list.length);
  const pts = list
    .map((b, i) => {
      const x = 72 + i * stepX + stepX / 2;
      const y = 470 - (b.val / maxV) * 320;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <WDStage t={t} transparentBg={transparentBg}>
      <WDEditorialTag t={t} eyebrow={eyebrow} title={title} top={412} left={48} />

      <WD3DWorld rotateX={worldRX} rotateY={worldRY} perspective={1380} origin="50% 50%">
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            top: 565,
            height: 670,
            borderRadius: t.radiusCard + 6,
            backgroundColor: t.surface,
            border: `1.5px solid ${t.isDark ? t.borderStrong : t.border}`,
            boxShadow: t.isDark ? "0 30px 68px rgba(0,0,0,0.5)" : "0 22px 54px rgba(0,0,0,0.12)",
            transformStyle: "preserve-3d",
            opacity: clamp01(cardIn * 1.4),
            transform: `translateZ(0px) translateY(${mix(26, 0, cardIn)}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 42,
              top: 38,
              padding: "10px 24px",
              borderRadius: t.radiusPill,
              backgroundColor: t.isDark ? t.highlight : t.accent,
              color: t.isDark ? t.onHighlight : "#FFFFFF",
              fontSize: 28,
              fontWeight: 900,
              fontFamily: FONT_MONO,
              transform: `translateZ(80px) scale(${mix(0.6, 1, badgeIn)})`,
              opacity: clamp01(badgeIn * 1.5),
              boxShadow: `0 14px 32px ${t.accentGlow}`,
            }}
          >
            {peakBadge}
          </div>

          <div
            style={{
              position: "absolute",
              left: 72,
              right: 72,
              bottom: 108,
              height: 360,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 18,
              transform: "translateZ(26px)",
            }}
          >
            {list.map((b, i) => {
              const localP = clamp01((drawP - i * 0.08) / 0.45);
              const h = (b.val / maxV) * 320 * localP;
              const isLast = i === list.length - 1;
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: isLast ? t.accent : t.inkMuted, fontFamily: FONT_MONO, opacity: localP }}>
                    {b.label}
                  </div>
                  <div
                    style={{
                      width: "100%",
                      height: Math.max(4, h),
                      borderRadius: "10px 10px 4px 4px",
                      background: isLast
                        ? `linear-gradient(180deg, ${t.accent} 0%, ${t.accentSecondary} 135%)`
                        : t.isDark
                        ? `linear-gradient(180deg, ${t.accentSecondary} 0%, ${t.surfaceDark} 130%)`
                        : `linear-gradient(180deg, ${t.accentSecondary} 0%, ${t.accentSoft} 140%)`,
                      boxShadow: isLast ? `0 12px 28px ${t.accentGlow}` : "none",
                    }}
                  />
                  <div style={{ marginTop: 6, fontSize: 22, fontWeight: 800, color: t.inkMuted, fontFamily: FONT_MONO }}>
                    {b.year}
                  </div>
                </div>
              );
            })}
          </div>

          <svg width={984} height={560} style={{ position: "absolute", left: 0, top: 82, overflow: "visible", transform: "translateZ(62px)" }}>
            <polyline
              points={pts}
              fill="none"
              stroke={t.danger}
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={100}
              style={{ strokeDasharray: 100, strokeDashoffset: (1 - drawP) * 100 }}
            />
          </svg>
        </div>
      </WD3DWorld>
    </WDStage>
  );
};

/* ============================================================================
 * A161 · MDThreeColWaffleBoard（三栏 10×10 LED 点阵市场格局展板 · 3D）
 * ========================================================================== */
export const MDThreeColWaffleBoardSchema = z.object({
  ...WDBaseSchema,
  boardTitle: z.string().default("2010年中国高端医疗设备市场格局"),
  boardSub: z.string().default("China's High-End Medical Equipment Market Landscape"),
  legendA: z.string().default("国产设备"),
  legendB: z.string().default("进口设备"),
  cols: z
    .array(z.object({ label: z.string(), lit: z.number() }))
    .default([
      { label: "CT", lit: 10 },
      { label: "超导 MR", lit: 1 },
      { label: "核医学设备", lit: 0 },
    ]),
});

export const MDThreeColWaffleBoard: React.FC<
  z.infer<typeof MDThreeColWaffleBoardSchema>
> = ({ theme, transparentBg, cueFrames, boardTitle, boardSub, legendA, legendB, cols }) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const boardIn = useWDCueSpring(cueFrames, 0, 2, { damping: 16, stiffness: 110 });
  const fillP = useWDCueProgress(cueFrames, 1, 20, 32);

  const settle = interpolate(frame, [0, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const worldRX = mix(10, 4, settle) + Math.sin(frame / 30) * 1.0;
  const worldRY = mix(-18, -9, settle) + Math.cos(frame / 36) * 1.3;

  return (
    <WDStage t={t} transparentBg={transparentBg}>
      <WD3DWorld rotateX={worldRX} rotateY={worldRY} perspective={1350} origin="52% 50%">
        <div
          style={{
            position: "absolute",
            left: 44,
            right: 44,
            top: 470,
            height: 750,
            borderRadius: t.radiusCard + 8,
            backgroundColor: t.surface,
            border: `2px solid ${t.isDark ? t.borderStrong : t.border}`,
            boxShadow: t.isDark ? "0 36px 80px rgba(0,0,0,0.62)" : "0 28px 64px rgba(0,0,0,0.14)",
            padding: "46px 40px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            transformStyle: "preserve-3d",
            transform: `translateZ(20px) scale(${mix(0.92, 1, boardIn)})`,
            opacity: clamp01(boardIn * 1.4),
          }}
        >
          <div style={{ textAlign: "center", borderBottom: `1.5px solid ${t.border}`, paddingBottom: 24 }}>
            <div style={{ fontSize: 44, fontWeight: 900, color: t.ink, letterSpacing: 1 }}>{boardTitle}</div>
            <div style={{ marginTop: 8, fontSize: 18, color: t.inkMuted, fontFamily: FONT_MONO, letterSpacing: 1 }}>
              {boardSub}
            </div>
            <div style={{ marginTop: 22, display: "flex", justifyContent: "center", gap: 40, fontSize: 26, fontWeight: 800 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 12, color: t.ink }}>
                <span style={{ width: 22, height: 22, borderRadius: 4, backgroundColor: t.danger }} />
                {legendA}
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 12, color: t.ink }}>
                <span style={{ width: 22, height: 22, borderRadius: 4, backgroundColor: t.accentSecondary }} />
                {legendB}
              </span>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 28, transform: "translateZ(26px)" }}>
            {cols.slice(0, 3).map((col, ci) => {
              const targetLit = Math.round(col.lit * fillP);
              return (
                <div key={ci} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
                  <div style={{ fontSize: 32, fontWeight: 900, color: t.ink }}>{col.label}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 5, width: "100%" }}>
                    {Array.from({ length: 100 }, (_, i) => {
                      const isHit = i < targetLit;
                      return (
                        <div
                          key={i}
                          style={{
                            aspectRatio: "1 / 1",
                            borderRadius: 3,
                            backgroundColor: isHit ? t.danger : t.accentSecondary,
                            opacity: isHit ? 1 : t.isDark ? 0.42 : 0.35,
                          }}
                        />
                      );
                    })}
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 900, fontFamily: FONT_MONO, color: col.lit > 0 ? t.danger : t.inkMuted }}>
                    {targetLit}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </WD3DWorld>
    </WDStage>
  );
};
