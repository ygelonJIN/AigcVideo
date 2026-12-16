import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES } from "../../themes/tokens";
import { FTBaseSchema, FTStage } from "./FredTalkKit";

// 1:1 精修还原 FredTalk N044-v2: 后台工作台景深虚化 + 两张展示大图缩成输入框附件 + 菜单浮出 + 逐字打字
export const FT045ProSchema = z.object({
  ...FTBaseSchema,
  workspaceTitle: z.string().default("企业交付工作台"),
  welcomeHeading: z.string().default("今天，想完成什么？"),
  promptText: z.string().default("使用这两份核心资料，生成标准化报价与交付方案。"),
  leftImageUrl: z.string().default(""),
  rightImageUrl: z.string().default(""),
  leftTag: z.string().default("客户案例图 A"),
  rightTag: z.string().default("服务清单图 B"),
  menuItems: z.array(z.string()).default(["上传图片", "选择素材库", "添加参考文件"]),
});

export const FT045Pro: React.FC<z.infer<typeof FT045ProSchema>> = ({
  theme,
  transparentBg,
  cueFrames,
  workspaceTitle,
  welcomeHeading,
  promptText,
  leftImageUrl,
  rightImageUrl,
  leftTag,
  rightTag,
  menuItems,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  // 时间节点与 N044 原版节拍对齐
  const attach = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 14)), fps, config: { damping: 16, stiffness: 110 } });
  const lift = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 24)), fps, config: { damping: 16, stiffness: 105 } });
  const menuOpen = spring({ frame: Math.max(0, frame - (cueFrames?.[2] ?? 44)), fps, config: { damping: 14, stiffness: 150 } });
  const menuClose = spring({ frame: Math.max(0, frame - (cueFrames?.[3] ?? 64)), fps, config: { damping: 16, stiffness: 160 } });
  const menu = menuOpen * (1 - menuClose);

  const typeStart = cueFrames?.[4] ?? 68;
  const typedLen = Math.max(0, Math.floor((frame - typeStart) * 1.1));
  const typedText = promptText.slice(0, typedLen);

  // 输入框在竖屏 1080x1920 下的位置与尺寸插值
  const boxX = interpolate(lift, [0, 1], [110, 64]);
  const boxY = interpolate(lift, [0, 1], [1080, 820]);
  const boxW = interpolate(lift, [0, 1], [860, 952]);

  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, fontFamily: FONT_DISPLAY }}>
        {/* 后台真实工作台（景深虚化氛围层） */}
        <div
          style={{
            position: "absolute",
            left: 52,
            top: 290,
            width: 976,
            height: 1180,
            borderRadius: t.radiusCard,
            backgroundColor: t.surface,
            border: `1px solid ${t.borderStrong}`,
            boxShadow: "0 26px 70px rgba(0, 0, 0, 0.22)",
            overflow: "hidden",
            filter: "blur(4px)",
            opacity: 0.92,
          }}
        >
          <div style={{ height: 64, borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", padding: "0 28px", fontSize: 24, fontWeight: 700, color: t.ink }}>
            {workspaceTitle}
            <span style={{ marginLeft: "auto", color: t.accent }}>●</span>
          </div>
          <div style={{ display: "flex", height: "100%" }}>
            <div style={{ width: 210, backgroundColor: t.surfaceSub, borderRight: `1px solid ${t.border}`, padding: "36px 24px" }}>
              {["新建项目", "最近使用", "我的素材", "工作记录"].map((s, idx) => (
                <div key={s} style={{ fontSize: 22, fontWeight: idx === 0 ? 800 : 500, color: idx === 0 ? t.accent : t.inkMuted, marginBottom: 32 }}>
                  {s}
                </div>
              ))}
            </div>
            <div style={{ flex: 1, paddingTop: 180, textAlign: "center" }}>
              <div style={{ fontSize: 44, fontWeight: 800, color: t.ink }}>{welcomeHeading}</div>
              <div style={{ fontSize: 22, color: t.inkMuted, marginTop: 14 }}>从一个想法开始，生成你的下一个交付方案</div>
            </div>
          </div>
        </div>

        {/* 前景浮起输入框 */}
        <div
          style={{
            position: "absolute",
            left: boxX,
            top: boxY,
            width: boxW,
            backgroundColor: t.surface,
            borderRadius: t.radiusCard,
            border: `2px solid ${t.borderStrong}`,
            boxShadow: "0 28px 80px rgba(0, 0, 0, 0.28)",
            padding: "28px 32px",
            boxSizing: "border-box",
          }}
        >
          {/* 附件预留高度槽 */}
          <div style={{ height: 84 }} />
          <div style={{ fontSize: 32, lineHeight: 1.55, minHeight: 96, color: t.ink, fontWeight: 700 }}>
            {typedText}
            {frame >= typeStart && frame % 16 < 9 && (
              <span style={{ display: "inline-block", width: 3, height: 32, backgroundColor: t.accent, marginLeft: 4, verticalAlign: "middle" }} />
            )}
          </div>
          <div style={{ marginTop: 18, display: "flex", alignItems: "center", fontSize: 24, color: t.inkMuted }}>
            <span style={{ fontSize: 30, fontWeight: 700, color: menu > 0.2 ? t.accent : t.inkMuted }}>＋</span>
            <span style={{ marginLeft: 18, fontSize: 22, fontWeight: 700 }}>添加素材</span>
            <span
              style={{
                marginLeft: "auto",
                color: t.onAccent,
                backgroundColor: t.accent,
                width: 52,
                height: 52,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
                fontWeight: 900,
              }}
            >
              ↑
            </span>
          </div>
        </div>

        {/* 两张展示大图 -> 平滑缩成输入框顶部附件 */}
        {[0, 1].map((i) => {
          const imgUrl = i === 0 ? leftImageUrl : rightImageUrl;
          const tag = i === 0 ? leftTag : rightTag;
          const startX = i === 0 ? 120 : 560;
          const startY = 470;
          const targetX = boxX + 32 + i * 94;
          const targetY = boxY + 26;
          const curX = interpolate(attach, [0, 1], [startX, targetX]);
          const curY = interpolate(attach, [0, 1], [startY, targetY]);
          const curW = interpolate(attach, [0, 1], [400, 76]);
          const curH = interpolate(attach, [0, 1], [430, 76]);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: curX,
                top: curY,
                width: curW,
                height: curH,
                borderRadius: interpolate(attach, [0, 1], [24, 14]),
                overflow: "hidden",
                backgroundColor: i === 0 ? t.surfaceSub : t.accentSoft,
                border: `2px solid ${t.borderStrong}`,
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.2)",
              }}
            >
              {imgUrl && imgUrl.trim() ? (
                <Img src={imgUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: 12 }}>
                  <div style={{ fontFamily: FONT_MONO, fontSize: interpolate(attach, [0, 1], [20, 10]), fontWeight: 800, color: t.accent }}>
                    IMG · 0{i + 1}
                  </div>
                  {attach < 0.65 && (
                    <div style={{ fontSize: 32, fontWeight: 900, color: t.ink, marginTop: 12, textAlign: "center", opacity: 1 - attach * 1.5 }}>
                      {tag}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* 下拉附加操作菜单 */}
        {menu > 0.02 && (
          <div
            style={{
              position: "absolute",
              left: boxX + 26,
              top: boxY - 210,
              width: 340,
              borderRadius: t.radiusCard,
              backgroundColor: t.surface,
              border: `2px solid ${t.borderStrong}`,
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.25)",
              padding: "18px 24px",
              opacity: menu,
              transform: `translateY(${(1 - menu) * 24}px)`,
            }}
          >
            {menuItems.map((mItem, idx) => (
              <div
                key={idx}
                style={{
                  fontSize: 26,
                  fontWeight: idx === 2 ? 900 : 700,
                  color: idx === 2 ? t.accent : t.ink,
                  padding: "10px 8px",
                  borderRadius: 10,
                  backgroundColor: idx === 2 ? t.accentSoft : "transparent",
                }}
              >
                {mItem}
              </div>
            ))}
          </div>
        )}
      </div>
    </FTStage>
  );
};
