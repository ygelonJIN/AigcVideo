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

export const M03FileTreeSystemSchema = z.object({
  theme: ThemeIdSchema.default("jack_purple"),
  transparentBg: z.boolean().default(false),
  heading: z.string().default("交付给你一整套可落地的企业资产"),
  rootFolder: z.string().default("手艺人商业化全包交付/"),
  entries: z
    .array(
      z.object({
        depth: z.number().int().min(0).max(2),
        kind: z.enum(["folder", "file"]),
        name: z.string(),
        tag: z.string(),
      })
    )
    .default([
      { depth: 0, kind: "folder", name: "01_商业化变现/", tag: "定位+定价" },
      { depth: 1, kind: "file", name: "高客单产品矩阵.pdf", tag: "已交付" },
      { depth: 1, kind: "file", name: "短视频获客脚本库/", tag: "可复用" },
      { depth: 0, kind: "folder", name: "02_企业化搭建/", tag: "组织+流程" },
      { depth: 1, kind: "file", name: "SOP 交付标准手册.md", tag: "标准化" },
      { depth: 0, kind: "folder", name: "03_财税与法务合规/", tag: "安全兜底" },
      { depth: 1, kind: "file", name: "主体架构与合同范本.docx", tag: "合规过审" },
    ]),
});

export type M03FileTreeSystemProps = z.infer<typeof M03FileTreeSystemSchema>;

export const M03FileTreeSystem: React.FC<M03FileTreeSystemProps> = ({
  theme,
  transparentBg,
  heading,
  rootFolder,
  entries,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = THEMES[theme];

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const exit = interpolate(
    frame,
    [durationInFrames - 12, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  const highlightIdx = Math.min(entries.length - 1, Math.floor(Math.max(0, frame - 10) / 11));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: transparentBg ? "transparent" : t.bgCanvas,
        justifyContent: "center",
        alignItems: "center",
        fontFamily: FONT_DISPLAY,
        padding: "0 64px",
        opacity: enter * exit,
      }}
    >
      <div style={{ width: "100%" }}>
        <div
          style={{
            textAlign: "center",
            fontSize: 48,
            fontWeight: 900,
            color: "#FFFFFF",
            marginBottom: 38,
          }}
        >
          {heading}
        </div>

        {/* 文件树主窗口（MagicUI file-tree） */}
        <div
          style={{
            borderRadius: t.radiusCard,
            backgroundColor: t.surface,
            border: `2px solid ${t.borderStrong}`,
            boxShadow: `0 36px 90px rgba(0,0,0,0.6), 0 0 60px ${t.accentGlow}`,
            padding: "36px 38px",
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 900,
              color: t.accent,
              paddingBottom: 20,
              marginBottom: 20,
              borderBottom: `1px solid ${t.border}`,
            }}
          >
            ▾ {rootFolder}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {entries.map((e, i) => {
              const p = spring({
                frame: frame - (6 + i * 7),
                fps,
                config: { damping: 16, stiffness: 160 },
              });
              const isFocus = i === highlightIdx;
              return (
                <div
                  key={i}
                  style={{
                    marginLeft: e.depth * 42,
                    padding: "16px 22px",
                    borderRadius: t.radiusInner,
                    backgroundColor: isFocus ? `${t.accent}24` : t.surfaceSub,
                    border: `1.5px solid ${isFocus ? t.accent : t.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    opacity: p,
                    transform: `translateX(${interpolate(p, [0, 1], [-24, 0])}px)`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 24,
                        color: e.kind === "folder" ? t.accent : t.inkMuted,
                        fontWeight: 900,
                      }}
                    >
                      {e.kind === "folder" ? "📁" : "📄"}
                    </span>
                    <span
                      style={{
                        fontSize: 28,
                        fontWeight: e.kind === "folder" ? 900 : 700,
                        color: t.ink,
                      }}
                    >
                      {e.name}
                    </span>
                  </div>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 18,
                      fontWeight: 800,
                      color: isFocus ? "#FFFFFF" : t.accent,
                      backgroundColor: isFocus ? t.accent : `${t.accent}18`,
                      padding: "6px 14px",
                      borderRadius: t.radiusPill,
                    }}
                  >
                    {e.tag}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
