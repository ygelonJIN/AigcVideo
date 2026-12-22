import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { THEMES } from "../../themes/tokens";
import {
  BaseTransitionProps,
  PreviewSceneA,
  PreviewSceneB,
} from "./FullPageTransitions";

const EASE_LUX = Easing.bezier(0.22, 1, 0.36, 1);
const EASE_INOUT = Easing.bezier(0.65, 0, 0.35, 1);

/**
 * CT01：演播室百叶幕（22 帧 · 财经频道级转场）
 * 8 根建筑感竖向百叶带高光棱线依次合拢成无缝幕墙，水平微光扫过后按波浪顺序打开。
 */
export const CT01BroadcastLouvers: React.FC<BaseTransitionProps> = ({
  theme,
  showPreviewBg,
}) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cols = 8;
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const showB = p >= 0.5;

  const scanY = interpolate(p, [0.36, 0.64], [-10, 110], {
    easing: EASE_INOUT,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scanAlpha = interpolate(p, [0.34, 0.48, 0.54, 0.66], [0, 0.9, 0.9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "transparent" }}>
      {showPreviewBg && (showB ? <PreviewSceneB t={t} /> : <PreviewSceneA t={t} />)}

      <AbsoluteFill style={{ display: "flex", flexDirection: "row" }}>
        {Array.from({ length: cols }).map((_, i) => {
          const wave = Math.abs(i - (cols - 1) / 2) / ((cols - 1) / 2);
          const enterDelay = wave * 0.16;
          const exitDelay = (1 - wave) * 0.14;

          const enter = interpolate(p, [enterDelay, enterDelay + 0.3], [0, 1], {
            easing: EASE_LUX,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const exit = interpolate(p, [0.56 + exitDelay, 0.86 + exitDelay], [0, 1], {
            easing: EASE_LUX,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          const sx = exit > 0 ? 1 - exit : enter;

          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: "100%",
                marginLeft: i === 0 ? 0 : -1,
                transform: `scaleX(${sx})`,
                transformOrigin: i < cols / 2 ? "left center" : "right center",
                background: t.isDark
                  ? i % 2 === 0
                    ? t.bgCanvas
                    : t.surfaceDark
                  : i % 2 === 0
                  ? `linear-gradient(180deg, ${t.surface} 0%, ${t.accentSoft} 55%, ${t.surface} 100%)`
                  : `linear-gradient(180deg, ${t.accentSoft} 0%, ${t.borderStrong} 55%, ${t.accentSoft} 100%)`,
                borderRight: t.isDark
                  ? "1px solid rgba(255, 255, 255, 0.10)"
                  : `1px solid ${t.borderStrong}`,
                borderLeft: t.isDark
                  ? "1px solid rgba(255, 255, 255, 0.05)"
                  : `1px solid ${t.border}`,
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 8,
                  background: i % 2 === 0 ? (t.isDark ? t.highlight : t.accent) : t.accentSecondary,
                }}
              />
              {!t.isDark && (
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: "24%",
                    opacity: 0.28,
                    background: `linear-gradient(0deg, ${t.accentGlow} 0%, transparent 100%)`,
                  }}
                />
              )}
            </div>
          );
        })}
      </AbsoluteFill>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${scanY}%`,
          height: 5,
          opacity: scanAlpha,
          background: t.isDark
            ? t.highlight
            : `linear-gradient(90deg, transparent 0%, ${t.highlight} 50%, transparent 100%)`,
          boxShadow: t.isDark
            ? "none"
            : `0 0 36px ${t.accentGlow}, 0 0 14px ${t.highlight}`,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * CT02：瑞士网格错落（24 帧 · 国际主义排版转场）
 * 4×2 建筑比例面板错峰落位拼接成完整幕墙，细线刻度闪过后干净升起揭开 B 镜。
 */
export const CT02SwissGridMosaic: React.FC<BaseTransitionProps> = ({
  theme,
  showPreviewBg,
}) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cols = 4;
  const rows = 2;
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const showB = p >= 0.5;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "transparent" }}>
      {showPreviewBg && (showB ? <PreviewSceneB t={t} /> : <PreviewSceneA t={t} />)}

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
      >
        {Array.from({ length: cols * rows }).map((_, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const delay = c * 0.045 + (r === 1 ? 0.055 : 0);
          const enter = interpolate(p, [delay, delay + 0.28], [0, 1], {
            easing: EASE_LUX,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const exit = interpolate(p, [0.56 + delay, 0.84 + delay], [0, 1], {
            easing: EASE_LUX,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const ty =
            exit > 0
              ? interpolate(exit, [0, 1], [0, r === 0 ? -105 : 105])
              : interpolate(enter, [0, 1], [r === 0 ? -105 : 105, 0]);
          const isAccent = (r === 0 && c === 1) || (r === 1 && c === 2);

          return (
            <div
              key={i}
              style={{
                margin: -1,
                transform: `translate3d(0, ${ty}%, 0)`,
                background: t.isDark
                  ? isAccent
                    ? t.accent
                    : t.surfaceDark
                  : isAccent
                  ? `linear-gradient(160deg, ${t.accent} 0%, ${t.accentSecondary} 100%)`
                  : `linear-gradient(180deg, ${t.accentSoft} 0%, ${t.surface} 100%)`,
                border: t.isDark
                  ? "1px solid rgba(255, 255, 255, 0.09)"
                  : `1px solid ${t.borderStrong}`,
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  height: 6,
                  ...(r === 0 ? { bottom: 0 } : { top: 0 }),
                  background: t.isDark
                    ? isAccent
                      ? t.highlight
                      : "rgba(255,255,255,0.14)"
                    : isAccent
                    ? t.accentSecondary
                    : t.borderStrong,
                }}
              />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * CT03：斜向丝带墙（24 帧 · 速度感建筑级转场）
 * 6 条倾斜 -14° 的宽幅幕带错峰横贯封屏，主色与深底交替，顺势滑出揭示 B 镜。
 */
export const CT03DiagonalRibbonWall: React.FC<BaseTransitionProps> = ({
  theme,
  showPreviewBg,
}) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const count = 6;
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const showB = p >= 0.5;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "transparent" }}>
      {showPreviewBg && (showB ? <PreviewSceneB t={t} /> : <PreviewSceneA t={t} />)}

      <div
        style={{
          position: "absolute",
          top: "-25%",
          bottom: "-25%",
          left: "-25%",
          right: "-25%",
          display: "flex",
          flexDirection: "column",
          transform: "rotate(-14deg)",
        }}
      >
        {Array.from({ length: count }).map((_, i) => {
          const delay = i * 0.038;
          const enter = interpolate(p, [delay, delay + 0.28], [0, 1], {
            easing: EASE_LUX,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const exit = interpolate(p, [0.54 + delay, 0.81 + delay], [0, 1], {
            easing: EASE_LUX,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const tx =
            exit > 0 ? interpolate(exit, [0, 1], [0, 110]) : interpolate(enter, [0, 1], [-110, 0]);
          const isBrand = i === 2 || i === 3;

          return (
            <div
              key={i}
              style={{
                flex: 1,
                width: "100%",
                marginTop: i === 0 ? 0 : -2,
                transform: `translate3d(${tx}%, 0, 0)`,
                background: t.isDark
                  ? isBrand
                    ? t.accent
                    : i % 2 === 0
                    ? t.surfaceDark
                    : t.bgCanvas
                  : isBrand
                  ? `linear-gradient(90deg, ${t.accent} 0%, ${t.accentSecondary} 100%)`
                  : `linear-gradient(90deg, ${t.accentSoft} 0%, ${t.surface} 100%)`,
                borderTop: t.isDark
                  ? "1px solid rgba(255, 255, 255, 0.09)"
                  : `1px solid ${t.borderStrong}`,
                borderRight: `6px solid ${isBrand ? (t.isDark ? t.highlight : t.accentSecondary) : t.accent}`,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/**
 * CT07：建筑棋盘矩阵（26 帧 · 大尺度秩序感转场）
 * 3×4 大块哑光面板按中心向外波纹渐满，大气不零碎，再同向收缩露出 B 镜。
 */
export const CT07CornerCheckeredMatte: React.FC<BaseTransitionProps> = ({
  theme,
  showPreviewBg,
}) => {
  const t = THEMES[theme];
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const cols = 3;
  const rows = 4;
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const showB = p >= 0.5;

  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "transparent" }}>
      {showPreviewBg && (showB ? <PreviewSceneB t={t} /> : <PreviewSceneA t={t} />)}

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
        }}
      >
        {Array.from({ length: rows * cols }).map((_, i) => {
          const r = Math.floor(i / cols);
          const c = i % cols;
          const dist = Math.hypot(c - 1, r - 1.5) / 2.2;
          const enterDelay = dist * 0.18;
          const exitDelay = dist * 0.18;
          const enter = interpolate(p, [enterDelay, enterDelay + 0.28], [0, 1], {
            easing: EASE_LUX,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const exit = interpolate(p, [0.54 + exitDelay, 0.82 + exitDelay], [0, 1], {
            easing: EASE_LUX,
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const scale = exit > 0 ? 1 - exit : enter;
          const isKey = (r + c) % 3 === 0;

          return (
            <div
              key={i}
              style={{
                margin: -1,
                transform: `scale(${scale})`,
                background: t.isDark
                  ? isKey
                    ? t.accent
                    : t.surfaceDark
                  : isKey
                  ? `linear-gradient(135deg, ${t.accent} 0%, ${t.accentSecondary} 100%)`
                  : `linear-gradient(135deg, ${t.accentSoft} 0%, ${t.surface} 100%)`,
                border: t.isDark
                  ? "1px solid rgba(255, 255, 255, 0.09)"
                  : `1px solid ${t.borderStrong}`,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
