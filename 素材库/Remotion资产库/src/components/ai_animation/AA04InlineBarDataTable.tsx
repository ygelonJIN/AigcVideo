import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES, ThemeIdSchema } from "../../themes/tokens";
import { StageShell, clamp } from "./_shared";

export const AA04InlineBarDataTableSchema = z.object({
  theme: ThemeIdSchema.default("apple_dark"),
  transparentBg: z.boolean().default(true),
  header: z.string().default("五维商业化能力评估"),
  subHeader: z.string().default("INLINE BAR BENCHMARK · 满格100分"),
  rows: z
    .array(
      z.object({
        name: z.string(),
        score: z.number(),
        tag: z.string(),
        highlight: z.boolean(),
      })
    )
    .default([
      { name: "企业全包合规架构", score: 96, tag: "TOP 1", highlight: true },
      { name: "标准化线索转化", score: 89, tag: "HIGH", highlight: false },
      { name: "自动化交付流水线", score: 84, tag: "HIGH", highlight: false },
      { name: "品牌溢价与信任背书", score: 92, tag: "CORE", highlight: true },
      { name: "传统个人作坊接单", score: 34, tag: "LOW", highlight: false },
    ]),
});

export type AA04InlineBarDataTableProps = z.infer<typeof AA04InlineBarDataTableSchema>;

export const AA04InlineBarDataTable: React.FC<AA04InlineBarDataTableProps> = ({
  theme,
  transparentBg,
  header,
  subHeader,
  rows,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const titleSp = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });

  return (
    <StageShell theme={theme} transparentBg={transparentBg} grid>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 64px",
        }}
      >
        <div
          style={{
            marginBottom: 42,
            opacity: titleSp,
            transform: `translateY(${interpolate(titleSp, [0, 1], [30, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.18em",
              color: t.accentSecondary,
              marginBottom: 12,
            }}
          >
            {subHeader}
          </div>
          <div
            style={{
              fontSize: 54,
              fontWeight: 900,
              color: "#F8FAFC", textShadow: "0 4px 18px rgba(0, 0, 0, 0.85)",
            }}
          >
            {header}
          </div>
        </div>

        <div
          style={{
            borderRadius: t.radiusCard,
            background: t.surface,
            border: `2px solid ${t.borderStrong}`,
            padding: "30px 36px",
            display: "flex",
            flexDirection: "column",
            gap: 22,
            boxShadow: "0 32px 80px rgba(0,0,0,0.42)",
          }}
        >
          {rows.map((row, idx) => {
            const start = 10 + idx * 10;
            const rowSp = spring({
              frame: frame - start,
              fps,
              config: { damping: 15, stiffness: 145 },
            });
            const barPct = interpolate(frame, [start + 8, start + 28], [0, row.score], clamp);
            const isLow = row.score < 50;

            return (
              <div
                key={idx}
                style={{
                  borderRadius: t.radiusCard,
                  padding: "26px 28px",
                  background: row.highlight ? t.surfaceSub : "transparent",
                  border: `1.5px solid ${row.highlight ? t.accent : t.border}`,
                  opacity: rowSp,
                  transform: `translateX(${interpolate(rowSp, [0, 1], [-48, 0])}px)`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 16,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                    <span
                      style={{
                        fontFamily: FONT_MONO,
                        fontSize: 18,
                        fontWeight: 800,
                        padding: "5px 14px",
                        borderRadius: 8,
                        background: isLow ? t.danger : row.highlight ? t.accent : t.surfaceSub,
                        color: isLow || row.highlight ? "#FFFFFF" : t.inkMuted,
                      }}
                    >
                      {row.tag}
                    </span>
                    <span style={{ fontSize: 32, fontWeight: 800, color: t.ink }}>{row.name}</span>
                  </div>
                  <span
                    style={{
                      fontFamily: FONT_MONO,
                      fontSize: 38,
                      fontWeight: 900,
                      color: isLow ? t.danger : row.highlight ? t.accent : t.ink,
                    }}
                  >
                    {Math.round(barPct)}
                  </span>
                </div>

                <div
                  style={{
                    height: 16,
                    borderRadius: t.radiusPill,
                    background: t.gridColor,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${barPct}%`,
                      height: "100%",
                      borderRadius: t.radiusPill,
                      background: isLow
                        ? t.danger
                        : `linear-gradient(90deg, ${t.accent}, ${t.accentSecondary})`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </StageShell>
  );
};
