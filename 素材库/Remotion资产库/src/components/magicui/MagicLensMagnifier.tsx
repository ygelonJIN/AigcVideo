import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import {
  FONT_DISPLAY,
  FONT_MONO,
  THEMES,
  ThemeIdSchema,
} from "../../themes/tokens";

export const MagicLensMagnifierSchema = z.object({
  theme: ThemeIdSchema.default("jack_purple"),
  transparentBg: z.boolean().default(false),
  url: z.string().default("app.tradesail.io/customs-audit"),
  heading: z.string().default("光学放大镜 · 锁定关键提单数据"),
  rows: z
    .array(
      z.object({
        buyer: z.string(),
        containers: z.string(),
        contact: z.string(),
        highlight: z.boolean().default(false),
      })
    )
    .default([
      { buyer: "Gulf Steel Trading LLC", containers: "14 柜/年", contact: "Procurement Dir.", highlight: false },
      { buyer: "Al-Futtaim Industrial", containers: "38 柜/年", contact: "WA 已验通 ✓", highlight: true },
      { buyer: "Emirates Hardware Co.", containers: "9 柜/年", contact: "info@ 前台", highlight: false },
      { buyer: "Desert Pro Tools DMCC", containers: "22 柜/年", contact: "Head of Buying", highlight: false },
    ]),
});

export type MagicLensMagnifierProps = z.infer<typeof MagicLensMagnifierSchema>;

export const MagicLensMagnifier: React.FC<MagicLensMagnifierProps> = ({
  theme,
  transparentBg,
  url,
  heading,
  rows,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];

  const enter = spring({ frame, fps, config: { damping: 15, stiffness: 120 } });
  const exit = interpolate(
    frame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // 放大镜平滑轨迹：从左下方扫到核心高亮行（第 2 行右侧 WA 已验通）
  const moveP = spring({
    frame: frame - 14,
    fps,
    config: { damping: 20, stiffness: 55 },
  });
  const lensX = interpolate(moveP, [0, 1], [240, 685]);
  const lensY = interpolate(moveP, [0, 1], [430, 260]);
  const lensR = 135;
  const zoom = 1.65;

  const renderTable = (isZoomed: boolean) => (
    <div style={{ width: 920, height: 590, backgroundColor: t.surface, fontFamily: FONT_DISPLAY }}>
      {/* 浏览器顶栏 */}
      <div
        style={{
          height: 52,
          backgroundColor: t.surfaceSub,
          borderBottom: `1px solid ${t.border}`,
          padding: "0 20px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
        <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
        <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#27C93F" }} />
        <span
          style={{
            marginLeft: 14,
            fontFamily: FONT_MONO,
            fontSize: 18,
            color: t.inkMuted,
            fontWeight: 700,
          }}
        >
          {url}
        </span>
      </div>

      {/* 表格内容 */}
      <div style={{ padding: "28px 30px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.5fr 0.7fr 0.9fr",
            fontFamily: FONT_MONO,
            fontSize: 17,
            fontWeight: 800,
            color: t.inkMuted,
            padding: "0 18px",
          }}
        >
          <span>BUYER COMPANY</span>
          <span>VOLUME</span>
          <span>DECISION MAKER</span>
        </div>

        {rows.map((r, i) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: "1.5fr 0.7fr 0.9fr",
              alignItems: "center",
              padding: "24px 20px",
              borderRadius: t.radiusInner,
              backgroundColor: r.highlight
                ? isZoomed
                  ? `${t.accent}28`
                  : t.surfaceSub
                : t.surfaceSub,
              border: `2px solid ${r.highlight ? t.accent : t.border}`,
            }}
          >
            <span style={{ fontSize: 25, fontWeight: 900, color: t.ink }}>{r.buyer}</span>
            <span style={{ fontFamily: FONT_MONO, fontSize: 23, fontWeight: 900, color: t.accent }}>
              {r.containers}
            </span>
            <span
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: r.highlight ? t.success : t.inkMuted,
              }}
            >
              {r.contact}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        opacity: enter * exit,
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div
          style={{
            fontFamily: FONT_MONO,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "0.2em",
            color: t.accentSecondary,
            marginBottom: 12,
          }}
        >
          OPTICAL LENS // ZOOM INSPECT
        </div>
        <div style={{ fontSize: 50, fontWeight: 900, color: "#FFFFFF" }}>
          {heading}
        </div>
      </div>

      {/* 主容器 + 光学放大镜圆窗（MagicUI lens） */}
      <div
        style={{
          position: "relative",
          width: 920,
          height: 590,
          borderRadius: t.radiusCard,
          overflow: "hidden",
          border: `1.5px solid ${t.borderStrong}`,
          boxShadow: `0 36px 90px rgba(0,0,0,0.6)`,
          transform: `scale(${interpolate(enter, [0, 1], [0.9, 1])})`,
        }}
      >
        {/* 底层表格 */}
        {renderTable(false)}

        {/* 放大镜聚焦圆镜 */}
        <div
          style={{
            position: "absolute",
            left: lensX - lensR,
            top: lensY - lensR,
            width: lensR * 2,
            height: lensR * 2,
            borderRadius: "50%",
            overflow: "hidden",
            border: `4px solid ${t.accent}`,
            boxShadow: `0 24px 60px rgba(0,0,0,0.7), 0 0 40px ${t.accentGlow}, inset 0 0 24px rgba(255,255,255,0.28)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: lensR - lensX * zoom,
              top: lensR - lensY * zoom,
              transform: `scale(${zoom})`,
              transformOrigin: "0 0",
            }}
          >
            {renderTable(true)}
          </div>
          {/* 镜面弧形反光 */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.28) 0%, transparent 45%, rgba(0,0,0,0.18) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
