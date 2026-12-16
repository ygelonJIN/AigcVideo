import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { HollowCutoutStage, vgBase, vgBox, vgFg, VGPhoto, VGStage, VGTitle } from "./VG_Shared";

// A104 (VG04): 真图圆形放大镜追踪
export const VG04ImageLoupeZoomSchema = z.object({
  ...vgBase,
  imageUrl: z.string().default(""),
  label: z.string().default("关键数据局部放大"),
  badge: z.string().default("LOUPE ZOOM"),
  zoomScale: z.number().min(1.2).max(3).default(1.75),
  startX: z.number().default(220),
  startY: z.number().default(290),
  endX: z.number().default(690),
  endY: z.number().default(290),
  cueFrames: z.array(z.number()).optional(),
  hollowMode: z.boolean().default(false),
});
export const VG04ImageLoupeZoom: React.FC<z.infer<typeof VG04ImageLoupeZoomSchema>> = ({
  theme, transparentBg, imageUrl, label, badge, zoomScale, startX, startY, endX, endY, cueFrames, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const moveStart = cueFrames?.[0] ?? 0;
  const moveEnd = cueFrames?.[1] ?? 75;
  const lx = interpolate(frame, [moveStart, moveEnd], [startX, endX], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ly = interpolate(frame, [moveStart, moveEnd], [startY, endY], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) + Math.sin(frame * 0.09) * 28;
  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a104-hollow-mask" holes={[{ x: 72, y: 515, width: 936, height: 560 }]}>
        <div style={{ position: "absolute", left: 72, top: 410, width: 936, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
          <VGTitle title={label} badge={badge} t={t} />
          <div style={{ width: 936, height: 560, borderRadius: t.radiusCard, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, position: "relative" }}>
            <div style={{ position: "absolute", left: lx - 125, top: ly - 125, width: 250, height: 250, borderRadius: "50%", border: `6px solid ${t.accent}`, boxShadow: "0 20px 50px rgba(0,0,0,0.65)" }} />
          </div>
        </div>
      </HollowCutoutStage>
    );
  }
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <VGTitle title={label} badge={badge} t={t} />
        <div style={{ ...vgBox(t), height: 560, position: "relative" }}>
          <VGPhoto imageUrl={imageUrl} variant="dashboard" t={t} />
          <div style={{ position: "absolute", left: lx - 125, top: ly - 125, width: 250, height: 250, borderRadius: "50%", overflow: "hidden", border: `6px solid ${t.accent}`, boxShadow: "0 20px 50px rgba(0,0,0,0.65)" }}>
            <div style={{ width: 936, height: 560, transform: `translate(${-(lx * zoomScale - 125)}px, ${-(ly * zoomScale - 125)}px) scale(${zoomScale})`, transformOrigin: "0 0" }}>
              <VGPhoto imageUrl={imageUrl} variant="dashboard" t={t} />
            </div>
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A105 (VG05): 真图矩形局部拉近特写
export const VG05ImageCropZoomInSchema = z.object({
  ...vgBase,
  imageUrl: z.string().default(""),
  tag: z.string().default("核心数据特写"),
  targetScale: z.number().min(1.1).max(2.5).default(1.55),
  panX: z.number().default(-110),
  panY: z.number().default(45),
  cueFrames: z.array(z.number()).optional(),
  hollowMode: z.boolean().default(false),
});
export const VG05ImageCropZoomIn: React.FC<z.infer<typeof VG05ImageCropZoomInSchema>> = ({
  theme, transparentBg, imageUrl, tag, targetScale, panX, panY, cueFrames, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const zP = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 18)), fps, config: { damping: 15, stiffness: 90 } });
  const sc = interpolate(zP, [0, 1], [1, targetScale]);
  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a105-hollow-mask" holes={[{ x: 72, y: 460, width: 936, height: 580 }]}>
        <div style={{ position: "absolute", left: 72, top: 460, width: 936, height: 580, borderRadius: t.radiusCard, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
          <div style={{ position: "absolute", top: 24, right: 24, padding: "10px 22px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: vgFg(t), fontSize: 24, fontWeight: 900 }}>{tag}</div>
        </div>
      </HollowCutoutStage>
    );
  }
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ ...vgBox(t), height: 580, position: "relative" }}>
        <div style={{ width: "100%", height: "100%", transform: `scale(${sc}) translate(${interpolate(zP, [0, 1], [0, panX])}px, ${interpolate(zP, [0, 1], [0, panY])}px)` }}>
          <VGPhoto imageUrl={imageUrl} variant="dashboard" t={t} />
        </div>
        <div style={{ position: "absolute", top: 24, right: 24, padding: "10px 22px", borderRadius: t.radiusPill, backgroundColor: t.accent, color: vgFg(t), fontSize: 24, fontWeight: 900 }}>{tag}</div>
      </div>
    </VGStage>
  );
};

// A106 (VG13): 真图 + 右上角悬浮数据角标
export const VG13ImageStatBadgeSchema = z.object({
  ...vgBase,
  imageUrl: z.string().default(""),
  statNum: z.string().default("+142%"),
  statSub: z.string().default("有效触达提升"),
  cueFrames: z.array(z.number()).optional(),
  hollowMode: z.boolean().default(false),
});
export const VG13ImageStatBadge: React.FC<z.infer<typeof VG13ImageStatBadgeSchema>> = ({
  theme, transparentBg, imageUrl, statNum, statSub, cueFrames, hollowMode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 14)), fps, config: { damping: 11, stiffness: 150 } });
  if (hollowMode) {
    return (
      <HollowCutoutStage t={t} maskId="a106-hollow-mask" holes={[{ x: 72, y: 460, width: 936, height: 580 }]}>
        <div style={{ position: "absolute", left: 72, top: 460, width: 936, height: 580, borderRadius: t.radiusCard, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
          <div style={{ position: "absolute", top: -28, right: -16, padding: "24px 36px", borderRadius: t.radiusCard, backgroundColor: t.accent, color: vgFg(t), boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: `scale(${p}) rotate(3deg)` }}>
            <div style={{ fontSize: 58, fontWeight: 900, fontFamily: FONT_MONO, lineHeight: 1 }}>{statNum}</div>
            <div style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>{statSub}</div>
          </div>
        </div>
      </HollowCutoutStage>
    );
  }
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "relative", width: 936, height: 580 }}>
        <div style={{ ...vgBox(t), height: "100%" }}><VGPhoto imageUrl={imageUrl} variant="after" t={t} /></div>
        <div style={{ position: "absolute", top: -28, right: -16, padding: "24px 36px", borderRadius: t.radiusCard, backgroundColor: t.accent, color: vgFg(t), boxShadow: "0 20px 50px rgba(0,0,0,0.5)", transform: `scale(${p}) rotate(3deg)` }}>
          <div style={{ fontSize: 58, fontWeight: 900, fontFamily: FONT_MONO, lineHeight: 1 }}>{statNum}</div>
          <div style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>{statSub}</div>
        </div>
      </div>
    </VGStage>
  );
};

// A107 (VG22): Nivo 转化漏斗图 (Funnel)
export const VG22NivoFunnelConvertSchema = z.object({
  ...vgBase,
  title: z.string().default("客户转化漏斗模型"),
  badge: z.string().default("NIVO · FUNNEL"),
  stages: z.array(z.object({
    label: z.string(),
    widthRatio: z.number().min(0.2).max(1),
  })).default([
    { label: "同城曝光 10,000", widthRatio: 1 },
    { label: "进店/咨询 2,400", widthRatio: 0.78 },
    { label: "首次成交 860", widthRatio: 0.58 },
    { label: "复购会员 420", widthRatio: 0.41 },
  ]),

  cueFrames: z.array(z.number()).optional(),
});
export const VG22NivoFunnelConvert: React.FC<z.infer<typeof VG22NivoFunnelConvertSchema>> = ({
  theme, transparentBg, title, badge, stages,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const palette = t.chart;
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "36px 32px", display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          {stages.map((s, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? (i * 10))), fps, config: { damping: 14 } });
            const w = Math.round(780 * s.widthRatio);
            return (
              <div key={i} style={{ width: w * p, height: 86, borderRadius: t.radiusInner, backgroundColor: palette[i % palette.length], display: "flex", alignItems: "center", justifyContent: "center", color: "#FFFFFF", fontSize: 30, fontWeight: 900, opacity: p, whiteSpace: "nowrap", overflow: "hidden" }}>
                {s.label}
              </div>
            );
          })}
        </div>
      </div>
    </VGStage>
  );
};

// A108 (VG31): Nivo 分组对比柱图 (GroupedBar)
export const VG31NivoGroupedBarSchema = z.object({
  ...vgBase,
  title: z.string().default("季度人效分组柱图"),
  badge: z.string().default("NIVO · GROUPED BAR"),
  legendA: z.string().default("优化前"),
  legendB: z.string().default("SOP后"),
  data: z.array(z.object({
    label: z.string(),
    a: z.number().min(0).max(100),
    b: z.number().min(0).max(100),
  })).default([
    { label: "Q1", a: 38, b: 64 },
    { label: "Q2", a: 42, b: 78 },
    { label: "Q3", a: 45, b: 86 },
    { label: "Q4", a: 48, b: 94 },
  ]),

  cueFrames: z.array(z.number()).optional(),
});
export const VG31NivoGroupedBar: React.FC<z.infer<typeof VG31NivoGroupedBarSchema>> = ({
  theme, transparentBg, title, badge, legendA, legendB, data,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const maxVal = Math.max(...data.flatMap((d) => [d.a, d.b]), 1);
  const maxBarH = 290;
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "28px 40px 34px", display: "flex", flexDirection: "column", justifyContent: "space-between", height: 540 }}>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 28, fontSize: 24, fontWeight: 900, color: t.ink }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 18, height: 18, borderRadius: t.radiusTag, backgroundColor: t.accent, display: "inline-block" }} />
              {legendA}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 18, height: 18, borderRadius: t.radiusTag, backgroundColor: t.danger, display: "inline-block" }} />
              {legendB}
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end", flex: 1 }}>
            {data.map((d, i) => {
              const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? (i * 8))), fps, config: { damping: 14 } });
              const hA = Math.round((d.a / maxVal) * maxBarH * p);
              const hB = Math.round((d.b / maxVal) * maxBarH * p);
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                  <div style={{ display: "flex", alignItems: "flex-end", gap: 16, height: maxBarH + 46 }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 22, fontWeight: 900, fontFamily: FONT_MONO, color: t.accent, opacity: p }}>{d.a}</span>
                      <div style={{ width: 58, height: hA, borderRadius: t.radiusInner, backgroundColor: t.accent }} />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 22, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, opacity: p }}>{d.b}</span>
                      <div style={{ width: 58, height: hB, borderRadius: t.radiusInner, backgroundColor: t.danger }} />
                    </div>
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 900, fontFamily: FONT_MONO, color: t.ink }}>{d.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </VGStage>
  );
};

// A109 (VG33): Nivo 双向蝴蝶对比柱图 (DivergingBar)
export const VG33NivoDivergingBarSchema = z.object({
  ...vgBase,
  title: z.string().default("正负收益双向蝴蝶图"),
  badge: z.string().default("NIVO · DIVERGING"),
  negLabel: z.string().default("隐性损耗"),
  posLabel: z.string().default("规范收益"),
  rows: z.array(z.object({
    label: z.string(),
    neg: z.number().min(0).max(100),
    pos: z.number().min(0).max(100),
  })).default([
    { label: "获客", neg: 32, pos: 78 },
    { label: "人效", neg: 48, pos: 84 },
    { label: "毛利", neg: 26, pos: 72 },
    { label: "合规", neg: 58, pos: 92 },
  ]),

  cueFrames: z.array(z.number()).optional(),
});
export const VG33NivoDivergingBar: React.FC<z.infer<typeof VG33NivoDivergingBarSchema>> = ({
  theme, transparentBg, title, badge, negLabel, posLabel, rows,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const maxSide = Math.max(...rows.flatMap((r) => [r.neg, r.pos]), 1);
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <VGTitle title={title} badge={badge} t={t} />
        <div style={{ ...vgBox(t), padding: "28px 36px 36px", display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, fontWeight: 800 }}>
            <span style={{ color: t.danger }}>{negLabel}</span>
            <span style={{ color: t.success }}>{posLabel}</span>
          </div>
          {rows.map((r, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? (i * 8))), fps, config: { damping: 14 } });
            const negPct = (r.neg / maxSide) * 88 * p;
            const posPct = (r.pos / maxSide) * 88 * p;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ flex: 1, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 20, fontWeight: 900, fontFamily: FONT_MONO, color: t.danger, opacity: p }}>{r.neg}</span>
                  <div style={{ width: `${negPct}%`, height: 48, borderRadius: `${t.radiusInner}px 0 0 ${t.radiusInner}px`, backgroundColor: t.danger }} />
                </div>
                <div style={{ width: 96, textAlign: "center", fontSize: 26, fontWeight: 900, color: t.ink }}>{r.label}</div>
                <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: `${posPct}%`, height: 48, borderRadius: `0 ${t.radiusInner}px ${t.radiusInner}px 0`, backgroundColor: t.success }} />
                  <span style={{ fontSize: 20, fontWeight: 900, fontFamily: FONT_MONO, color: t.success, opacity: p }}>{r.pos}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </VGStage>
  );
};

// A110 (VG74): 企业三层金字塔
export const VG74PyramidLayersSchema = z.object({
  ...vgBase,
  baseLayer: z.string().default("合规底盘"),
  midLayer: z.string().default("企业 SOP"),
  topLayer: z.string().default("品牌"),

  cueFrames: z.array(z.number()).optional(),
});
export const VG74PyramidLayers: React.FC<z.infer<typeof VG74PyramidLayersSchema>> = ({
  theme, transparentBg, baseLayer, midLayer, topLayer,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p1 = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 0)), fps });
  const p2 = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 12)), fps });
  const p3 = spring({ frame: Math.max(0, frame - (cueFrames?.[2] ?? 24)), fps });
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <svg width="700" height="530" viewBox="80 35 660 500" style={{ overflow: "visible" }}>
        <polygon points="100,520 720,520 620,370 200,370" fill={t.success} opacity={p1} />
        <text x="410" y="460" textAnchor="middle" fill="#FFFFFF" fontSize="38" fontWeight="900" opacity={p1}>{baseLayer}</text>
        <polygon points="210,355 610,355 510,205 310,205" fill={t.accentSecondary} opacity={p2} />
        <text x="410" y="295" textAnchor="middle" fill="#FFFFFF" fontSize="38" fontWeight="900" opacity={p2}>{midLayer}</text>
        <polygon points="300,190 520,190 410,45" fill={t.accent} opacity={p3} />
        <text x="410" y="152" textAnchor="middle" fill="#FFFFFF" fontSize="34" fontWeight="900" opacity={p3}>{topLayer}</text>
      </svg>
    </VGStage>
  );
};
