import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FONT_DISPLAY, FONT_MONO, ThemeTokens } from "../../themes/tokens";

/**
 * 暗色/浅色电影海报拼贴墙背景（参考红果/字节分析片标志性低饱和动态底墙）。
 * 100% 走 ThemeTokens，无任何写死色值，支持双皮肤自动切换。
 */
export const MosaicPosterWall: React.FC<{
  t: ThemeTokens;
  cols?: number;
  rows?: number;
  scrollSpeed?: number;
  dimOpacity?: number;
  tileLabels?: string[];
}> = ({ t, cols = 5, rows = 8, scrollSpeed = 0.35, dimOpacity = 0.72, tileLabels }) => {
  const frame = useCurrentFrame();
  const offsetY = (frame * scrollSpeed) % 210;
  const total = cols * rows;

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: t.bgCanvas }}>
      <div
        style={{
          position: "absolute",
          left: -36,
          right: -36,
          top: -210,
          bottom: -210,
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridAutoRows: "198px",
          gap: 14,
          transform: `translate3d(0, ${offsetY.toFixed(2)}px, 0)`,
          opacity: t.isDark ? 0.36 : 0.24,
        }}
      >
        {Array.from({ length: total + cols * 2 }).map((_, i) => {
          const isAccent = i % 7 === 0 || i % 11 === 0;
          const label = tileLabels?.[i % tileLabels.length];
          return (
            <div
              key={i}
              style={{
                borderRadius: 12,
                background: isAccent
                  ? `linear-gradient(155deg, ${t.accentSoft} 0%, ${t.surfaceSub} 100%)`
                  : `linear-gradient(160deg, ${t.surface} 0%, ${t.surfaceDark} 100%)`,
                border: `1px solid ${t.border}`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: 12,
                boxSizing: "border-box",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* 拟真人物/海报剪影色块 */}
              <div
                style={{
                  position: "absolute",
                  top: 22,
                  left: "50%",
                  width: 58,
                  height: 58,
                  borderRadius: "50%",
                  transform: "translateX(-50%)",
                  backgroundColor: isAccent ? t.accent : t.inkMuted,
                  opacity: t.isDark ? 0.16 : 0.12,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 86,
                  left: "50%",
                  width: 112,
                  height: 76,
                  borderRadius: "42% 42% 0 0",
                  transform: "translateX(-50%)",
                  backgroundColor: isAccent ? t.accentSecondary : t.inkMuted,
                  opacity: t.isDark ? 0.12 : 0.08,
                }}
              />
              {label && (
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    fontFamily: FONT_MONO,
                    color: t.inkMuted,
                    opacity: 0.72,
                    zIndex: 1,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {label}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 电影级径向聚光压暗，托出中部前景主卡 */}
      <AbsoluteFill
        style={{
          background: t.isDark
            ? `radial-gradient(ellipse 80% 56% at 50% 48%, rgba(0,0,0,${Math.max(0.18, dimOpacity - 0.35)}) 0%, rgba(0,0,0,${Math.min(0.92, dimOpacity + 0.18)}) 100%)`
            : `radial-gradient(ellipse 85% 62% at 50% 48%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.88) 100%)`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/** 左上斜切金属感章节徽章（如 "为什么自己做 / WHY BUILD IT"） */
export const SlantedChapterBadge: React.FC<{
  t: ThemeTokens;
  title: string;
  enSub: string;
  top?: number;
  left?: number;
  progress?: number;
}> = ({ t, title, enSub, top = 342, left = 40, progress = 1 }) => {
  const tx = interpolate(progress, [0, 1], [-80, 0]);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        zIndex: 16,
        opacity: progress,
        transform: `translate3d(${tx.toFixed(2)}px, 0, 0) skewX(-10deg)`,
        padding: "14px 34px 12px 26px",
        background: `linear-gradient(125deg, ${t.accent} 0%, ${t.surfaceDark} 100%)`,
        border: `2px solid ${t.borderStrong}`,
        boxShadow: `0 14px 32px rgba(0,0,0,0.36)`,
        borderRadius: 6,
      }}
    >
      <div style={{ transform: "skewX(10deg)", display: "flex", flexDirection: "column", gap: 2 }}>
        <div style={{ fontSize: 38, fontWeight: 900, color: t.onAccent, letterSpacing: 1.5, lineHeight: 1.1 }}>
          {title}
        </div>
        <div
          style={{
            fontSize: 15,
            fontWeight: 700,
            fontFamily: FONT_MONO,
            color: t.highlight,
            letterSpacing: 2.2,
            textTransform: "uppercase",
          }}
        >
          {enSub}
        </div>
      </div>
    </div>
  );
};

/** 玻璃质感胶囊/标签芯片 */
export const LsChip: React.FC<{
  t: ThemeTokens;
  text: string;
  active?: boolean;
  danger?: boolean;
}> = ({ t, text, active = false, danger = false }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      padding: "6px 16px",
      borderRadius: t.radiusTag,
      fontSize: 19,
      fontWeight: 800,
      fontFamily: FONT_MONO,
      letterSpacing: 1,
      backgroundColor: danger ? t.dangerSoft : active ? t.accent : t.surfaceSub,
      color: danger ? t.danger : active ? t.onAccent : t.inkSecondary,
      border: `1px solid ${danger ? t.danger : active ? t.accent : t.border}`,
    }}
  >
    {text}
  </span>
);
