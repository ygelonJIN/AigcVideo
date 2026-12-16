import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { FTBaseSchema, FTBrushHighlight, FTDarkPill, FTMediaBox, FTStage, FTWindow, useCueSpring } from "./FredTalkKit";

// FT001 (HD02): 旧片留位新片接管
export const FT001Schema = z.object({
  ...FTBaseSchema,
  oldLabel: z.string().default("旧版流程：人工逐条核对"),
  newLabel: z.string().default("新版引擎：全自动合规交付"),
  imageUrl: z.string().default(""),
});
export const FT001: React.FC<z.infer<typeof FT001Schema>> = ({ theme, transparentBg, cueFrames, oldLabel, newLabel, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p1 = useCueSpring(frame, fps, cueFrames?.[0] ?? 4);
  const p2 = useCueSpring(frame, fps, cueFrames?.[1] ?? 42);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <FTWindow title="OLD_CLIP.mp4" t={t} style={{
          position: "absolute", width: 780, height: 520,
          transform: `translate(${interpolate(p2, [0, 1], [0, -140])}px, ${interpolate(p2, [0, 1], [0, -240])}px) scale(${interpolate(p2, [0, 1], [1, 0.62])})`,
          opacity: interpolate(p1, [0, 1], [0, 1]) * interpolate(p2, [0, 1], [1, 0.55]),
        }}>
          <FTMediaBox label={oldLabel} t={t} />
        </FTWindow>
        <FTWindow title="NEW_DELIVERY.mp4" t={t} style={{
          position: "absolute", width: 840, height: 560,
          transform: `translateY(${interpolate(p2, [0, 1], [260, 80])}px) scale(${interpolate(p2, [0, 1], [0.82, 1])})`,
          opacity: p2,
        }}>
          <FTMediaBox imageUrl={imageUrl} label={newLabel} t={t} accent />
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT002 (INT03): Codex全貌、浮起输入、回复与媒体播放
export const FT002Schema = z.object({
  ...FTBaseSchema,
  prompt: z.string().default("按新业务口径生成合规交付方案"),
  reply: z.string().default("已生成 3 套架构与报价单"),
  mediaTitle: z.string().default("交付预览实景"),
});
export const FT002: React.FC<z.infer<typeof FT002Schema>> = ({ theme, transparentBg, cueFrames, prompt, reply, mediaTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pIn = useCueSpring(frame, fps, cueFrames?.[0] ?? 4);
  const pReply = useCueSpring(frame, fps, cueFrames?.[1] ?? 34);
  const pMedia = useCueSpring(frame, fps, cueFrames?.[2] ?? 66);
  const typed = Math.floor(interpolate(frame, [cueFrames?.[0] ?? 6, (cueFrames?.[0] ?? 6) + 24], [0, prompt.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 22, padding: "0 64px" }}>
        <FTWindow title="WORKSPACE" t={t} style={{ width: "100%", height: 520, transform: `scale(${interpolate(pIn, [0, 1], [0.9, 1])})`, opacity: pIn }}>
          <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ padding: "18px 22px", borderRadius: t.radiusInner, backgroundColor: t.surfaceSub, border: `2px solid ${t.accent}`, fontSize: 28, fontWeight: 700 }}>
              {prompt.slice(0, typed)}
            </div>
            <div style={{ padding: "18px 22px", borderRadius: t.radiusInner, backgroundColor: t.accentSoft, color: t.ink, fontSize: 28, fontWeight: 800, opacity: pReply, transform: `translateY(${interpolate(pReply, [0, 1], [18, 0])}px)` }}>
              ✓ {reply}
            </div>
            <div style={{ height: 220, borderRadius: t.radiusInner, overflow: "hidden", opacity: pMedia, transform: `scale(${interpolate(pMedia, [0, 1], [0.9, 1])})` }}>
              <FTMediaBox label={mediaTitle} t={t} accent />
            </div>
          </div>
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT003 (INT04): 可编辑微信对话与转发卡片推进
export const FT003Schema = z.object({
  ...FTBaseSchema,
  msg1: z.string().default("客户：个人收款风险太大怎么解决？"),
  msg2: z.string().default("顾问：走正规主体签约+专票闭环"),
  cardTitle: z.string().default("【方案转发】企业化一站式全包清单"),
});
export const FT003: React.FC<z.infer<typeof FT003Schema>> = ({ theme, transparentBg, cueFrames, msg1, msg2, cardTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p1 = useCueSpring(frame, fps, cueFrames?.[0] ?? 6);
  const p2 = useCueSpring(frame, fps, cueFrames?.[1] ?? 34);
  const p3 = useCueSpring(frame, fps, cueFrames?.[2] ?? 64);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px" }}>
        <FTWindow title="客户沟通群" t={t} style={{ width: "100%", height: 640 }}>
          <div style={{ padding: 28, display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ alignSelf: "flex-start", maxWidth: "85%", padding: "18px 24px", borderRadius: t.radiusCard, backgroundColor: t.surfaceSub, fontSize: 28, fontWeight: 700, opacity: p1, transform: `translateX(${interpolate(p1, [0, 1], [-30, 0])}px)` }}>{msg1}</div>
            <div style={{ alignSelf: "flex-end", maxWidth: "85%", padding: "18px 24px", borderRadius: t.radiusCard, backgroundColor: t.accent, color: t.onAccent, fontSize: 28, fontWeight: 800, opacity: p2, transform: `translateX(${interpolate(p2, [0, 1], [30, 0])}px)` }}>{msg2}</div>
            <div style={{ padding: 22, borderRadius: t.radiusInner, border: `2px solid ${t.accent}`, backgroundColor: t.accentSoft, fontSize: 28, fontWeight: 900, opacity: p3, transform: `scale(${interpolate(p3, [0, 1], [0.88, 1])})` }}>
              📄 {cardTitle}
            </div>
          </div>
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT004 (HD03): 作品墙抽片播放
export const FT004Schema = z.object({
  ...FTBaseSchema,
  items: z.array(z.string()).default(["案例01", "案例02", "核心精选", "案例04"]),
  imageUrl: z.string().default(""),
});
export const FT004: React.FC<z.infer<typeof FT004Schema>> = ({ theme, transparentBg, cueFrames, items, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pPop = useCueSpring(frame, fps, cueFrames?.[1] ?? 36);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: 880, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, opacity: interpolate(pPop, [0, 1], [1, 0.25]), transform: `scale(${interpolate(pPop, [0, 1], [1, 0.92])})` }}>
          {items.map((it, i) => {
            const p = useCueSpring(frame, fps, (cueFrames?.[0] ?? 0) + i * 5);
            return (
              <div key={i} style={{ height: 240, borderRadius: t.radiusCard, overflow: "hidden", border: `${t.borderWidth}px solid ${t.borderStrong}`, opacity: p }}>
                <FTMediaBox label={it} t={t} />
              </div>
            );
          })}
        </div>
        <FTWindow title="HIGHLIGHT" t={t} style={{ position: "absolute", width: 820, height: 520, transform: `scale(${interpolate(pPop, [0, 1], [0.45, 1])})`, opacity: pPop }}>
          <FTMediaBox imageUrl={imageUrl} label={items[2] || "精选案例放大"} t={t} accent />
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT005 (OP02): 双侧门片揭开新视频
export const FT005Schema = z.object({ ...FTBaseSchema, title: z.string().default("系统化交付全貌"), imageUrl: z.string().default("") });
export const FT005: React.FC<z.infer<typeof FT005Schema>> = ({ theme, transparentBg, cueFrames, title, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const openP = useCueSpring(frame, fps, cueFrames?.[0] ?? 18, 16, 100);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: 880, height: 560, borderRadius: t.radiusCard, overflow: "hidden", position: "relative", border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
          <FTMediaBox imageUrl={imageUrl} label={title} t={t} accent />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "50%", backgroundColor: t.surfaceDark, transform: `translateX(${-100 * openP}%)` }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "50%", backgroundColor: t.surfaceDark, transform: `translateX(${100 * openP}%)` }} />
        </div>
      </div>
    </FTStage>
  );
};

// FT006 (OP03): 圆形入口展开为视频窗
export const FT006Schema = z.object({ ...FTBaseSchema, title: z.string().default("核心模块拆解演示"), imageUrl: z.string().default("") });
export const FT006: React.FC<z.infer<typeof FT006Schema>> = ({ theme, transparentBg, cueFrames, title, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[0] ?? 14, 15, 110);
  const w = interpolate(p, [0, 1], [160, 880]);
  const h = interpolate(p, [0, 1], [160, 560]);
  const r = interpolate(p, [0, 1], [80, t.radiusCard]);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: w, height: h, borderRadius: r, overflow: "hidden", border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
          <FTMediaBox imageUrl={imageUrl} label={title} t={t} accent />
        </div>
      </div>
    </FTStage>
  );
};

// FT007 (OP05): 问题窗口翻面揭示结果
export const FT007Schema = z.object({ ...FTBaseSchema, question: z.string().default("为什么手艺人接大单总卡在合规？"), answer: z.string().default("缺少正规对公主体与专票资质") });
export const FT007: React.FC<z.infer<typeof FT007Schema>> = ({ theme, transparentBg, cueFrames, question, answer }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const flip = useCueSpring(frame, fps, cueFrames?.[1] ?? 36);
  const rotY = interpolate(flip, [0, 1], [0, 180]);
  const isBack = rotY > 90;
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", perspective: 1200, padding: "0 72px" }}>
        <div style={{ width: "100%", height: 420, borderRadius: t.radiusCard, backgroundColor: isBack ? t.accent : t.surface, color: isBack ? t.onAccent : t.ink, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, display: "flex", justifyContent: "center", alignItems: "center", padding: 44, textAlign: "center", fontSize: 42, fontWeight: 900, transform: `rotateY(${rotY}deg)` }}>
          <div style={{ transform: isBack ? "scaleX(-1)" : "none" }}>{isBack ? answer : question}</div>
        </div>
      </div>
    </FTStage>
  );
};

// FT008 (OP09): 四个画面汇聚成主片
export const FT008Schema = z.object({ ...FTBaseSchema, labels: z.array(z.string()).default(["获客", "交付", "财税", "合规"]), mainTitle: z.string().default("一站式企业化闭环") });
export const FT008: React.FC<z.infer<typeof FT008Schema>> = ({ theme, transparentBg, cueFrames, labels, mainTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const merge = useCueSpring(frame, fps, cueFrames?.[1] ?? 38);
  const offsets = [[-220, -160], [220, -160], [-220, 160], [220, 160]];
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
        {labels.slice(0, 4).map((lb, i) => (
          <div key={i} style={{ position: "absolute", width: 340, height: 220, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 34, fontWeight: 900, transform: `translate(${offsets[i][0] * (1 - merge)}px, ${offsets[i][1] * (1 - merge)}px) scale(${1 - merge * 0.4})`, opacity: 1 - merge }}>
            {lb}
          </div>
        ))}
        <FTWindow title="UNIFIED" t={t} style={{ width: 860, height: 520, opacity: merge, transform: `scale(${interpolate(merge, [0, 1], [0.75, 1])})` }}>
          <FTMediaBox label={mainTitle} t={t} accent />
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT009 (OP10): 鼠标连续擦出主视频
export const FT009Schema = z.object({ ...FTBaseSchema, title: z.string().default("擦除低效手工，露出系统全貌") });
export const FT009: React.FC<z.infer<typeof FT009Schema>> = ({ theme, transparentBg, cueFrames, title }) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const wipe = interpolate(frame, [cueFrames?.[0] ?? 10, cueFrames?.[1] ?? 55], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: 880, height: 540, borderRadius: t.radiusCard, overflow: "hidden", position: "relative", border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
          <FTMediaBox label="旧模式：手工表格堆叠" t={t} />
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - wipe}% 0 0)` }}>
            <FTMediaBox label={title} t={t} accent />
          </div>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${wipe}%`, width: 6, backgroundColor: t.highlight }} />
        </div>
      </div>
    </FTStage>
  );
};

// FT010 (CAM01): 左右换焦与浮起输入，停稳后三项刷出
export const FT010Schema = z.object({
  ...FTBaseSchema,
  inputLabel: z.string().default("输入目标行业与客单价"),
  bullets: z.array(z.string()).default(["定位商业化重塑", "团队 SOP 标准化", "财税主体合规兜底"]),
});
export const FT010: React.FC<z.infer<typeof FT010Schema>> = ({ theme, transparentBg, cueFrames, inputLabel, bullets }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pPan = useCueSpring(frame, fps, cueFrames?.[0] ?? 8);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 72px", gap: 24 }}>
        <div style={{ padding: "22px 28px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `3px solid ${t.accent}`, fontSize: 30, fontWeight: 900, transform: `translateX(${interpolate(pPan, [0, 1], [-80, 0])}px)`, opacity: pPan }}>
          🔍 {inputLabel}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {bullets.map((b, i) => {
            const prog = interpolate(frame, [(cueFrames?.[i + 1] ?? (26 + i * 16)), (cueFrames?.[i + 1] ?? (26 + i * 16)) + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <div key={i} style={{ padding: "18px 24px", borderRadius: t.radiusInner, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}` }}>
                <FTBrushHighlight text={b} progress={prog} t={t} fontSize={32} />
              </div>
            );
          })}
        </div>
      </div>
    </FTStage>
  );
};

// FT011 (CAM02): 作品到要点与说明，整组黄色刷出
export const FT011Schema = z.object({ ...FTBaseSchema, workTitle: z.string().default("企业级交付样本"), highlight: z.string().default("30 天完成主体与团队搭建") });
export const FT011: React.FC<z.infer<typeof FT011Schema>> = ({ theme, transparentBg, cueFrames, workTitle, highlight }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[0] ?? 8);
  const brush = interpolate(frame, [cueFrames?.[1] ?? 32, (cueFrames?.[1] ?? 32) + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 28, padding: "0 72px" }}>
        <FTWindow title="PORTFOLIO" t={t} style={{ width: "100%", height: 420, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.9, 1])})` }}>
          <FTMediaBox label={workTitle} t={t} />
        </FTWindow>
        <div style={{ padding: "22px 28px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}` }}>
          <FTBrushHighlight text={highlight} progress={brush} t={t} fontSize={34} />
        </div>
      </div>
    </FTStage>
  );
};

// FT012 (CAM03): 提示词上下换焦与成组蒙版双框
export const FT012Schema = z.object({ ...FTBaseSchema, topBox: z.string().default("输入：行业痛点 + 客单目标"), botBox: z.string().default("输出：完整交付架构 + 合同模板") });
export const FT012: React.FC<z.infer<typeof FT012Schema>> = ({ theme, transparentBg, cueFrames, topBox, botBox }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const focusBot = useCueSpring(frame, fps, cueFrames?.[1] ?? 40);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 28, padding: "0 72px" }}>
        <div style={{ padding: 34, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `3px solid ${focusBot < 0.5 ? t.accent : t.border}`, opacity: interpolate(focusBot, [0, 1], [1, 0.4]), transform: `scale(${interpolate(focusBot, [0, 1], [1.03, 0.95])})`, fontSize: 34, fontWeight: 900 }}>{topBox}</div>
        <div style={{ padding: 34, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `3px solid ${focusBot >= 0.5 ? t.accent : t.border}`, opacity: interpolate(focusBot, [0, 1], [0.4, 1]), transform: `scale(${interpolate(focusBot, [0, 1], [0.95, 1.03])})`, fontSize: 34, fontWeight: 900 }}>{botBox}</div>
      </div>
    </FTStage>
  );
};

// FT013 (CAM04): Codex输入、发送与回复近景
export const FT013Schema = z.object({ ...FTBaseSchema, cmd: z.string().default("生成第 2 季度财税合规自检表"), status: z.string().default("已校验 12 项风险点") });
export const FT013: React.FC<z.infer<typeof FT013Schema>> = ({ theme, transparentBg, cueFrames, cmd, status }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pSend = useCueSpring(frame, fps, cueFrames?.[1] ?? 36);
  const zoom = interpolate(pSend, [0, 1], [1.08, 1]);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 64px", transform: `scale(${zoom})` }}>
        <FTWindow title="COMMAND_CLOSEUP" t={t} style={{ width: "100%", height: 420 }}>
          <div style={{ padding: 30, display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
            <div style={{ fontSize: 32, fontWeight: 800, fontFamily: FONT_MONO }}>{">"} {cmd}</div>
            <FTDarkPill text={status} t={t} progress={pSend} />
          </div>
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT014 (CAM05): 白底后倾透视与由下往上聚焦
export const FT014Schema = z.object({ ...FTBaseSchema, rows: z.array(z.string()).default(["底层：企业主体与公户", "中层：标准化交付流程", "顶层：高净值客户签约"]) });
export const FT014: React.FC<z.infer<typeof FT014Schema>> = ({ theme, transparentBg, cueFrames, rows }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column-reverse", justifyContent: "center", gap: 20, padding: "0 72px", perspective: 1100 }}>
        {rows.map((r, i) => {
          const p = useCueSpring(frame, fps, cueFrames?.[i] ?? (8 + i * 20));
          return (
            <div key={i} style={{ padding: "28px 32px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, fontSize: 34, fontWeight: 900, transform: `rotateX(12deg) translateY(${interpolate(p, [0, 1], [60, 0])}px)`, opacity: p }}>
              {r}
            </div>
          );
        })}
      </div>
    </FTStage>
  );
};

// FT015 (INT01): 黄色荧光笔刷出与镜头推进
export const FT015Schema = z.object({ ...FTBaseSchema, prefix: z.string().default("真正的壁垒在于："), focusText: z.string().default("可复制的标准化交付") });
export const FT015: React.FC<z.infer<typeof FT015Schema>> = ({ theme, transparentBg, cueFrames, prefix, focusText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[0] ?? 6);
  const brush = interpolate(frame, [cueFrames?.[1] ?? 24, (cueFrames?.[1] ?? 24) + 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = interpolate(brush, [0, 1], [1, 1.08]);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px", transform: `scale(${zoom})`, opacity: p }}>
        <div style={{ padding: 44, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, fontSize: 40, fontWeight: 900, lineHeight: 1.5 }}>
          <div>{prefix}</div>
          <FTBrushHighlight text={focusText} progress={brush} t={t} fontSize={44} />
        </div>
      </div>
    </FTStage>
  );
};

// FT016 (INT02): 局部蒙版聚焦与镜头推进
export const FT016Schema = z.object({ ...FTBaseSchema, lines: z.array(z.string()).default(["散单模式：利润被隐形成本吃掉", "全包模式：单客产值提升 3 倍", "合规模式：风控零漏洞安心扩展"]) });
export const FT016: React.FC<z.infer<typeof FT016Schema>> = ({ theme, transparentBg, cueFrames, lines }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const step1 = useCueSpring(frame, fps, cueFrames?.[1] ?? 30);
  const step2 = useCueSpring(frame, fps, cueFrames?.[2] ?? 60);
  const active = Math.round(step1 + step2);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20, padding: "0 72px" }}>
        {lines.map((ln, i) => {
          const on = i === active;
          return (
            <div key={i} style={{ padding: "28px 32px", borderRadius: t.radiusCard, backgroundColor: on ? t.accent : t.surface, color: on ? t.onAccent : t.inkMuted, border: `${t.borderWidth}px solid ${on ? t.accent : t.border}`, opacity: on ? 1 : 0.42, transform: `scale(${on ? 1.04 : 0.96})`, fontSize: 34, fontWeight: 900 }}>
              {ln}
            </div>
          );
        })}
      </div>
    </FTStage>
  );
};

// FT017 (RC01): 真实说明窗局部扩展阅读
export const FT017Schema = z.object({ ...FTBaseSchema, title: z.string().default("合同核心条款说明"), detail: z.string().default("明确交付验收节点与阶段回款比例") });
export const FT017: React.FC<z.infer<typeof FT017Schema>> = ({ theme, transparentBg, cueFrames, title, detail }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const expand = useCueSpring(frame, fps, cueFrames?.[1] ?? 32);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px" }}>
        <FTWindow title="README.md" t={t} style={{ width: "100%", height: interpolate(expand, [0, 1], [240, 440]) }}>
          <div style={{ padding: 32, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ fontSize: 38, fontWeight: 900 }}>{title}</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: t.accent, opacity: expand }}>{detail}</div>
          </div>
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT018 (RC02): 整页镜头推近与回全貌
export const FT018Schema = z.object({ ...FTBaseSchema, title: z.string().default("全景业务仪表盘"), focusMetric: z.string().default("合规转化率 94.2%") });
export const FT018: React.FC<z.infer<typeof FT018Schema>> = ({ theme, transparentBg, cueFrames, title, focusMetric }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const inZ = useCueSpring(frame, fps, cueFrames?.[0] ?? 14);
  const outZ = useCueSpring(frame, fps, cueFrames?.[1] ?? 62);
  const sc = 1 + (inZ - outZ) * 0.25;
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 64px", transform: `scale(${sc})` }}>
        <FTWindow title={title} t={t} style={{ width: "100%", height: 500 }}>
          <div style={{ padding: 36, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", height: "100%", gap: 20 }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: t.accent }}>{focusMetric}</div>
          </div>
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT019 (RC03): 真实动作与结论连续换焦
export const FT019Schema = z.object({ ...FTBaseSchema, actionText: z.string().default("第一步：核查过往流水与税负"), conclusion: z.string().default("结论：切换企业主体立省 38%") });
export const FT019: React.FC<z.infer<typeof FT019Schema>> = ({ theme, transparentBg, cueFrames, actionText, conclusion }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[1] ?? 42);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 28, padding: "0 72px" }}>
        <div style={{ width: "100%", padding: 32, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, fontSize: 34, fontWeight: 800, opacity: interpolate(p, [0, 1], [1, 0.45]) }}>{actionText}</div>
        <FTDarkPill text={conclusion} t={t} progress={p} style={{ width: "100%" }} />
      </div>
    </FTStage>
  );
};

// FT020 (RC04): 真实段落提起与归位
export const FT020Schema = z.object({ ...FTBaseSchema, items: z.array(z.string()).default(["常规条款一", "关键风控条款（点击提起）", "常规条款三"]) });
export const FT020: React.FC<z.infer<typeof FT020Schema>> = ({ theme, transparentBg, cueFrames, items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const lift = useCueSpring(frame, fps, cueFrames?.[0] ?? 18) - useCueSpring(frame, fps, cueFrames?.[1] ?? 66);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18, padding: "0 72px" }}>
        {items.map((it, i) => {
          const isMid = i === 1;
          return (
            <div key={i} style={{ padding: "26px 30px", borderRadius: t.radiusCard, backgroundColor: isMid && lift > 0.3 ? t.accent : t.surface, color: isMid && lift > 0.3 ? t.onAccent : t.ink, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, fontSize: 32, fontWeight: 900, transform: isMid ? `scale(${1 + lift * 0.08}) translateY(${-lift * 16}px)` : `scale(${1 - lift * 0.04})`, opacity: isMid ? 1 : 1 - lift * 0.45 }}>
              {it}
            </div>
          );
        })}
      </div>
    </FTStage>
  );
};

// FT021 (RC05): 真实长文档纵向跟读
export const FT021Schema = z.object({ ...FTBaseSchema, paragraphs: z.array(z.string()).default(["01. 诊断个人接单合规隐患", "02. 搭建公司实体与财税隔离", "03. 梳理高客单交付 SOP 体系", "04. 形成长期复购与品牌资产"]) });
export const FT021: React.FC<z.infer<typeof FT021Schema>> = ({ theme, transparentBg, cueFrames, paragraphs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const scrollP = useCueSpring(frame, fps, cueFrames?.[1] ?? 32);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px" }}>
        <FTWindow title="DOCUMENT_READER" t={t} style={{ width: "100%", height: 540 }}>
          <div style={{ padding: 30, display: "flex", flexDirection: "column", gap: 22, transform: `translateY(${-scrollP * 140}px)` }}>
            {paragraphs.map((p, i) => (
              <div key={i} style={{ padding: 24, borderRadius: t.radiusInner, backgroundColor: i === 2 ? t.accentSoft : t.surfaceSub, fontSize: 30, fontWeight: 800, borderLeft: i === 2 ? `6px solid ${t.accent}` : "none" }}>{p}</div>
            ))}
          </div>
        </FTWindow>
      </div>
    </FTStage>
  );
};
