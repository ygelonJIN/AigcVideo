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
  NOISE_DATA_URI,
  THEMES,
  ThemeIdSchema,
} from "../../themes/tokens";

const FONT_SERIF =
  "'Songti SC', 'STSong', 'Noto Serif SC', 'Source Han Serif SC', serif";

const CameraSchema = z
  .object({
    motion: z.string().optional(),
    intensity: z.number().optional(),
    perspective: z.number().optional(),
    origin: z.string().optional(),
    focus: z
      .object({
        x: z.number().optional(),
        y: z.number().optional(),
        scale: z.number().optional(),
      })
      .optional(),
  })
  .optional();

/** 生成顶部/底部轻微撕边多边形 clip-path */
function tornPolygon(teeth = 26, depthPct = 1.6, top = true, bottom = true): string {
  const pts: string[] = [];
  if (top) {
    for (let i = 0; i <= teeth; i++) {
      const x = (i / teeth) * 100;
      const wave = ((i * 37) % 10) / 10;
      const y = i % 2 === 0 ? 0 : wave * depthPct + 0.3;
      pts.push(`${x.toFixed(1)}% ${y.toFixed(2)}%`);
    }
  } else {
    pts.push("0% 0%", "100% 0%");
  }
  if (bottom) {
    for (let i = teeth; i >= 0; i--) {
      const x = (i / teeth) * 100;
      const wave = ((i * 53 + 7) % 10) / 10;
      const y = 100 - (i % 2 === 0 ? 0 : wave * depthPct + 0.3);
      pts.push(`${x.toFixed(1)}% ${y.toFixed(2)}%`);
    }
  } else {
    pts.push("100% 100%", "0% 100%");
  }
  return `polygon(${pts.join(", ")})`;
}

const TORN_CARD = tornPolygon(24, 1.5, false, true);
const TORN_STRIP = tornPolygon(32, 4.2, true, true);

/** 可选底色壳（transparentBg=true 时纯透明，专叠压暗 B-roll 或压暗全屏真人） */
const EDStage: React.FC<{
  theme: "laochen" | "jack";
  transparentBg: boolean;
  children: React.ReactNode;
}> = ({ theme, transparentBg, children }) => {
  const t = THEMES[theme];
  return (
    <AbsoluteFill
      style={{
        background: transparentBg ? "transparent" : t.bgFull,
        fontFamily: FONT_DISPLAY,
        overflow: "hidden",
      }}
    >
      {!transparentBg && (
        <AbsoluteFill
          style={{
            backgroundImage: NOISE_DATA_URI,
            opacity: 0.04,
            pointerEvents: "none",
          }}
        />
      )}
      {children}
    </AbsoluteFill>
  );
};

// ============================================================================
// A162: 奶油撕边两栏「先空后填」对比卡
// ============================================================================
export const EDPaperTwoColFillSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  eyebrow: z.string().default("形式合规 vs 实质违规"),
  title: z.string().default("同样一份合同，"),
  titleHighlight: z.string().default("差在哪里？"),
  leftIndex: z.string().default("01"),
  leftTag: z.string().default("表面材料"),
  leftLine1: z.string().default("合同备案齐全"),
  leftLine2: z.string().default("系统查得到记录"),
  leftHighlight: z.string().default("查得到记录"),
  rightIndex: z.string().default("02"),
  rightTag: z.string().default("实际经营"),
  rightLine1: z.string().default("人没到岗干活"),
  rightLine2: z.string().default("一比对就穿帮"),
  rightHighlight: z.string().default("一比对就穿帮"),
  footerNote: z.string().default("监管认的是真实业务，不是一摞纸面材料"),
  cueFrames: z.array(z.number()).optional(),
  camera: CameraSchema,
});

const PaperColumnCard: React.FC<{
  theme: "laochen" | "jack";
  index: string;
  tag: string;
  line1: string;
  line2: string;
  tone: "accent" | "danger";
  tiltDeg: number;
  fillProgress: number;
  brushProgress: number;
}> = ({
  theme,
  index,
  tag,
  line1,
  line2,
  tone,
  tiltDeg,
  fillProgress,
  brushProgress,
}) => {
  const t = THEMES[theme];
  const barColor = tone === "danger" ? t.danger : t.accent;
  const brushColor = tone === "danger" ? t.dangerSoft : t.highlight;
  const useLightBrush = tone !== "danger" && theme === "laochen";
  const textFillY = interpolate(fillProgress, [0, 1], [18, 0]);

  return (
    <div
      style={{
        flex: 1,
        position: "relative",
        transform: `rotate(${tiltDeg}deg)`,
        filter: "drop-shadow(0 24px 38px rgba(0, 0, 0, 0.44))",
      }}
    >
      <div
        style={{
          position: "relative",
          backgroundColor: t.paper,
          color: t.paperInk,
          minHeight: 410,
          padding: "0 30px 56px",
          clipPath: TORN_CARD,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* 顶部彩条 */}
        <div
          style={{
            marginLeft: -30,
            marginRight: -30,
            height: 10,
            backgroundColor: barColor,
          }}
        />
        {/* 纸张微噪点 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: NOISE_DATA_URI,
            opacity: 0.045,
            pointerEvents: "none",
          }}
        />
        {/* 序号 + 标签 */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 14,
            paddingTop: 28,
            paddingBottom: 18,
            borderBottom: "2px solid rgba(0, 0, 0, 0.12)",
            position: "relative",
          }}
        >
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 32,
              fontWeight: 900,
              color: barColor,
            }}
          >
            {index}
          </span>
          <span
            style={{
              fontSize: 30,
              fontWeight: 900,
              color: barColor,
              letterSpacing: "0.02em",
            }}
          >
            {tag}
          </span>
        </div>

        {/* 内容区：先显示占位横线，cueFrame 触发后填入正文 + 荧光笔 */}
        <div
          style={{
            flex: 1,
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            paddingTop: 30,
            gap: 24,
          }}
        >
          {/* 空状态占位骨架 */}
          <div
            style={{
              position: "absolute",
              inset: "44px 12px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 22,
              opacity: interpolate(fillProgress, [0, 0.35], [1, 0], {
                extrapolateRight: "clamp",
              }),
            }}
          >
            <div
              style={{
                height: 16,
                width: "76%",
                borderRadius: 4,
                backgroundColor: "rgba(0, 0, 0, 0.08)",
              }}
            />
            <div
              style={{
                height: 16,
                width: "92%",
                borderRadius: 4,
                backgroundColor: "rgba(0, 0, 0, 0.06)",
              }}
            />
            <div
              style={{
                height: 16,
                width: "60%",
                borderRadius: 4,
                backgroundColor: "rgba(0, 0, 0, 0.05)",
              }}
            />
          </div>

          {/* 填入内容 */}
          <div
            style={{
              opacity: fillProgress,
              transform: `translateY(${textFillY}px)`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 22,
              textAlign: "center",
              width: "100%",
            }}
          >
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 44,
                fontWeight: 900,
                lineHeight: 1.25,
                color: t.paperInk,
              }}
            >
              {line1}
            </div>
            <div
              style={{
                position: "relative",
                display: "inline-block",
                padding: "8px 14px",
              }}
            >
              {/* 荧光笔刷 */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 4,
                  top: 8,
                  backgroundColor: useLightBrush
                    ? t.highlight
                    : tone === "danger"
                      ? t.danger
                      : brushColor,
                  opacity: tone === "danger" ? 0.24 : 0.88,
                  transformOrigin: "left center",
                  transform: `scaleX(${brushProgress}) rotate(-1deg)`,
                  borderRadius: 4,
                }}
              />
              <span
                style={{
                  position: "relative",
                  fontFamily: FONT_SERIF,
                  fontSize: 40,
                  fontWeight: 900,
                  lineHeight: 1.2,
                  color:
                    !useLightBrush && tone !== "danger" && theme === "jack"
                      ? t.paperInk
                      : t.paperInk,
                }}
              >
                {line2}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const EDPaperTwoColFill: React.FC<
  z.infer<typeof EDPaperTwoColFillSchema>
> = ({
  theme,
  transparentBg,
  eyebrow,
  title,
  titleHighlight,
  leftIndex,
  leftTag,
  leftLine1,
  leftLine2,
  rightIndex,
  rightTag,
  rightLine1,
  rightLine2,
  footerNote,
  cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  const c1 = cueFrames?.[0] ?? 18;
  const c2 = cueFrames?.[1] ?? 54;

  const leftFill = spring({
    frame: Math.max(0, frame - c1),
    fps,
    config: { damping: 14, stiffness: 140 },
  });
  const leftBrush = interpolate(frame, [c1 + 8, c1 + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rightFill = spring({
    frame: Math.max(0, frame - c2),
    fps,
    config: { damping: 14, stiffness: 140 },
  });
  const rightBrush = interpolate(frame, [c2 + 8, c2 + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const footerIn = spring({
    frame: Math.max(0, frame - (c2 + 12)),
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  const headInk = transparentBg ? t.onVideo : t.ink;

  return (
    <EDStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 52,
          right: 52,
          top: 452,
          display: "flex",
          flexDirection: "column",
          gap: 36,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
        }}
      >
        {/* 标题区 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 6,
                height: 28,
                backgroundColor: t.highlight,
                borderRadius: 2,
              }}
            />
            <span
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: transparentBg
                  ? "rgba(255, 255, 255, 0.84)"
                  : t.inkSecondary,
                letterSpacing: "0.06em",
              }}
            >
              {eyebrow}
            </span>
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 62,
              fontWeight: 900,
              lineHeight: 1.18,
              color: headInk,
              textShadow: transparentBg
                ? "0 6px 26px rgba(0, 0, 0, 0.65)"
                : "none",
            }}
          >
            {title}
            <span style={{ color: t.highlight }}>{titleHighlight}</span>
          </div>
        </div>

        {/* 两张奶油撕边纸卡 */}
        <div
          style={{
            display: "flex",
            gap: 28,
            alignItems: "stretch",
            paddingTop: 10,
          }}
        >
          <PaperColumnCard
            theme={theme}
            index={leftIndex}
            tag={leftTag}
            line1={leftLine1}
            line2={leftLine2}
            tone="accent"
            tiltDeg={-1.4}
            fillProgress={leftFill}
            brushProgress={leftBrush}
          />
          <PaperColumnCard
            theme={theme}
            index={rightIndex}
            tag={rightTag}
            line1={rightLine1}
            line2={rightLine2}
            tone="danger"
            tiltDeg={1.2}
            fillProgress={rightFill}
            brushProgress={rightBrush}
          />
        </div>

        {/* 底部结论条 */}
        {footerNote && (
          <div
            style={{
              marginTop: 6,
              display: "flex",
              alignItems: "center",
              gap: 14,
              opacity: footerIn,
              transform: `translateY(${interpolate(footerIn, [0, 1], [14, 0])}px)`,
            }}
          >
            <div
              style={{
                width: 44,
                height: 3,
                backgroundColor: t.highlight,
              }}
            />
            <span
              style={{
                fontSize: 32,
                fontWeight: 800,
                color: headInk,
                textShadow: transparentBg
                  ? "0 4px 18px rgba(0, 0, 0, 0.65)"
                  : "none",
              }}
            >
              {footerNote}
            </span>
          </div>
        )}
      </div>
    </EDStage>
  );
};

// ============================================================================
// A163: 刻度尺数据换算卡（专治老陈算账）
// ============================================================================
export const EDScaleConvertCardSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  eyebrow: z.string().default("算一笔明白账"),
  headerLeft: z.string().default("餐饮店外卖抽成"),
  headerRight: z.string().default("实测口径"),
  fromValue: z.string().default("18%"),
  fromUnit: z.string().default("去年抽成"),
  toValue: z.string().default("23%"),
  toUnit: z.string().default("今年实际"),
  formula: z.string().default("年流水 600 万 × 多抽 5%"),
  result: z.string().default("≈ 少赚 30 万"),
  compareLabel: z.string().default("相当于白干了 2 个月"),
  cueFrames: z.array(z.number()).optional(),
  camera: CameraSchema,
});

export const EDScaleConvertCard: React.FC<
  z.infer<typeof EDScaleConvertCardSchema>
> = ({
  theme,
  transparentBg,
  eyebrow,
  headerLeft,
  headerRight,
  fromValue,
  fromUnit,
  toValue,
  toUnit,
  formula,
  result,
  compareLabel,
  cueFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const c1 = cueFrames?.[0] ?? 18;
  const c2 = cueFrames?.[1] ?? 48;
  const c3 = cueFrames?.[2] ?? 76;

  const cardIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const rulerW = interpolate(frame, [4, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const toIn = spring({
    frame: Math.max(0, frame - c1),
    fps,
    config: { damping: 13, stiffness: 140 },
  });
  const stripIn = spring({
    frame: Math.max(0, frame - c2),
    fps,
    config: { damping: 14, stiffness: 130 },
  });
  const brushW = interpolate(frame, [c2 + 8, c2 + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const cmpIn = spring({
    frame: Math.max(0, frame - c3),
    fps,
    config: { damping: 15, stiffness: 120 },
  });

  const ticks = Array.from({ length: 41 }, (_, i) => i);

  return (
    <EDStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 48,
          right: 48,
          top: 472,
          display: "flex",
          flexDirection: "column",
          gap: 28,
          opacity: cardIn,
          transform: `translateY(${interpolate(cardIn, [0, 1], [26, 0])}px)`,
        }}
      >
        {/* 顶部眉标 */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 6,
              height: 28,
              backgroundColor: t.highlight,
              borderRadius: 2,
            }}
          />
          <span
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 40,
              fontWeight: 900,
              color: transparentBg ? t.onVideo : t.ink,
              textShadow: transparentBg
                ? "0 4px 20px rgba(0, 0, 0, 0.65)"
                : "none",
            }}
          >
            {eyebrow}
          </span>
        </div>

        {/* 主面板 */}
        <div
          style={{
            position: "relative",
            backgroundColor: t.surface,
            borderRadius: t.radiusCard,
            border: `${t.borderWidth}px solid ${t.borderStrong}`,
            boxShadow: t.cardShadow,
            padding: "36px 40px 44px",
            display: "flex",
            flexDirection: "column",
            gap: 28,
          }}
        >
          {/* 表头 */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: 32,
                fontWeight: 900,
                color: t.highlight,
              }}
            >
              {headerLeft}
            </span>
            <span
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: t.inkSecondary,
                padding: "4px 14px",
                borderRadius: t.radiusTag,
                backgroundColor: t.surfaceSub,
              }}
            >
              {headerRight}
            </span>
          </div>

          {/* 刻度尺 */}
          <div
            style={{
              position: "relative",
              height: 36,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 0,
                height: 2,
                backgroundColor: t.borderStrong,
                transformOrigin: "left center",
                transform: `scaleX(${rulerW})`,
              }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                width: "100%",
                transformOrigin: "left center",
                clipPath: `inset(0 ${(1 - rulerW) * 100}% 0 0)`,
              }}
            >
              {ticks.map((i) => {
                const major = i % 5 === 0;
                return (
                  <div
                    key={i}
                    style={{
                      width: major ? 3 : 1.5,
                      height: major ? 28 : 14,
                      backgroundColor: major ? t.highlight : t.inkMuted,
                      opacity: major ? 0.95 : 0.45,
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* 大数字 → 箭头 → 换算结果 */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 0",
              gap: 18,
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 96,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: t.ink,
                }}
              >
                {fromValue}
              </span>
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: t.inkSecondary,
                }}
              >
                {fromUnit}
              </span>
            </div>

            {/* 箭头 */}
            <svg
              width="72"
              height="36"
              viewBox="0 0 72 36"
              style={{
                flexShrink: 0,
                opacity: toIn,
                transform: `translateX(${interpolate(toIn, [0, 1], [-14, 0])}px)`,
              }}
            >
              <line
                x1="2"
                y1="18"
                x2="62"
                y2="18"
                stroke={t.highlight}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <polyline
                points="48,6 64,18 48,30"
                fill="none"
                stroke={t.highlight}
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                opacity: toIn,
                transform: `translateY(${interpolate(toIn, [0, 1], [16, 0])}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 96,
                  fontWeight: 900,
                  lineHeight: 1,
                  color: t.highlight,
                }}
              >
                {toValue}
              </span>
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: t.inkSecondary,
                }}
              >
                {toUnit}
              </span>
            </div>
          </div>

          {/* 撕边纸条算式 */}
          <div
            style={{
              opacity: stripIn,
              transform: `rotate(-1.2deg) translateY(${interpolate(stripIn, [0, 1], [24, 0])}px)`,
              filter: "drop-shadow(0 14px 24px rgba(0, 0, 0, 0.36))",
              margin: "4px -10px 0",
            }}
          >
            <div
              style={{
                backgroundColor: t.paper,
                color: t.paperInk,
                clipPath: TORN_STRIP,
                padding: "32px 34px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
              }}
            >
              <span
                style={{
                  fontSize: 34,
                  fontWeight: 800,
                  color: t.paperInk,
                }}
              >
                {formula}
              </span>
              <div style={{ position: "relative", padding: "4px 14px" }}>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: 6,
                    bottom: 2,
                    backgroundColor: t.highlight,
                    opacity: theme === "jack" ? 0.25 : 0.9,
                    transformOrigin: "left center",
                    transform: `scaleX(${brushW})`,
                    borderRadius: 4,
                  }}
                />
                <span
                  style={{
                    position: "relative",
                    fontFamily: FONT_MONO,
                    fontSize: 48,
                    fontWeight: 900,
                    color: t.paperInk,
                    whiteSpace: "nowrap",
                  }}
                >
                  {result}
                </span>
              </div>
            </div>
          </div>

          {/* 底部补充体感对比 */}
          {compareLabel && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                opacity: cmpIn,
                transform: `translateY(${interpolate(cmpIn, [0, 1], [10, 0])}px)`,
              }}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  backgroundColor: t.danger,
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontSize: 30,
                  fontWeight: 800,
                  color: t.ink,
                }}
              >
                {compareLabel}
              </span>
            </div>
          )}
        </div>
      </div>
    </EDStage>
  );
};

// ============================================================================
// A164: 日历撕页时间线
// ============================================================================
const CalendarEventSchema = z.object({
  month: z.string(),
  day: z.string(),
  title: z.string(),
  detail: z.string(),
  stat: z.string().optional(),
  tone: z.enum(["accent", "danger"]).optional(),
});

export const EDCalendarFlipTimelineSchema = z.object({
  theme: ThemeIdSchema.default("laochen"),
  transparentBg: z.boolean().default(true),
  eyebrow: z.string().default("事件时间线"),
  yearLabel: z.string().default("2026 年"),
  events: z
    .array(CalendarEventSchema)
    .default([
      {
        month: "3月",
        day: "12",
        title: "刚评为示范企业",
        detail: "对外宣传账目规范、资质齐全",
        stat: "重点招牌",
        tone: "accent",
      },
      {
        month: "8月",
        day: "24",
        title: "平台预警异常流水",
        detail: "夜间进出账与发票严重倒挂",
        stat: "多头比对",
        tone: "danger",
      },
      {
        month: "12月",
        day: "20",
        title: "现场查封并通报",
        detail: "从挂牌到查封只隔了九个月",
        stat: "追责立案",
        tone: "danger",
      },
    ]),
  cueFrames: z.array(z.number()).optional(),
  camera: CameraSchema,
});

export const EDCalendarFlipTimeline: React.FC<
  z.infer<typeof EDCalendarFlipTimelineSchema>
> = ({ theme, transparentBg, eyebrow, yearLabel, events, cueFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  const cues =
    cueFrames && cueFrames.length > 0
      ? cueFrames
      : events.map((_, i) => i * 32);

  // 当前激活到第几页
  let activeIdx = 0;
  for (let i = 0; i < events.length; i++) {
    if (frame >= (cues[i] ?? i * 32)) activeIdx = i;
  }

  const current = events[activeIdx] ?? events[0];
  const switchFrame = cues[activeIdx] ?? activeIdx * 32;
  const flipSpring = spring({
    frame: Math.max(0, frame - switchFrame),
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  const isDanger = current.tone === "danger";
  const hdrColor = isDanger ? t.danger : t.accent;
  const headInk = transparentBg ? t.onVideo : t.ink;

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 120 },
  });

  return (
    <EDStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 56,
          right: 56,
          top: 470,
          display: "flex",
          flexDirection: "column",
          gap: 32,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
        }}
      >
        {/* 顶眉标 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 6,
                height: 28,
                backgroundColor: t.highlight,
                borderRadius: 2,
              }}
            />
            <span
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 40,
                fontWeight: 900,
                color: headInk,
                textShadow: transparentBg
                  ? "0 4px 18px rgba(0, 0, 0, 0.65)"
                  : "none",
              }}
            >
              {eyebrow}
            </span>
          </div>
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 28,
              fontWeight: 800,
              color: t.highlight,
              padding: "4px 16px",
              borderRadius: t.radiusTag,
              backgroundColor: transparentBg
                ? "rgba(0, 0, 0, 0.45)"
                : t.surfaceSub,
            }}
          >
            {yearLabel} · {activeIdx + 1}/{events.length}
          </span>
        </div>

        {/* 主体：左日历撕页 + 右事件详情 */}
        <div style={{ display: "flex", gap: 36, alignItems: "center" }}>
          {/* 左侧日历 */}
          <div
            style={{
              width: 280,
              flexShrink: 0,
              position: "relative",
              perspective: 1000,
            }}
          >
            {/* 底部叠纸阴影感 */}
            <div
              style={{
                position: "absolute",
                inset: "14px -8px -12px 8px",
                backgroundColor: t.paper,
                opacity: 0.45,
                borderRadius: 16,
                transform: "rotate(-3deg)",
              }}
            />
            {/* 当前日历页 */}
            <div
              key={activeIdx}
              style={{
                position: "relative",
                backgroundColor: t.paper,
                color: t.paperInk,
                borderRadius: 16,
                overflow: "hidden",
                boxShadow: "0 24px 48px rgba(0, 0, 0, 0.48)",
                transformOrigin: "top center",
                transform: `rotate(-2deg) rotateX(${interpolate(
                  flipSpring,
                  [0, 1],
                  [-38, 0]
                )}deg) translateY(${interpolate(flipSpring, [0, 1], [-18, 0])}px)`,
              }}
            >
              {/* 顶部色带 */}
              <div
                style={{
                  backgroundColor: hdrColor,
                  padding: "20px 0 18px",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  position: "relative",
                }}
              >
                <span
                  style={{
                    fontSize: 40,
                    fontWeight: 900,
                    color: "#FFFFFF",
                    letterSpacing: "0.06em",
                  }}
                >
                  {current.month}
                </span>
              </div>
              {/* 大日期数字 */}
              <div
                style={{
                  padding: "30px 0 38px",
                  textAlign: "center",
                  fontFamily: FONT_MONO,
                  fontSize: 132,
                  fontWeight: 900,
                  lineHeight: 0.95,
                  color: t.paperInk,
                }}
              >
                {current.day}
              </div>
            </div>
          </div>

          {/* 右侧事件卡 */}
          <div
            key={`ev-${activeIdx}`}
            style={{
              flex: 1,
              backgroundColor: t.surface,
              borderRadius: t.radiusCard,
              border: `${t.borderWidth}px solid ${
                isDanger ? t.danger : t.borderStrong
              }`,
              boxShadow: t.cardShadow,
              padding: "36px 34px",
              display: "flex",
              flexDirection: "column",
              gap: 18,
              opacity: flipSpring,
              transform: `translateX(${interpolate(flipSpring, [0, 1], [28, 0])}px)`,
            }}
          >
            {current.stat && (
              <div
                style={{
                  alignSelf: "flex-start",
                  padding: "6px 16px",
                  borderRadius: t.radiusTag,
                  backgroundColor: isDanger ? t.danger : t.accent,
                  color: t.onAccent,
                  fontSize: 24,
                  fontWeight: 900,
                  letterSpacing: "0.04em",
                }}
              >
                {current.stat}
              </div>
            )}
            <div
              style={{
                fontFamily: FONT_SERIF,
                fontSize: 48,
                fontWeight: 900,
                lineHeight: 1.2,
                color: t.ink,
              }}
            >
              {current.title}
            </div>
            <div
              style={{
                fontSize: 30,
                fontWeight: 600,
                lineHeight: 1.45,
                color: t.inkSecondary,
              }}
            >
              {current.detail}
            </div>
          </div>
        </div>

        {/* 底部已发生节点轨迹 */}
        <div
          style={{
            display: "flex",
            gap: 16,
            paddingTop: 14,
            borderTop: "1px solid rgba(255, 255, 255, 0.16)",
          }}
        >
          {events.map((ev, i) => {
            const passed = i <= activeIdx;
            const isCur = i === activeIdx;
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  padding: "14px 16px",
                  borderRadius: t.radiusInner,
                  backgroundColor: isCur
                    ? ev.tone === "danger"
                      ? t.dangerSoft
                      : t.accentSoft
                    : transparentBg
                      ? "rgba(0, 0, 0, 0.38)"
                      : t.surfaceSub,
                  border: `1.5px solid ${
                    isCur
                      ? ev.tone === "danger"
                        ? t.danger
                        : t.highlight
                      : "rgba(255, 255, 255, 0.10)"
                  }`,
                  opacity: passed ? 1 : 0.42,
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 22,
                    fontWeight: 900,
                    color: isCur ? t.highlight : t.inkSecondary,
                  }}
                >
                  {ev.month} {ev.day} 日
                </span>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: passed ? t.onVideo : t.inkMuted,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {ev.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </EDStage>
  );
};
