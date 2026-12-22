import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { THEMES, ThemeIdSchema, ThemeTokens } from "../../themes/tokens";

export const BaseTransitionSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  /** Studio 预览时显示 A镜→B镜 效果；正式导出透明覆盖层时传 false */
  showPreviewBg: z.boolean().default(true),
});

export type BaseTransitionProps = z.infer<typeof BaseTransitionSchema>;

export const PreviewSceneA: React.FC<{ t: ThemeTokens }> = ({ t }) => (
  <AbsoluteFill
    style={{
      background: t.bgFull,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: `"Lantinghei SC", "PingFang SC", sans-serif`,
    }}
  >
    <div
      style={{
        width: 520,
        height: 520,
        borderRadius: 999,
        border: `8px solid ${t.highlight}`,
        background: t.surfaceSub,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 58,
        fontWeight: 900,
        color: t.ink,
        boxShadow: t.cardShadow,
      }}
    >
      A 镜
    </div>
  </AbsoluteFill>
);

export const PreviewSceneB: React.FC<{ t: ThemeTokens }> = ({ t }) => (
  <AbsoluteFill
    style={{
      background: t.isDark
        ? t.surfaceDark
        : `linear-gradient(165deg, ${t.accentSoft} 0%, ${t.surface} 100%)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 64,
      fontFamily: `"Lantinghei SC", "PingFang SC", sans-serif`,
    }}
  >
    <div
      style={{
        width: "100%",
        padding: "64px 56px",
        borderRadius: t.radiusCard,
        background: t.paper,
        color: t.paperInk,
        boxShadow: t.cardShadow,
      }}
    >
      <div
        style={{
          display: "inline-block",
          background: t.danger,
          color: t.onAccent,
          fontSize: 30,
          fontWeight: 900,
          padding: "10px 22px",
          borderRadius: t.radiusTag,
          marginBottom: 28,
        }}
      >
        B 镜
      </div>
      <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.24 }}>
        下一镜头画面
      </div>
    </div>
  </AbsoluteFill>
);

/** TR03：06-3 柱帘快扫（Complex-Transitions 5 款之一，双皮肤自动切换 Token） */
export const TR03PillarSweep: React.FC<BaseTransitionProps> = ({ theme, showPreviewBg }) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cols = 6;
  const totalSec = durationInFrames / 30;
  const curSec = frame / 30;
  const showB = curSec >= totalSec * 0.52;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "transparent" }}>
      {showPreviewBg && (showB ? <PreviewSceneB t={t} /> : <PreviewSceneA t={t} />)}
      <AbsoluteFill style={{ display: "flex", flexDirection: "row" }}>
        {Array.from({ length: cols }).map((_, i) => {
          const delaySec = i * 0.042;
          const durSec = Math.max(0.35, totalSec - (cols - 1) * 0.042);
          const local = interpolate(curSec, [delaySec, delaySec + durSec], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const sy = interpolate(local, [0, 0.48, 0.56, 1], [0, 1, 1, 0], {
            easing: Easing.inOut(Easing.ease),
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: "100%",
                transformOrigin: local < 0.52 ? "bottom center" : "top center",
                transform: `scaleY(${sy})`,
                background: t.isDark
                  ? i % 2 === 0
                    ? t.bgCanvas
                    : t.surface
                  : i % 2 === 0
                  ? `linear-gradient(180deg, ${t.accent} 0%, ${t.accentSecondary} 56%, ${t.accentSoft} 100%)`
                  : `linear-gradient(180deg, ${t.accentSecondary} 0%, ${t.accentSoft} 100%)`,
                borderRight: t.isDark ? `1px solid ${t.border}` : `1px solid ${t.borderStrong}`,
              }}
            />
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
