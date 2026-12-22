import { z } from "zod";

/**
 * Remotion 资产库主题 Token —— 唯一颜色来源。
 *
 * 颜色一律从两套 HTML Design Token 1:1 映射，严禁在组件里写死任何色值：
 *   - laochen（老陈深钴蓝）← 素材库/HTML动效模板/style_H/tokens.css   （深钴海蓝 + 奶油白 + 奶油黄 + 珊瑚橙，零绿零金）
 *   - jack   （Jack 白紫，剪映流 / 本地流共用）← 素材库/HTML动效模板/fast_jack/tokens.css （纯正白紫 + 朱红/翠绿语义色 ≤3%，零黄）
 * 字体栈 ← 素材库/HTML动效模板/engine/base_tokens.css
 *
 * 组件里需要颜色时只能用 t.xxx；黑白阴影 rgba(0,0,0,a) / rgba(255,255,255,a) 与 #FFFFFF 悬空字例外。
 * `npm run lint:colors` 会拦截任何写死色值。
 */

export const ThemeIdSchema = z.enum(["laochen", "jack"]);
export type ThemeId = z.infer<typeof ThemeIdSchema>;

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  /** 来源 Design Token 文件 */
  source: string;

  // ---------- 底色 ----------
  /** 全屏底色（transparentBg: false 时的纯色底） */
  bgCanvas: string;
  /** 全屏底渐变（transparentBg: false 时优先用这个） */
  bgFull: string;
  /** 卡片主面板（实色，0 透明 0 渐变） */
  surface: string;
  /** 卡片内子块 / 事实对照格 */
  surfaceSub: string;
  /** 深色块：结论条、深色标签条、设备暗面 */
  surfaceDark: string;
  border: string;
  borderStrong: string;

  // ---------- 文字 ----------
  /** 卡片主正文 */
  ink: string;
  /** 次级标签 */
  inkSecondary: string;
  /** 辅助说明 / 备注 */
  inkMuted: string;
  /** 压在 accent / danger / success 实色块上的文字 */
  onAccent: string;
  /** 压在 highlight 实色块上的文字 */
  onHighlight: string;
  /** 卡片外悬空大字（叠在视频上） */
  onVideo: string;

  // ---------- 品牌与语义 ----------
  /** 品牌主色：徽章、主柱、主进度、重点块 */
  accent: string;
  /** 品牌辅色：次级柱、次级描边 */
  accentSecondary: string;
  /** 品牌主色浅底：标签底、高亮面 */
  accentSoft: string;
  /** 高亮色：荧光笔、关键词、深底亮字 */
  highlight: string;
  /** 光晕（showGlow 为 true 时才用） */
  accentGlow: string;
  /** 警示 / 痛点 / 负向数据 / 报错 */
  danger: string;
  dangerSoft: string;
  /** 正向 / 通过 / 改造后数据（精品流无绿色，映射为深钴海蓝） */
  success: string;
  successSoft: string;
  /** 多序列图表色板（按顺序取） */
  chart: string[];

  // ---------- 道具材质 ----------
  /** 纸张：报纸、笔记本、小票、证书 */
  paper: string;
  /** 纸张上的文字 */
  paperInk: string;
  /** 印章 / 红章 */
  stamp: string;
  /** 设备机身（手机、电脑外壳） */
  deviceBody: string;
  /** 设备边框 / 屏幕黑边 */
  deviceBezel: string;
  /** 设备屏幕底色 */
  deviceScreen: string;
  /** 窗口左上角三圆点（关闭 / 最小化 / 全屏） */
  windowDots: [string, string, string];
  /** 全屏压暗遮罩 */
  dimBackdrop: string;
  gridColor: string;

  isDark: boolean;

  // ---------- 形态 ----------
  radiusCard: number;
  radiusInner: number;
  radiusPill: number;
  radiusTag: number;
  borderWidth: number;
  cardShadow: string;
  showGlow: boolean;
  showGrid: boolean;
}

export const THEMES: Record<ThemeId, ThemeTokens> = {
  laochen: {
    id: "laochen",
    name: "老陈深钴蓝",
    source: "素材库/HTML动效模板/style_H/tokens.css",
    bgCanvas: "#0A152C", // --h-navy-deep
    bgFull: "linear-gradient(160deg, #13254A 0%, #0A152C 100%)", // --h-bg
    surface: "#12244A", // 深钴夜蓝主卡（高不透明度暗卡，告别大白块贴片感）
    surfaceSub: "#1A3264", // 卡片内子块
    surfaceDark: "#0B1733", // 深色结论条/设备暗面
    border: "rgba(255, 255, 255, 0.14)",
    borderStrong: "rgba(255, 225, 105, 0.38)",
    ink: "#FFFDF7", // 奶油白主正文
    inkSecondary: "rgba(255, 253, 247, 0.80)",
    inkMuted: "rgba(255, 253, 247, 0.56)",
    onAccent: "#FFFFFF",
    onHighlight: "#0E1B36",
    onVideo: "#FFFFFF", // --h-on-video
    accent: "#2D5BFF", // 高亮钴蓝主色
    accentSecondary: "#60A5FA", // 浅钴蓝辅色
    accentSoft: "rgba(45, 91, 255, 0.18)",
    highlight: "#FFE169", // --h-yellow
    accentGlow: "rgba(45, 91, 255, 0.36)",
    danger: "#FF6B35", // --h-coral
    dangerSoft: "rgba(255, 107, 53, 0.18)",
    success: "#2D5BFF", // 精品流无绿色：正向结论 = 高亮钴蓝
    successSoft: "rgba(45, 91, 255, 0.18)",
    chart: ["#2D5BFF", "#60A5FA", "#FF6B35", "#FFE169"],
    paper: "#FFFDF7", // --h-cream（纸张道具仍保持奶油纸）
    paperInk: "#0E1B36",
    stamp: "#FF6B35", // --h-coral
    deviceBody: "#0A152C",
    deviceBezel: "#1A3264",
    deviceScreen: "#0E1B36",
    windowDots: ["#FF6B35", "#FFE169", "#60A5FA"],
    dimBackdrop: "rgba(9, 19, 42, 0.78)",
    gridColor: "rgba(255, 255, 255, 0.05)",
    isDark: true,
    radiusCard: 16, // --h-radius-panel
    radiusInner: 10, // --h-radius-inner
    radiusPill: 4, // --h-radius-tag（精品流方标，不用胶囊）
    radiusTag: 4,
    borderWidth: 1,
    cardShadow: "0 24px 64px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.14)", // --h-shadow-card
    showGlow: true,
    showGrid: true,
  },
  jack: {
    id: "jack",
    name: "Jack 白紫",
    source: "素材库/HTML动效模板/fast_jack/tokens.css",
    bgCanvas: "#FFFFFF", // 纯正白紫浅底（与 fast_jack / _backdrop_jack_v2.png 100% 统一）
    bgFull: "linear-gradient(165deg, #F5F6FC 0%, #FFFFFF 100%)",
    surface: "#FFFFFF", // --jf-surface
    surfaceSub: "#F8F9FC", // --jf-gray-50
    surfaceDark: "#130B33", // --jf-surface-dark
    border: "#E4E7F0", // --jf-gray-200
    borderStrong: "rgba(91, 61, 245, 0.26)", // --jf-primary-border
    ink: "#0F172A", // --jf-gray-900
    inkSecondary: "#334155", // --jf-gray-700
    inkMuted: "#64748B", // --jf-gray-500
    onAccent: "#FFFFFF",
    onHighlight: "#FFFFFF",
    onVideo: "#FFFFFF", // --jf-on-video
    accent: "#5B3DF5", // --jf-purple-500
    accentSecondary: "#7C5CFF", // --jf-purple-400
    accentSoft: "#F4F1FF", // --jf-purple-50
    highlight: "#7C5CFF", // --jf-purple-400
    accentGlow: "rgba(91, 61, 245, 0.34)", // --jf-shadow-primary
    danger: "#FF5C4D", // --jf-danger
    dangerSoft: "#FFF2F0", // --jf-danger-soft
    success: "#10B981", // --jf-success
    successSoft: "#ECFDF5", // --jf-success-soft
    chart: ["#4625E6", "#5B3DF5", "#7C5CFF", "#130B33"],
    paper: "#FFFFFF",
    paperInk: "#0F172A",
    stamp: "#FF5C4D", // --jf-danger
    deviceBody: "#130B33",
    deviceBezel: "#1E1546",
    deviceScreen: "#0F172A",
    windowDots: ["#FF5C4D", "#CFC4FF", "#7C5CFF"],
    dimBackdrop: "rgba(16, 12, 42, 0.84)", // --jf-dim-backdrop
    gridColor: "rgba(91, 61, 245, 0.08)",
    isDark: false,
    radiusCard: 14, // --jf-radius-card
    radiusInner: 10, // --jf-radius-inner
    radiusPill: 999, // --jf-radius-pill
    radiusTag: 6, // --jf-radius-tag
    borderWidth: 1,
    cardShadow:
      "0 2px 6px rgba(15, 23, 42, 0.08), 0 18px 42px rgba(19, 11, 51, 0.26)", // --jf-shadow-card
    showGlow: true,
    showGrid: false,
  },
};

/** 字体栈 ← engine/base_tokens.css（--base-font-display / --base-font-num） */
export const FONT_DISPLAY =
  "'Lantinghei SC', 'Hiragino Sans GB', 'PingFang SC', sans-serif";
export const FONT_MONO =
  "'DIN Alternate', 'Avenir Next', 'Helvetica Neue', sans-serif";

export const NOISE_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
