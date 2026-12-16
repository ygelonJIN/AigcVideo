import React from "react";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import {
  FTProBaseSchema,
  FTProBrush,
  FTProCard,
  FTProDarkPill,
  FTProMediaBox,
  FTProStage,
  FTProWindow,
  clamp01,
  mix,
  useCueProgress,
  useCueSpring,
} from "./FredTalkProKit";

/* ============================================================================
 * A142 · FTP04 (109-05-v2) · 三行重点与左向箭头逐行聚焦
 * ========================================================================== */
export const FTP04_LineFocusArrowSchema = z.object({
  ...FTProBaseSchema,
  windowTitle: z.string().default("交付三步铁律"),
  lines: z.array(z.string()).default(["主体与股权", "标准工艺SOP", "财税合规闭环"]),
});

export const FTP04_LineFocusArrow: React.FC<z.infer<typeof FTP04_LineFocusArrowSchema>> = ({
  theme,
  transparentBg,
  cueFrames,
  windowTitle,
  lines,
}) => {
  const t = THEMES[theme];
  const drop = useCueSpring(cueFrames, 0, 0, { damping: 16, stiffness: 120 });
  const row1 = useCueProgress(cueFrames, 1, 24, 14);
  const row2 = useCueProgress(cueFrames, 2, 52, 14);
  const arrowIn = useCueSpring(cueFrames, 0, 8, { damping: 14, stiffness: 150 });

  const activeStep = row1 + row2;
  const arrowY = 585 + activeStep * 145;

  return (
    <FTProStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 170,
          top: mix(300, 440, drop),
          opacity: drop,
        }}
      >
        <FTProWindow t={t} title={windowTitle} style={{ height: 600, backgroundColor: t.surfaceDark }}>
          <div
            style={{
              backgroundColor: t.surfaceDark,
              height: "100%",
              padding: "46px 48px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            {lines.slice(0, 3).map((line, i) => {
              const dist = Math.abs(activeStep - i);
              const isFocused = dist < 0.55;
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 84,
                    fontWeight: 900,
                    letterSpacing: 4,
                    color: isFocused ? t.highlight : "#FFFFFF",
                    opacity: mix(1, 0.42, clamp01(dist)),
                    transform: `translateX(${isFocused ? 14 : 0}px)`,
                  }}
                >
                  {line}
                </div>
              );
            })}
          </div>
        </FTProWindow>
      </div>

      <svg
        width={170}
        height={116}
        viewBox="0 0 280 180"
        style={{
          position: "absolute",
          left: mix(1080, 868, arrowIn),
          top: arrowY,
          opacity: arrowIn,
          filter: "drop-shadow(0 12px 24px rgba(0, 0, 0, 0.28))",
        }}
      >
        <path
          d="M 8 90 L 102 8 Q 112 0 118 12 L 118 44 L 244 44 Q 269 44 269 68 L 269 112 Q 269 136 244 136 L 118 136 L 118 168 Q 112 180 102 172 Z"
          fill={t.accent}
          stroke="#FFFFFF"
          strokeWidth={10}
        />
      </svg>
    </FTProStage>
  );
};

/* ============================================================================
 * A143 · FTP16 (L81-R005-v2) · 数字展开为分类分支
 * ========================================================================== */
export const FTP16_CountToBranchesSchema = z.object({
  ...FTProBaseSchema,
  pillText: z.string().default("一站式全包拆解"),
  bigCount: z.string().default("3大"),
  branches: z
    .array(z.object({ num: z.string(), label: z.string() }))
    .default([
      { num: "01", label: "商业模式与定价" },
      { num: "02", label: "组织SOP标准化" },
      { num: "03", label: "工商财税合规" },
    ]),
});

export const FTP16_CountToBranches: React.FC<z.infer<typeof FTP16_CountToBranchesSchema>> = ({
  theme,
  transparentBg,
  cueFrames,
  pillText,
  bigCount,
  branches,
}) => {
  const t = THEMES[theme];
  const pillIn = useCueSpring(cueFrames, 0, 0);
  const split = useCueSpring(cueFrames, 1, 24, { damping: 16, stiffness: 110 });
  const lineDraw = useCueProgress(cueFrames, 2, 34, 16);

  return (
    <FTProStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: mix(660, 440, split),
          textAlign: "center",
        }}
      >
        <FTProDarkPill t={t} text={pillText} progress={pillIn} style={{ fontSize: 40 }} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 72,
          top: 680,
          fontSize: 150,
          fontWeight: 900,
          fontFamily: FONT_MONO,
          color: t.highlight,
          textShadow: "0 10px 28px rgba(0, 0, 0, 0.45)",
          opacity: split,
          transform: `scale(${mix(0.6, 1, split)})`,
        }}
      >
        {bigCount}
      </div>

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {[610, 770, 930].map((ty, i) => (
          <path
            key={i}
            d={`M 320 770 C 390 770, 400 ${ty}, 450 ${ty}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={6}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - lineDraw}
            opacity={lineDraw}
          />
        ))}
      </svg>

      {branches.slice(0, 3).map((b, i) => {
        const y = 560 + i * 160;
        return (
          <FTProCard
            key={i}
            t={t}
            style={{
              position: "absolute",
              left: 460,
              right: 56,
              top: y,
              height: 112,
              padding: "0 28px",
              display: "flex",
              alignItems: "center",
              gap: 20,
              opacity: lineDraw,
              transform: `translateX(${mix(60, 0, lineDraw)}px)`,
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 28,
                fontWeight: 900,
                color: t.onAccent,
                backgroundColor: t.accent,
                padding: "8px 14px",
                borderRadius: t.radiusTag,
              }}
            >
              {b.num}
            </span>
            <span style={{ fontSize: 34, fontWeight: 900, color: t.ink }}>{b.label}</span>
          </FTProCard>
        );
      })}
    </FTProStage>
  );
};

/* ============================================================================
 * A144 · FTP34 (CAM01) · 左右换焦与浮起输入，停稳后三项刷出
 * ========================================================================== */
export const FTP34_CamFocusFloatInputSchema = z.object({
  ...FTProBaseSchema,
  windowTitle: z.string().default("企业化全包工作台"),
  inputQuery: z.string().default("帮我拆解餐饮主厨商业化三步清单"),
  threeItems: z.array(z.string()).default(["01 独立主体与股权", "02 菜品SOP与定价", "03 公私分账合规"]),
});

export const FTP34_CamFocusFloatInput: React.FC<z.infer<typeof FTP34_CamFocusFloatInputSchema>> = ({
  theme,
  transparentBg,
  cueFrames,
  windowTitle,
  inputQuery,
  threeItems,
}) => {
  const t = THEMES[theme];
  const enter = useCueSpring(cueFrames, 0, 0);
  const lift = useCueSpring(cueFrames, 1, 20, { damping: 16, stiffness: 110 });
  const brush = useCueProgress(cueFrames, 2, 48, 24);

  const camRotY = mix(8, -4, lift);
  const camScale = mix(0.95, 1.05, lift);

  return (
    <FTProStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 52,
          right: 52,
          top: 440,
          perspective: 1400,
          opacity: enter,
        }}
      >
        <div
          style={{
            transform: `rotateY(${camRotY}deg) rotateX(6deg) scale(${camScale})`,
            transformStyle: "preserve-3d",
          }}
        >
          <FTProWindow t={t} title={windowTitle} style={{ height: 640 }}>
            <div style={{ padding: 32, display: "flex", flexDirection: "column", gap: 22 }}>
              <div
                style={{
                  padding: "22px 26px",
                  borderRadius: t.radiusInner,
                  backgroundColor: t.surface,
                  border: `2px solid ${t.accent}`,
                  boxShadow: lift > 0.2 ? "0 24px 54px rgba(0, 0, 0, 0.2)" : "none",
                  transform: `translateZ(${lift * 40}px) scale(${mix(1, 1.04, lift)})`,
                  fontSize: 30,
                  fontWeight: 900,
                  color: t.ink,
                }}
              >
                {inputQuery}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 10 }}>
                {threeItems.slice(0, 3).map((item, i) => {
                  const p = clamp01((brush - i * 0.25) / 0.45);
                  return (
                    <div
                      key={i}
                      style={{
                        padding: "18px 22px",
                        borderRadius: t.radiusInner,
                        backgroundColor: t.surfaceSub,
                      }}
                    >
                      <FTProBrush t={t} text={item} progress={p} fontSize={32} />
                    </div>
                  );
                })}
              </div>
            </div>
          </FTProWindow>
        </div>
      </div>
    </FTProStage>
  );
};

/* ============================================================================
 * A145 · FTP35 (CAM02) · 作品到要点与说明，整组高亮刷出
 * ========================================================================== */
export const FTP35_CamWorkToBrushGroupSchema = z.object({
  ...FTProBaseSchema,
  workTitle: z.string().default("案例交付实录"),
  points: z
    .array(z.string())
    .default(["客单价从 ¥260 升至 ¥980", "3 名学徒按 SOP 稳定出餐", "财税公私分离零风险"]),
  imageUrl: z.string().optional(),
  videoUrl: z.string().optional(),
  hollowMode: z.boolean().default(false),
});

export const FTP35_CamWorkToBrushGroup: React.FC<z.infer<typeof FTP35_CamWorkToBrushGroupSchema>> = ({
  theme,
  transparentBg,
  cueFrames,
  workTitle,
  points,
  imageUrl,
  videoUrl,
  hollowMode,
}) => {
  const t = THEMES[theme];
  const enter = useCueSpring(cueFrames, 0, 0);
  const pan = useCueSpring(cueFrames, 1, 24, { damping: 17, stiffness: 100 });
  const groupBrush = useCueProgress(cueFrames, 2, 44, 24);

  return (
    <FTProStage theme={theme} transparentBg={transparentBg}>
      <div
        style={{
          position: "absolute",
          left: 52,
          right: 52,
          top: 440,
          perspective: 1400,
          opacity: enter,
        }}
      >
        <FTProCard
          t={t}
          style={{
            padding: 34,
            transform: `rotateY(${mix(-10, 4, pan)}deg) scale(${mix(0.94, 1.02, pan)})`,
          }}
        >
          <div style={{ height: 220, borderRadius: t.radiusInner, overflow: "hidden", marginBottom: 26 }}>
            <FTProMediaBox
              t={t}
              imageUrl={imageUrl}
              videoUrl={videoUrl}
              hollowMode={hollowMode}
              tag="CASE STUDY"
              title={workTitle}
              metric="商业化 · 企业化 · 合规化"
              accent
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {points.slice(0, 3).map((pt, i) => (
              <div key={i} style={{ padding: "12px 16px", borderRadius: t.radiusInner, backgroundColor: t.surfaceSub }}>
                <FTProBrush t={t} text={pt} progress={clamp01((groupBrush - i * 0.15) / 0.55)} fontSize={32} />
              </div>
            ))}
          </div>
        </FTProCard>
      </div>
    </FTProStage>
  );
};
