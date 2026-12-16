import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_DISPLAY, FONT_MONO, THEMES } from "../../themes/tokens";
import { FTBaseSchema, FTStage } from "./FredTalkKit";

// 1:1 精修还原 FredTalk N047-v2 (PhoneUnlock):
// 局部锁屏近景 -> 退回完整真机全貌 -> 上滑解锁露出环形电量与Dock栏 -> Dock图标缩放展开聊天界面
export const FT047ProSchema = z.object({
  ...FTBaseSchema,
  carrierText: z.string().default("中国联通"),
  dateText: z.string().default("9 周六 · ☀ 23°"),
  timeText: z.string().default("12:59"),
  appTitle: z.string().default("企业全包顾问"),
  unreadCount: z.string().default("144"),
  chatWallpaperUrl: z.string().default(""),
  incomingMsg: z.string().default("你好！主体注册与财税合规方案已生成，点击查收"),
});

export const FT047Pro: React.FC<z.infer<typeof FT047ProSchema>> = ({
  theme,
  transparentBg,
  cueFrames,
  carrierText,
  dateText,
  timeText,
  appTitle,
  unreadCount,
  chatWallpaperUrl,
  incomingMsg,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];

  // 4 个真实阶段：局部近景退回全貌 -> 锁屏上推解锁 -> 主屏小组件弹出 -> App 图标缩放展开
  const pullBack = spring({ frame: Math.max(0, frame - (cueFrames?.[0] ?? 6)), fps, config: { damping: 18, stiffness: 85 } });
  const unlock = spring({ frame: Math.max(0, frame - (cueFrames?.[1] ?? 34)), fps, config: { damping: 16, stiffness: 120 } });
  const widget = spring({ frame: Math.max(0, frame - (cueFrames?.[2] ?? 44)), fps, config: { damping: 14, stiffness: 140 } });
  const appOpen = spring({ frame: Math.max(0, frame - (cueFrames?.[3] ?? 68)), fps, config: { damping: 15, stiffness: 125 } });

  const phoneScale = interpolate(pullBack, [0, 1], [1.75, 1.18]);
  const phoneLeft = interpolate(pullBack, [0, 1], [40, 250]);
  const phoneTop = interpolate(pullBack, [0, 1], [240, 340]);

  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, fontFamily: FONT_DISPLAY }}>
        {/* 真实 iPhone Pro 机身外壳 + 侧边物理按键 */}
        <div
          style={{
            position: "absolute",
            left: phoneLeft,
            top: phoneTop,
            width: 490,
            height: 1010,
            transform: `scale(${phoneScale})`,
            transformOrigin: "0 0",
            backgroundColor: t.deviceBody,
            borderRadius: 83,
            boxShadow: "16px 24px 55px rgba(0, 0, 0, 0.35), inset 0 0 0 3px rgba(255, 255, 255, 0.25)",
            padding: 14,
            boxSizing: "border-box",
          }}
        >
          {/* 左侧音量键 & 右侧电源键 */}
          <div style={{ position: "absolute", left: -4, top: 220, width: 5, height: 90, borderRadius: 4, backgroundColor: t.borderStrong }} />
          <div style={{ position: "absolute", right: -4, top: 248, width: 5, height: 106, borderRadius: 4, backgroundColor: t.borderStrong }} />

          {/* 内屏裁切框 */}
          <div style={{ width: 462, height: 982, borderRadius: 70, overflow: "hidden", backgroundColor: t.surface, position: "relative" }}>
            {/* 1. 主屏底层（环形电量 Widget + 搜索胶囊 + Dock 栏） */}
            <div style={{ position: "absolute", inset: 0, backgroundColor: t.surface }}>
              <div
                style={{
                  position: "absolute",
                  left: 28,
                  top: 106,
                  width: 406,
                  height: 190,
                  borderRadius: 34,
                  backgroundColor: t.surfaceSub,
                  border: `1px solid ${t.border}`,
                  opacity: widget,
                  transform: `scale(${0.86 + 0.14 * widget})`,
                  display: "flex",
                  justifyContent: "space-around",
                  alignItems: "center",
                  padding: 14,
                }}
              >
                {[82, 54, 0, 0].map((pct, i) => (
                  <div key={i} style={{ textAlign: "center", color: t.ink, fontSize: 24, fontWeight: 700 }}>
                    <div
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: "50%",
                        background: pct ? `conic-gradient(${t.accent} ${pct}%, ${t.border} 0)` : t.border,
                        padding: 7,
                        boxSizing: "border-box",
                      }}
                    >
                      <div style={{ width: 54, height: 54, borderRadius: "50%", backgroundColor: t.surfaceSub, display: "grid", placeItems: "center", fontSize: 22 }}>
                        {i === 0 ? "▯" : i === 1 ? "◒" : ""}
                      </div>
                    </div>
                    <div style={{ marginTop: 6 }}>{pct ? `${pct}%` : " "}</div>
                  </div>
                ))}
              </div>
              <div style={{ position: "absolute", top: 306, width: "100%", textAlign: "center", fontSize: 24, fontWeight: 700, color: t.inkMuted, opacity: widget }}>
                设备与系统状态
              </div>
              <div style={{ position: "absolute", bottom: 146, left: "50%", transform: "translateX(-50%)", fontSize: 22, color: t.inkMuted, backgroundColor: t.surfaceSub, borderRadius: 18, padding: "4px 16px" }}>
                ⌕ 搜索
              </div>
              <div style={{ position: "absolute", bottom: 32, left: 15, width: 432, height: 108, borderRadius: 34, backgroundColor: t.surfaceSub, border: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "space-evenly" }}>
                {["↗", "◉", "●", "⌕"].map((icon, i) => (
                  <div
                    key={i}
                    style={{
                      position: "relative",
                      height: 74,
                      width: 74,
                      borderRadius: 19,
                      backgroundColor: i === 1 ? t.surfaceDark : i === 2 ? t.accent : t.borderStrong,
                      color: t.onAccent,
                      fontSize: 40,
                      lineHeight: "74px",
                      textAlign: "center",
                    }}
                  >
                    {icon}
                    {i > 1 && (
                      <span style={{ position: "absolute", right: -10, top: -9, fontSize: 16, lineHeight: "26px", padding: "0 8px", height: 26, borderRadius: 20, backgroundColor: t.danger, color: t.onAccent, fontWeight: 800 }}>
                        {i === 2 ? unreadCount : "1"}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 2. 锁屏层（几何质感壁纸 + 超大锁屏时钟 -> 向上滑出解锁） */}
            {unlock < 0.99 && (
              <div style={{ position: "absolute", inset: 0, transform: `translateY(${-unlock * 1020}px)`, backgroundColor: t.surfaceDark }}>
                <svg width="462" height="982" style={{ position: "absolute", inset: 0, opacity: 0.45 }}>
                  <path d="M-50 0H285V190Q285 292 370 292H500V563H120Q-20 563-20 480Z" fill={t.accent} fillOpacity="0.28" stroke={t.borderStrong} strokeWidth="2" />
                  <path d="M300-20H510V200Q510 275 427 275H382Q300 275 300 190Z" fill={t.highlight} fillOpacity="0.22" stroke={t.borderStrong} strokeWidth="2" />
                  <path d="M-10 620Q-10 555 90 555H470V900H-10Z" fill={t.accentSoft} fillOpacity="0.2" stroke={t.borderStrong} strokeWidth="2" />
                </svg>
                <div style={{ position: "absolute", top: 94, width: "100%", textAlign: "center", color: t.onAccent, fontSize: 24, fontWeight: 600 }}>{dateText}</div>
                <div style={{ position: "absolute", top: 122, width: "100%", textAlign: "center", color: t.onAccent, fontFamily: FONT_MONO, fontSize: 126, fontWeight: 700, letterSpacing: -6 }}>{timeText}</div>
                <div style={{ position: "absolute", bottom: 96, left: 52, color: t.onAccent, fontSize: 28, opacity: 0.7 }}>🔦</div>
                <div style={{ position: "absolute", bottom: 96, right: 52, color: t.onAccent, fontSize: 28, opacity: 0.7 }}>📷</div>
              </div>
            )}

            {/* 3. 从 Dock 第 3 个图标缩放展开聊天界面 */}
            {appOpen > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: t.surface,
                  transform: `translate(${(1 - appOpen) * 115}px, ${(1 - appOpen) * 405}px) scale(${0.12 + 0.88 * appOpen})`,
                  transformOrigin: "center center",
                  borderRadius: (1 - appOpen) * 100,
                  overflow: "hidden",
                }}
              >
                <div style={{ position: "absolute", inset: "110px 0 88px", backgroundColor: t.surfaceSub, padding: 26 }}>
                  {chatWallpaperUrl && chatWallpaperUrl.trim() && (
                    <Img src={chatWallpaperUrl} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.25 }} />
                  )}
                  <div style={{ position: "relative", backgroundColor: t.surface, border: `1px solid ${t.borderStrong}`, borderRadius: 20, padding: "22px 24px", fontSize: 26, fontWeight: 800, color: t.ink, boxShadow: "0 12px 30px rgba(0, 0, 0, 0.12)" }}>
                    {incomingMsg}
                  </div>
                </div>
                <div style={{ position: "absolute", top: 58, width: "100%", textAlign: "center", fontSize: 28, fontWeight: 800, color: t.ink }}>
                  {appTitle}
                  <span style={{ position: "absolute", left: 18, fontSize: 34 }}>‹</span>
                  <span style={{ position: "absolute", right: 20 }}>⚙</span>
                </div>
                <div style={{ position: "absolute", bottom: 32, left: 0, width: "100%", height: 54, backgroundColor: t.surfaceSub, borderTop: `1px solid ${t.border}`, display: "flex", alignItems: "center", gap: 10, padding: "0 14px", boxSizing: "border-box", fontSize: 22, color: t.inkMuted }}>
                  <span>◎</span>
                  <div style={{ height: 36, backgroundColor: t.surface, borderRadius: 8, flex: 1, border: `1px solid ${t.border}` }} />
                  <span>☻</span>
                  <span>⊕</span>
                </div>
              </div>
            )}

            {/* 顶部状态栏 & 灵动岛 & 底部 Home 条 */}
            <div style={{ position: "absolute", top: 16, left: 26, fontSize: 22, fontWeight: 700, color: unlock > 0.85 ? t.ink : t.onAccent }}>
              {unlock > 0.85 ? timeText : carrierText}
            </div>
            <div style={{ position: "absolute", right: 26, top: 16, fontSize: 20, color: unlock > 0.85 ? t.ink : t.onAccent }}>▴ ▰</div>
            <div style={{ position: "absolute", left: 151, top: 12, width: 158, height: 32, borderRadius: 20, backgroundColor: t.deviceBezel }}>
              <span style={{ position: "absolute", left: 14, top: 11, width: 9, height: 9, borderRadius: 9, backgroundColor: t.accent }} />
            </div>
            <div style={{ position: "absolute", bottom: 12, left: 141, width: 180, height: 5, borderRadius: 5, backgroundColor: t.ink }} />
          </div>
        </div>
      </div>
    </FTStage>
  );
};
