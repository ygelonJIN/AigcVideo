import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { FTBaseSchema, FTBrushHighlight, FTDarkPill, FTMediaBox, FTStage, FTWindow, useCueSpring } from "./FredTalkKit";

// FT022 (103-01-v2): 资料卡散开，中央聚焦问题
export const FT022Schema = z.object({ ...FTBaseSchema, cards: z.array(z.string()).default(["散单报价", "税务焦虑", "合同漏洞", "个人收款"]), question: z.string().default("为什么越做越累？") });
export const FT022: React.FC<z.infer<typeof FT022Schema>> = ({ theme, transparentBg, cueFrames, cards, question }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const scatter = useCueSpring(frame, fps, cueFrames?.[1] ?? 32);
  const dirs = [[-280, -260], [280, -260], [-280, 260], [280, 260]];
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
        {cards.slice(0, 4).map((c, i) => (
          <div key={i} style={{ position: "absolute", width: 320, height: 180, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 32, fontWeight: 900, transform: `translate(${dirs[i][0] * scatter}px, ${dirs[i][1] * scatter}px) scale(${1 - scatter * 0.2})`, opacity: 1 - scatter * 0.65 }}>{c}</div>
        ))}
        <FTDarkPill text={question} t={t} progress={scatter} style={{ fontSize: 44, padding: "26px 46px" }} />
      </div>
    </FTStage>
  );
};

// FT023 (103-03-v2): 持续带教：资料补入，状态保留
export const FT023Schema = z.object({ ...FTBaseSchema, framework: z.string().default("企业化交付框架"), newDoc: z.string().default("+ 新补入：财税合规SOP") });
export const FT023: React.FC<z.infer<typeof FT023Schema>> = ({ theme, transparentBg, cueFrames, framework, newDoc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[1] ?? 34);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px" }}>
        <FTWindow title="COACHING_WORKSPACE" t={t} style={{ width: "100%", height: 500 }}>
          <div style={{ padding: 32, display: "flex", flexDirection: "column", gap: 24 }}>
            <div style={{ padding: 26, borderRadius: t.radiusInner, backgroundColor: t.surfaceSub, fontSize: 34, fontWeight: 900 }}>{framework}</div>
            <div style={{ padding: 26, borderRadius: t.radiusInner, backgroundColor: t.accent, color: t.onAccent, fontSize: 32, fontWeight: 900, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)` }}>{newDoc}</div>
          </div>
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT024 (107-01-v2): 资料卡连续让位，问题窗建立
export const FT024Schema = z.object({ ...FTBaseSchema, docTitle: z.string().default("报价明细表 v1"), priceTag: z.string().default("成本黑洞：每年多缴 18 万") });
export const FT024: React.FC<z.infer<typeof FT024Schema>> = ({ theme, transparentBg, cueFrames, docTitle, priceTag }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[1] ?? 34);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px" }}>
        <div style={{ position: "absolute", width: 780, height: 420, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 38, fontWeight: 900, opacity: 1 - p, transform: `translateY(${-120 * p}px)` }}>{docTitle}</div>
        <div style={{ width: "100%", padding: 40, borderRadius: t.radiusCard, backgroundColor: t.surfaceDark, color: t.onAccent, fontSize: 40, fontWeight: 900, textAlign: "center", opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})` }}>{priceTag}</div>
      </div>
    </FTStage>
  );
};

// FT025 (109-05-v2): 三行重点与左向箭头逐行聚焦
export const FT025Schema = z.object({ ...FTBaseSchema, lines: z.array(z.string()).default(["01 · 明确企业主体定位", "02 · 重构高客单产品矩阵", "03 · 建立合规对公交付"]) });
export const FT025: React.FC<z.infer<typeof FT025Schema>> = ({ theme, transparentBg, cueFrames, lines }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const s1 = useCueSpring(frame, fps, cueFrames?.[1] ?? 28);
  const s2 = useCueSpring(frame, fps, cueFrames?.[2] ?? 56);
  const active = Math.round(s1 + s2);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22, padding: "0 72px" }}>
        {lines.map((ln, i) => {
          const on = i === active;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "26px 30px", borderRadius: t.radiusCard, backgroundColor: on ? t.accent : t.surface, color: on ? t.onAccent : t.inkMuted, border: `${t.borderWidth}px solid ${t.borderStrong}`, opacity: on ? 1 : 0.45, fontSize: 32, fontWeight: 900 }}>
              <span>{ln}</span>
              <span style={{ opacity: on ? 1 : 0 }}>←</span>
            </div>
          );
        })}
      </div>
    </FTStage>
  );
};

// FT026 (E14-v2): 多组图片对比、局部特写与完整提示词
export const FT026Schema = z.object({ ...FTBaseSchema, leftLabel: z.string().default("旧版：粗糙拼凑"), rightLabel: z.string().default("新版：精修交付"), imageUrl: z.string().default("") });
export const FT026: React.FC<z.infer<typeof FT026Schema>> = ({ theme, transparentBg, cueFrames, leftLabel, rightLabel, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[1] ?? 32);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 24, padding: "0 64px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, height: 380 }}>
          <div style={{ borderRadius: t.radiusCard, overflow: "hidden", border: `3px solid ${t.danger}` }}><FTMediaBox label={leftLabel} t={t} /></div>
          <div style={{ borderRadius: t.radiusCard, overflow: "hidden", border: `3px solid ${t.accent}`, transform: `scale(${1 + p * 0.06})` }}><FTMediaBox imageUrl={imageUrl} label={rightLabel} t={t} accent /></div>
        </div>
      </div>
    </FTStage>
  );
};

// FT027 (EX05): 错误顺序重排成动作关系
export const FT027Schema = z.object({ ...FTBaseSchema, steps: z.array(z.string()).default(["1. 先定客单", "2. 再建流程", "3. 最后扩规模"]) });
export const FT027: React.FC<z.infer<typeof FT027Schema>> = ({ theme, transparentBg, cueFrames, steps }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const reorder = useCueSpring(frame, fps, cueFrames?.[1] ?? 36);
  const badY = [220, 0, -220];
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22, padding: "0 80px" }}>
        {steps.map((st, i) => (
          <div key={i} style={{ padding: "28px 32px", borderRadius: t.radiusCard, backgroundColor: reorder > 0.6 ? t.surface : t.dangerSoft, border: `${t.borderWidth}px solid ${reorder > 0.6 ? t.accent : t.danger}`, fontSize: 34, fontWeight: 900, transform: `translateY(${badY[i] * (1 - reorder)}px)` }}>{st}</div>
        ))}
      </div>
    </FTStage>
  );
};

// FT028 (EX08): 两组任务展开，完成后合成下一步检查
export const FT028Schema = z.object({ ...FTBaseSchema, groupA: z.string().default("主体搭建完成"), groupB: z.string().default("财税隔离完成"), nextCheck: z.string().default("✓ 进入合规验收") });
export const FT028: React.FC<z.infer<typeof FT028Schema>> = ({ theme, transparentBg, cueFrames, groupA, groupB, nextCheck }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[1] ?? 42);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 24, padding: "0 72px" }}>
        <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          <div style={{ padding: 28, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, fontSize: 30, fontWeight: 900, textAlign: "center" }}>{groupA}</div>
          <div style={{ padding: 28, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, fontSize: 30, fontWeight: 900, textAlign: "center" }}>{groupB}</div>
        </div>
        <FTDarkPill text={nextCheck} t={t} progress={p} style={{ width: "100%" }} />
      </div>
    </FTStage>
  );
};

// FT029 (L81-B009-v2): 提示词全貌与参数关键词聚焦
export const FT029Schema = z.object({ ...FTBaseSchema, promptText: z.string().default("按企业级标准输出："), keyword: z.string().default("30天交付闭环 + 零漏洞合规") });
export const FT029: React.FC<z.infer<typeof FT029Schema>> = ({ theme, transparentBg, cueFrames, promptText, keyword }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const brush = useCueSpring(frame, fps, cueFrames?.[1] ?? 28);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px" }}>
        <FTWindow title="PROMPT_PARAMS" t={t} style={{ width: "100%", height: 400 }}>
          <div style={{ padding: 34, fontSize: 36, fontWeight: 800, lineHeight: 1.6 }}>
            <div>{promptText}</div>
            <FTBrushHighlight text={keyword} progress={brush} t={t} fontSize={38} />
          </div>
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT030 (L81-B014-v2): 对话气泡接力转入新章节
export const FT030Schema = z.object({ ...FTBaseSchema, bubble: z.string().default("问题搞清楚了，接下来怎么落地？"), chapter: z.string().default("第二章 · 企业化全包架构") });
export const FT030: React.FC<z.infer<typeof FT030Schema>> = ({ theme, transparentBg, cueFrames, bubble, chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[1] ?? 40);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 30, padding: "0 72px" }}>
        <div style={{ padding: "24px 32px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, fontSize: 32, fontWeight: 800, opacity: 1 - p * 0.7 }}>{bubble}</div>
        <div style={{ padding: "30px 44px", borderRadius: t.radiusCard, backgroundColor: t.accent, color: t.onAccent, fontSize: 40, fontWeight: 900, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.85, 1])})` }}>{chapter}</div>
      </div>
    </FTStage>
  );
};

// FT031 (L81-B018-v2): 纵向胶囊清单逐项填入
export const FT031Schema = z.object({ ...FTBaseSchema, items: z.array(z.string()).default(["商业定位诊断", "标准化报价表", "正规企业主体", "财税风控护城河"]) });
export const FT031: React.FC<z.infer<typeof FT031Schema>> = ({ theme, transparentBg, cueFrames, items }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18, padding: "0 90px" }}>
        {items.map((it, i) => {
          const p = useCueSpring(frame, fps, cueFrames?.[i] ?? (6 + i * 16));
          return (
            <div key={i} style={{ padding: "24px 34px", borderRadius: t.radiusPill, backgroundColor: t.surface, border: `3px solid ${t.accent}`, boxShadow: t.cardShadow, fontSize: 34, fontWeight: 900, transform: `translateY(${interpolate(p, [0, 1], [36, 0])}px) scale(${p})`, opacity: p }}>
              ✓ {it}
            </div>
          );
        })}
      </div>
    </FTStage>
  );
};

// FT032 (L81-B020-v2): 单张作品扩展为多格图片墙
export const FT032Schema = z.object({ ...FTBaseSchema, titles: z.array(z.string()).default(["核心样本", "行业案例 A", "行业案例 B", "行业案例 C"]), imageUrl: z.string().default("") });
export const FT032: React.FC<z.infer<typeof FT032Schema>> = ({ theme, transparentBg, cueFrames, titles, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const expand = useCueSpring(frame, fps, cueFrames?.[1] ?? 32);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 64px" }}>
        <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {titles.slice(0, 4).map((tt, i) => (
            <div key={i} style={{ height: 260, borderRadius: t.radiusCard, overflow: "hidden", border: `${t.borderWidth}px solid ${t.borderStrong}`, opacity: i === 0 ? 1 : expand, transform: `scale(${i === 0 ? 1 : expand})` }}>
              <FTMediaBox imageUrl={i === 0 ? imageUrl : ""} label={tt} t={t} accent={i === 0} />
            </div>
          ))}
        </div>
      </div>
    </FTStage>
  );
};

// FT033 (L81-B035-v2): 四部手机并列展示设计结果
export const FT033Schema = z.object({ ...FTBaseSchema, screens: z.array(z.string()).default(["获客页", "报价页", "签约页", "交付页"]) });
export const FT033: React.FC<z.infer<typeof FT033Schema>> = ({ theme, transparentBg, cueFrames, screens }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, padding: "0 44px" }}>
        {screens.slice(0, 4).map((sc, i) => {
          const p = useCueSpring(frame, fps, cueFrames?.[i] ?? (6 + i * 12));
          return (
            <div key={i} style={{ flex: 1, height: 460, borderRadius: 28, backgroundColor: t.deviceBody, padding: 10, border: `2px solid ${t.borderStrong}`, transform: `translateY(${interpolate(p, [0, 1], [80, 0])}px)`, opacity: p }}>
              <div style={{ width: "100%", height: "100%", borderRadius: 20, backgroundColor: t.surface, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 26, fontWeight: 900, textAlign: "center", padding: 10 }}>{sc}</div>
            </div>
          );
        })}
      </div>
    </FTStage>
  );
};

// FT034 (L81-B042-v2): 三项业务词错位阶梯排列
export const FT034Schema = z.object({ ...FTBaseSchema, words: z.array(z.string()).default(["商业化定价", "企业化SOP", "合规化兜底"]) });
export const FT034: React.FC<z.infer<typeof FT034Schema>> = ({ theme, transparentBg, cueFrames, words }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const offsets = [-80, 0, 80];
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 26 }}>
        {words.slice(0, 3).map((w, i) => {
          const p = useCueSpring(frame, fps, cueFrames?.[i] ?? (6 + i * 16));
          return (
            <div key={i} style={{ padding: "26px 48px", borderRadius: t.radiusCard, backgroundColor: i === 2 ? t.accent : t.surface, color: i === 2 ? t.onAccent : t.ink, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, fontSize: 38, fontWeight: 900, transform: `translateX(${offsets[i] * p}px) scale(${p})`, opacity: p }}>{w}</div>
          );
        })}
      </div>
    </FTStage>
  );
};

// FT035 (L81-B066-v2): 多张竖卡逐个亮起展示重点
export const FT035Schema = z.object({ ...FTBaseSchema, cards: z.array(z.string()).default(["01 获客稳", "02 交付快", "03 利润厚"]) });
export const FT035: React.FC<z.infer<typeof FT035Schema>> = ({ theme, transparentBg, cueFrames, cards }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const s1 = useCueSpring(frame, fps, cueFrames?.[1] ?? 28);
  const s2 = useCueSpring(frame, fps, cueFrames?.[2] ?? 56);
  const active = Math.round(s1 + s2);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 20, padding: "0 56px" }}>
        {cards.slice(0, 3).map((c, i) => {
          const on = i === active;
          return (
            <div key={i} style={{ flex: 1, height: 420, borderRadius: t.radiusCard, backgroundColor: on ? t.accent : t.surface, color: on ? t.onAccent : t.inkMuted, border: `${t.borderWidth}px solid ${t.borderStrong}`, display: "flex", justifyContent: "center", alignItems: "center", padding: 20, textAlign: "center", fontSize: 34, fontWeight: 900, opacity: on ? 1 : 0.45, transform: `scale(${on ? 1.05 : 0.95})` }}>{c}</div>
          );
        })}
      </div>
    </FTStage>
  );
};

// FT036 (L81-B074-v2): 失败现象用三种图片状态对比
export const FT036Schema = z.object({ ...FTBaseSchema, states: z.array(z.string()).default(["缺资质：卡单", "私收款：风险", "低客单：内耗"]) });
export const FT036: React.FC<z.infer<typeof FT036Schema>> = ({ theme, transparentBg, cueFrames, states }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 20, padding: "0 72px" }}>
        {states.slice(0, 3).map((st, i) => {
          const p = useCueSpring(frame, fps, cueFrames?.[i] ?? (6 + i * 16));
          return (
            <div key={i} style={{ padding: "26px 32px", borderRadius: t.radiusCard, backgroundColor: t.dangerSoft, border: `3px solid ${t.danger}`, color: t.ink, fontSize: 34, fontWeight: 900, opacity: p, transform: `translateX(${interpolate(p, [0, 1], [-50, 0])}px)` }}>✕ {st}</div>
          );
        })}
      </div>
    </FTStage>
  );
};
