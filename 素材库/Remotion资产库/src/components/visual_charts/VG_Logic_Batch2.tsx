import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { vgBase, vgBox, vgFg, VGStage, VGTitle } from "./VG_Shared";

// A124: 旧数字划掉缩放变为新数字
export const VGPriceSlashTransformSchema = z.object({
  ...vgBase,
  title: z.string().default("合规与系统落地成本对比"),
  oldValue: z.string().default("¥ 120,000"),
  newValue: z.string().default("¥ 29,800"),
  note: z.string().default("省去 75% 无效试错开销"),
});
export const VGPriceSlashTransform: React.FC<z.infer<typeof VGPriceSlashTransformSchema>> = ({
  theme, transparentBg, title, oldValue, newValue, note,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const slashW = interpolate(frame, [16, 32], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const newP = spring({ frame: Math.max(0, frame - 30), fps, config: { damping: 12, stiffness: 140 } });
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ ...vgBox(t), maxWidth: 740, margin: "0 auto", padding: "42px 36px", display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div style={{ fontSize: 32, fontWeight: 900, color: t.ink }}>{title}</div>
        <div style={{ position: "relative", fontSize: 60, fontWeight: 800, fontFamily: FONT_MONO, color: t.inkMuted }}>
          {oldValue}
          <div style={{ position: "absolute", left: 0, top: "50%", width: `${slashW}%`, height: 7, backgroundColor: t.danger, transform: "rotate(-6deg)" }} />
        </div>
        <div style={{ fontSize: 96, fontWeight: 900, fontFamily: FONT_MONO, color: t.accent, transform: `scale(${newP})`, lineHeight: 1 }}>
          {newValue}
        </div>
        <div style={{ padding: "12px 26px", borderRadius: t.radiusPill, backgroundColor: t.accentSoft, color: t.accent, fontSize: 26, fontWeight: 900 }}>
          {note}
        </div>
      </div>
    </VGStage>
  );
};

// A126: 中心主体向外辐射连线的关系网图谱
export const VGEntityRelationWebSchema = z.object({
  ...vgBase,
  centerLabel: z.string().default("一站式全包"),
  nodes: z.array(z.string()).default(["商业定位", "企业架构", "财税合规", "增长交付"]),

  cueFrames: z.array(z.number()).optional(),
});
export const VGEntityRelationWeb: React.FC<z.infer<typeof VGEntityRelationWebSchema>> = ({
  theme, transparentBg, centerLabel, nodes,

  cueFrames,}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const cx = 440;
  const cy = 240;
  const coords = [
    { x: 160, y: 80 },
    { x: 720, y: 80 },
    { x: 160, y: 400 },
    { x: 720, y: 400 },
  ];
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ ...vgBox(t), height: 480, position: "relative" }}>
        <svg width="936" height="480" style={{ position: "absolute", inset: 0 }}>
          {nodes.slice(0, 4).map((_, i) => {
            const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? (i * 8))), fps, config: { damping: 14, stiffness: 120 } });
            const pt = coords[i];
            return <line key={i} x1={cx} y1={cy} x2={interpolate(p, [0, 1], [cx, pt.x])} y2={interpolate(p, [0, 1], [cy, pt.y])} stroke={t.accent} strokeWidth="5" strokeDasharray="8 6" />;
          })}
        </svg>
        <div style={{ position: "absolute", left: cx - 105, top: cy - 52, width: 210, height: 104, borderRadius: t.radiusCard, backgroundColor: t.accent, color: vgFg(t), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 900, boxShadow: t.cardShadow }}>
          {centerLabel}
        </div>
        {nodes.slice(0, 4).map((nd, i) => {
          const p = spring({ frame: Math.max(0, frame - (cueFrames?.[i] ?? (8 + i * 8))), fps, config: { damping: 12, stiffness: 140 } });
          const pt = coords[i];
          return (
            <div key={i} style={{ position: "absolute", left: pt.x - 100, top: pt.y - 36, width: 200, height: 72, borderRadius: t.radiusInner, backgroundColor: t.surfaceDark, border: `2px solid ${t.accent}`, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 23, fontWeight: 800, transform: `scale(${p})` }}>
              {nd}
            </div>
          );
        })}
      </div>
    </VGStage>
  );
};

// A128: 5 节点全自动流水线进度条
export const VGPipelineStepBarSchema = z.object({
  ...vgBase,
  title: z.string().default("全包交付 5 步流水线"),
  steps: z.array(z.string()).default(["诊断", "架构", "合规", "上线", "增长"]),
});
export const VGPipelineStepBar: React.FC<z.infer<typeof VGPipelineStepBarSchema>> = ({
  theme, transparentBg, title, steps,
}) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const activeCount = Math.min(steps.length, Math.floor(frame / 14) + 1);
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <VGTitle title={title} badge="PIPELINE" t={t} />
        <div style={{ ...vgBox(t), padding: "38px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          {steps.slice(0, 5).map((st, i) => {
            const on = i < activeCount;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", backgroundColor: on ? t.accent : t.surfaceSub, color: on ? vgFg(t) : t.inkMuted, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 900, fontFamily: FONT_MONO, border: `3px solid ${on ? t.accent : t.borderStrong}` }}>
                  0{i + 1}
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: on ? t.ink : t.inkMuted }}>{st}</div>
              </div>
            );
          })}
        </div>
      </div>
    </VGStage>
  );
};

// A129: 工具/能力矩阵依次点亮
export const VGIconMatrixCheckSchema = z.object({
  ...vgBase,
  title: z.string().default("一站式全包交付能力矩阵"),
  items: z.array(z.string()).default(["工商注册", "财税合规", "合同风控", "股权架构", "品牌视觉", "获客增长"]),
});
export const VGIconMatrixCheck: React.FC<z.infer<typeof VGIconMatrixCheckSchema>> = ({
  theme, transparentBg, title, items,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  return (
    <VGStage theme={theme} transparentBg={transparentBg}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <VGTitle title={title} badge="MATRIX" t={t} />
        <div style={{ ...vgBox(t), padding: 28, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
          {items.slice(0, 6).map((it, i) => {
            const p = spring({ frame: Math.max(0, frame - i * 7), fps, config: { damping: 13, stiffness: 140 } });
            return (
              <div key={i} style={{ padding: "24px 16px", borderRadius: t.radiusInner, backgroundColor: t.surfaceDark, border: `2px solid ${t.accent}`, color: "#FFFFFF", textAlign: "center", transform: `scale(${p})` }}>
                <div style={{ fontSize: 20, fontFamily: FONT_MONO, color: t.highlight, fontWeight: 800 }}>0{i + 1}</div>
                <div style={{ fontSize: 25, fontWeight: 900, marginTop: 8 }}>{it}</div>
              </div>
            );
          })}
        </div>
      </div>
    </VGStage>
  );
};
