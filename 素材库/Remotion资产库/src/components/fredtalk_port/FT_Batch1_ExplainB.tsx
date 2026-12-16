import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { FONT_MONO, THEMES } from "../../themes/tokens";
import { FTBaseSchema, FTBrushHighlight, FTDarkPill, FTMediaBox, FTStage, FTWindow, useCueSpring } from "./FredTalkKit";

// FT037 (L81-C002-v2): 从一个起点建立信息矩阵
export const FT037Schema = z.object({ ...FTBaseSchema, root: z.string().default("个人手艺人"), nodes: z.array(z.string()).default(["品牌定位", "报价体系", "交付SOP", "财税合规"]) });
export const FT037: React.FC<z.infer<typeof FT037Schema>> = ({ theme, transparentBg, cueFrames, root, nodes }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const expand = useCueSpring(frame, fps, cueFrames?.[1] ?? 28);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 24, padding: "0 72px" }}>
        <FTDarkPill text={root} t={t} progress={useCueSpring(frame, fps, cueFrames?.[0] ?? 4)} />
        <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {nodes.slice(0, 4).map((n, i) => (
            <div key={i} style={{ padding: 28, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, fontSize: 32, fontWeight: 900, textAlign: "center", opacity: expand, transform: `scale(${expand})` }}>{n}</div>
          ))}
        </div>
      </div>
    </FTStage>
  );
};

// FT038 (L81-R001-v2): 主题文字放大交接日历窗口
export const FT038Schema = z.object({ ...FTBaseSchema, headline: z.string().default("30 天落地排期"), days: z.array(z.string()).default(["W1 主体搭建", "W2 SOP梳理", "W3 渠道上线", "W4 正式运转"]) });
export const FT038: React.FC<z.infer<typeof FT038Schema>> = ({ theme, transparentBg, cueFrames, headline, days }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[1] ?? 30);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 24, padding: "0 72px" }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: t.onVideo, transform: `scale(${interpolate(p, [0, 1], [1.2, 1])})` }}>{headline}</div>
        <FTWindow title="CALENDAR" t={t} style={{ width: "100%", height: 340, opacity: p, transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)` }}>
          <div style={{ padding: 24, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {days.map((d, i) => <div key={i} style={{ padding: 22, borderRadius: t.radiusInner, backgroundColor: t.surfaceSub, fontSize: 28, fontWeight: 800, textAlign: "center" }}>{d}</div>)}
          </div>
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT039 (L81-R005-v2): 数字展开为分类分支
export const FT039Schema = z.object({ ...FTBaseSchema, bigNum: z.string().default("3 大支柱"), branches: z.array(z.string()).default(["商业化", "企业化", "合规化"]) });
export const FT039: React.FC<z.infer<typeof FT039Schema>> = ({ theme, transparentBg, cueFrames, bigNum, branches }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const split = useCueSpring(frame, fps, cueFrames?.[1] ?? 32);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 28, padding: "0 72px" }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: t.accent, backgroundColor: t.surface, padding: "20px 44px", borderRadius: t.radiusCard, border: `${t.borderWidth}px solid ${t.borderStrong}` }}>{bigNum}</div>
        <div style={{ width: "100%", display: "flex", gap: 16 }}>
          {branches.map((b, i) => (
            <div key={i} style={{ flex: 1, padding: 26, borderRadius: t.radiusCard, backgroundColor: t.surfaceDark, color: t.onAccent, fontSize: 30, fontWeight: 900, textAlign: "center", opacity: split, transform: `translateY(${interpolate(split, [0, 1], [-24, 0])}px)` }}>{b}</div>
          ))}
        </div>
      </div>
    </FTStage>
  );
};

// FT040 (L81-R006-v2): 多种输入汇聚为统一入口
export const FT040Schema = z.object({ ...FTBaseSchema, inputs: z.array(z.string()).default(["法务", "财税", "品牌"]), hub: z.string().default("一站式全包交付") });
export const FT040: React.FC<z.infer<typeof FT040Schema>> = ({ theme, transparentBg, cueFrames, inputs, hub }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const merge = useCueSpring(frame, fps, cueFrames?.[1] ?? 34);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 28, padding: "0 72px" }}>
        <div style={{ display: "flex", gap: 18 }}>
          {inputs.map((inp, i) => <div key={i} style={{ padding: "18px 30px", borderRadius: t.radiusPill, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, fontSize: 30, fontWeight: 900, transform: `translateY(${merge * 30}px)` }}>{inp}</div>)}
        </div>
        <div style={{ width: "100%", padding: 34, borderRadius: t.radiusCard, backgroundColor: t.accent, color: t.onAccent, fontSize: 38, fontWeight: 900, textAlign: "center", opacity: merge, transform: `scale(${interpolate(merge, [0, 1], [0.85, 1])})` }}>⬇ {hub}</div>
      </div>
    </FTStage>
  );
};

// FT041 (L81-R028-v2): 多张参考图依次卷入，汇为结果
export const FT041Schema = z.object({ ...FTBaseSchema, refs: z.array(z.string()).default(["原料图 01", "原料图 02", "原料图 03"]), result: z.string().default("最终高定交付成片") });
export const FT041: React.FC<z.infer<typeof FT041Schema>> = ({ theme, transparentBg, cueFrames, refs, result }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const fold = useCueSpring(frame, fps, cueFrames?.[1] ?? 38);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 24, padding: "0 72px" }}>
        <div style={{ display: "flex", gap: 14, opacity: 1 - fold * 0.5 }}>
          {refs.map((r, i) => <div key={i} style={{ width: 240, height: 180, borderRadius: t.radiusCard, overflow: "hidden", border: `${t.borderWidth}px solid ${t.borderStrong}` }}><FTMediaBox label={r} t={t} /></div>)}
        </div>
        <FTDarkPill text={result} t={t} progress={fold} style={{ width: "100%" }} />
      </div>
    </FTStage>
  );
};

// FT042 (L81-R033-v2): 六格作品墙交接竖图并列
export const FT042Schema = z.object({ ...FTBaseSchema, gridItems: z.array(z.string()).default(["01", "02", "03", "04", "05", "06"]), pairLabels: z.array(z.string()).default(["方案 A", "方案 B"]) });
export const FT042: React.FC<z.infer<typeof FT042Schema>> = ({ theme, transparentBg, cueFrames, gridItems, pairLabels }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const sw = useCueSpring(frame, fps, cueFrames?.[1] ?? 38);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 64px" }}>
        <div style={{ position: "absolute", width: 880, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, opacity: 1 - sw }}>
          {gridItems.slice(0, 6).map((g, i) => <div key={i} style={{ height: 180, borderRadius: t.radiusInner, overflow: "hidden" }}><FTMediaBox label={g} t={t} /></div>)}
        </div>
        <div style={{ width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, opacity: sw, transform: `scale(${interpolate(sw, [0, 1], [0.85, 1])})` }}>
          {pairLabels.slice(0, 2).map((lb, i) => <div key={i} style={{ height: 420, borderRadius: t.radiusCard, overflow: "hidden", border: `${t.borderWidth}px solid ${t.borderStrong}` }}><FTMediaBox label={lb} t={t} accent={i === 1} /></div>)}
        </div>
      </div>
    </FTStage>
  );
};

// FT043 (N006-v2): 六格规则入口放大成章节并反转底色
export const FT043Schema = z.object({ ...FTBaseSchema, chapterTitle: z.string().default("核心原则 01"), bodyText: z.string().default("所有交付必须可量化、可验收") });
export const FT043: React.FC<z.infer<typeof FT043Schema>> = ({ theme, transparentBg, cueFrames, chapterTitle, bodyText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const inv = useCueSpring(frame, fps, cueFrames?.[1] ?? 36);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px" }}>
        <div style={{ width: "100%", padding: 48, borderRadius: t.radiusCard, backgroundColor: inv > 0.5 ? t.surfaceDark : t.surface, color: inv > 0.5 ? t.onAccent : t.ink, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow, display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 28, fontFamily: FONT_MONO, color: t.highlight, fontWeight: 900 }}>{chapterTitle}</div>
          <div style={{ fontSize: 40, fontWeight: 900 }}>{bodyText}</div>
        </div>
      </div>
    </FTStage>
  );
};

// FT044 (N008-v2): 商品旁的三个问题转为执行角色和作品
export const FT044Schema = z.object({ ...FTBaseSchema, subject: z.string().default("手艺产品"), questions: z.array(z.string()).default(["卖给谁？", "怎么定价？", "谁来交付？"]), roles: z.array(z.string()).default(["定位顾问", "交付主管", "财税专员"]) });
export const FT044: React.FC<z.infer<typeof FT044Schema>> = ({ theme, transparentBg, cueFrames, subject, questions, roles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const sw = useCueSpring(frame, fps, cueFrames?.[1] ?? 42);
  const activeList = sw > 0.5 ? roles : questions;
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 20, padding: "0 64px" }}>
        <div style={{ width: 300, height: 380, borderRadius: t.radiusCard, overflow: "hidden", border: `${t.borderWidth}px solid ${t.borderStrong}` }}><FTMediaBox label={subject} t={t} accent /></div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
          {activeList.map((txt, i) => <div key={i} style={{ padding: 24, borderRadius: t.radiusCard, backgroundColor: sw > 0.5 ? t.surfaceDark : t.surface, color: sw > 0.5 ? t.onAccent : t.ink, border: `${t.borderWidth}px solid ${t.borderStrong}`, fontSize: 30, fontWeight: 900 }}>{txt}</div>)}
        </div>
      </div>
    </FTStage>
  );
};

// FT045 (N044-v2): 商品大图压成附件，输入框被提到前景
export const FT045Schema = z.object({ ...FTBaseSchema, attachment: z.string().default("📎 原方案截图.png"), promptText: z.string().default("帮我按新主体重构报价与交付流程") });
export const FT045: React.FC<z.infer<typeof FT045Schema>> = ({ theme, transparentBg, cueFrames, attachment, promptText }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const shrink = useCueSpring(frame, fps, cueFrames?.[1] ?? 32);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 22, padding: "0 72px" }}>
        <div style={{ width: interpolate(shrink, [0, 1], [760, 420]), height: interpolate(shrink, [0, 1], [400, 90]), borderRadius: t.radiusCard, backgroundColor: t.surfaceSub, border: `${t.borderWidth}px solid ${t.borderStrong}`, display: "flex", justifyContent: "center", alignItems: "center", fontSize: 28, fontWeight: 800 }}>{attachment}</div>
        <div style={{ width: "100%", padding: 32, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `3px solid ${t.accent}`, boxShadow: t.cardShadow, fontSize: 32, fontWeight: 900, opacity: shrink }}>{promptText}</div>
      </div>
    </FTStage>
  );
};

// FT046 (N045-v2): 三张作品错峰上退，重置成两张对照图
export const FT046Schema = z.object({ ...FTBaseSchema, trio: z.array(z.string()).default(["旧版 1", "旧版 2", "旧版 3"]), pair: z.array(z.string()).default(["改造前", "改造后"]) });
export const FT046: React.FC<z.infer<typeof FT046Schema>> = ({ theme, transparentBg, cueFrames, trio, pair }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const sw = useCueSpring(frame, fps, cueFrames?.[1] ?? 38);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 64px" }}>
        <div style={{ position: "absolute", width: 880, display: "flex", gap: 16, opacity: 1 - sw, transform: `translateY(${-120 * sw}px)` }}>
          {trio.slice(0, 3).map((x, i) => <div key={i} style={{ flex: 1, height: 340, borderRadius: t.radiusCard, overflow: "hidden" }}><FTMediaBox label={x} t={t} /></div>)}
        </div>
        <div style={{ width: "100%", display: "flex", gap: 20, opacity: sw, transform: `scale(${interpolate(sw, [0, 1], [0.86, 1])})` }}>
          {pair.slice(0, 2).map((x, i) => <div key={i} style={{ flex: 1, height: 420, borderRadius: t.radiusCard, overflow: "hidden", border: `${t.borderWidth}px solid ${t.borderStrong}` }}><FTMediaBox label={x} t={t} accent={i === 1} /></div>)}
        </div>
      </div>
    </FTStage>
  );
};

// FT047 (N047-v2): 手机从局部近景退到全貌，再解锁进入聊天
export const FT047Schema = z.object({ ...FTBaseSchema, lockText: z.string().default("18:30 · 2 条新签约"), chatMsg: z.string().default("合同已签，定金已转公户") });
export const FT047: React.FC<z.infer<typeof FT047Schema>> = ({ theme, transparentBg, cueFrames, lockText, chatMsg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const pOut = useCueSpring(frame, fps, cueFrames?.[0] ?? 14);
  const pChat = useCueSpring(frame, fps, cueFrames?.[1] ?? 48);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center" }}>
        <div style={{ width: 460, height: 780, borderRadius: 48, backgroundColor: t.deviceBody, padding: 16, border: `3px solid ${t.borderStrong}`, transform: `scale(${interpolate(pOut, [0, 1], [1.35, 1])})` }}>
          <div style={{ width: "100%", height: "100%", borderRadius: 34, backgroundColor: t.surface, padding: 28, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 24 }}>
            <div style={{ fontSize: 30, fontWeight: 900, opacity: 1 - pChat }}>{lockText}</div>
            <div style={{ padding: 24, borderRadius: t.radiusCard, backgroundColor: t.accent, color: t.onAccent, fontSize: 30, fontWeight: 900, opacity: pChat, transform: `translateY(${interpolate(pChat, [0, 1], [30, 0])}px)` }}>{chatMsg}</div>
          </div>
        </div>
      </div>
    </FTStage>
  );
};

// FT048 (NMC01): 新闻关键词快闪 · 黄色笔刷与柔和阴影
export const FT048Schema = z.object({ ...FTBaseSchema, flashes: z.array(z.string()).default(["金税四期严查", "私户收款风险", "正规企业化转型", "全包合规落地"]) });
export const FT048: React.FC<z.infer<typeof FT048Schema>> = ({ theme, transparentBg, cueFrames, flashes }) => {
  const frame = useCurrentFrame();
  const t = THEMES[theme];
  const idx = Math.min(flashes.length - 1, Math.floor(frame / 22));
  const prog = interpolate(frame % 22, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px" }}>
        <div style={{ padding: "40px 44px", borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, boxShadow: t.cardShadow }}>
          <FTBrushHighlight text={flashes[idx]} progress={prog} t={t} fontSize={46} />
        </div>
      </div>
    </FTStage>
  );
};

// FT049 (R011-v2): 功能文字交接媒体展示
export const FT049Schema = z.object({ ...FTBaseSchema, feature: z.string().default("一键生成标准化合同"), mediaLabel: z.string().default("系统实操演示"), imageUrl: z.string().default("") });
export const FT049: React.FC<z.infer<typeof FT049Schema>> = ({ theme, transparentBg, cueFrames, feature, mediaLabel, imageUrl }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const p = useCueSpring(frame, fps, cueFrames?.[1] ?? 32);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 24, padding: "0 72px" }}>
        <FTDarkPill text={feature} t={t} progress={useCueSpring(frame, fps, cueFrames?.[0] ?? 4)} />
        <FTWindow title="MEDIA_DEMO" t={t} style={{ width: "100%", height: 420, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.88, 1])})` }}>
          <FTMediaBox imageUrl={imageUrl} label={mediaLabel} t={t} accent />
        </FTWindow>
      </div>
    </FTStage>
  );
};

// FT050 (R017-v2): 完整提示词窗口收束为一句方法公式
export const FT050Schema = z.object({ ...FTBaseSchema, longText: z.string().default("传统手艺人接单需要不断沟通报价、改方案、承担无限连带风险……"), formula: z.string().default("标准产品 + 企业主体 = 规模复制") });
export const FT050: React.FC<z.infer<typeof FT050Schema>> = ({ theme, transparentBg, cueFrames, longText, formula }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = THEMES[theme];
  const collapse = useCueSpring(frame, fps, cueFrames?.[1] ?? 42);
  return (
    <FTStage theme={theme} transparentBg={transparentBg}>
      <div style={{ position: "absolute", inset: 0, display: "flex", justifyContent: "center", alignItems: "center", padding: "0 72px" }}>
        <div style={{ position: "absolute", width: 840, padding: 38, borderRadius: t.radiusCard, backgroundColor: t.surface, border: `${t.borderWidth}px solid ${t.borderStrong}`, fontSize: 30, fontWeight: 700, opacity: 1 - collapse, transform: `scale(${1 - collapse * 0.2})` }}>{longText}</div>
        <FTDarkPill text={formula} t={t} progress={collapse} style={{ fontSize: 38, padding: "28px 40px", width: "100%" }} />
      </div>
    </FTStage>
  );
};
