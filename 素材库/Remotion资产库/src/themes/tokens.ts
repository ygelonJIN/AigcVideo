import { z } from "zod";

export const ThemeIdSchema = z.enum(["apple_dark", "jack_purple", "editorial_gold"]);
export type ThemeId = z.infer<typeof ThemeIdSchema>;

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  bgCanvas: string;
  surface: string;
  surfaceSub: string;
  border: string;
  borderStrong: string;
  ink: string;
  inkMuted: string;
  accent: string;
  accentSecondary: string;
  accentGlow: string;
  danger: string;
  success: string;
  gridColor: string;
  isDark: boolean;
  /** 形态与质感 Token（不同皮肤一键切换圆角/边框/阴影/光斑） */
  radiusCard: number;
  radiusInner: number;
  radiusPill: number;
  borderWidth: number;
  cardShadow: string;
  showGlow: boolean;
  showGrid: boolean;
}

export const THEMES: Record<ThemeId, ThemeTokens> = {
  apple_dark: {
    id: "apple_dark",
    name: "Apple 深空高定暗黑",
    bgCanvas: "#05060B",
    surface: "rgba(18, 20, 30, 0.88)",
    surfaceSub: "rgba(28, 31, 46, 0.90)",
    border: "rgba(255, 255, 255, 0.12)",
    borderStrong: "rgba(255, 255, 255, 0.24)",
    ink: "#F8FAFC",
    inkMuted: "#94A3B8",
    accent: "#6366F1",
    accentSecondary: "#38BDF8",
    accentGlow: "rgba(99, 102, 241, 0.45)",
    danger: "#FF5C4D",
    success: "#22C55E",
    gridColor: "rgba(255, 255, 255, 0.06)",
    isDark: true,
    radiusCard: 28,
    radiusInner: 18,
    radiusPill: 999,
    borderWidth: 2,
    cardShadow: "0 36px 90px rgba(0, 0, 0, 0.48)",
    showGlow: true,
    showGrid: true,
  },
  jack_purple: {
    id: "jack_purple",
    name: "Jack 电光白紫",
    bgCanvas: "#0C0A1D",
    surface: "rgba(255, 255, 255, 0.96)",
    surfaceSub: "rgba(243, 240, 255, 0.96)",
    border: "rgba(91, 61, 245, 0.22)",
    borderStrong: "rgba(91, 61, 245, 0.55)",
    ink: "#121026",
    inkMuted: "#5E5B7A",
    accent: "#5B3DF5",
    accentSecondary: "#9B87FF",
    accentGlow: "rgba(124, 92, 255, 0.45)",
    danger: "#FF5C4D",
    success: "#16A34A",
    gridColor: "rgba(91, 61, 245, 0.09)",
    isDark: false,
    radiusCard: 16,
    radiusInner: 12,
    radiusPill: 999,
    borderWidth: 1.5,
    cardShadow: "0 24px 64px rgba(91, 61, 245, 0.16)",
    showGlow: true,
    showGrid: true,
  },
  editorial_gold: {
    id: "editorial_gold",
    name: "精品流杂志黑金",
    bgCanvas: "#0B0D14",
    surface: "rgba(20, 23, 33, 0.92)",
    surfaceSub: "rgba(31, 35, 48, 0.92)",
    border: "rgba(245, 196, 81, 0.22)",
    borderStrong: "rgba(245, 196, 81, 0.55)",
    ink: "#F8F6F0",
    inkMuted: "#A8A498",
    accent: "#F5C451",
    accentSecondary: "#FF8C42",
    accentGlow: "rgba(245, 196, 81, 0.38)",
    danger: "#FF5C4D",
    success: "#34D399",
    gridColor: "rgba(245, 196, 81, 0.07)",
    isDark: true,
    radiusCard: 8,
    radiusInner: 6,
    radiusPill: 4,
    borderWidth: 1,
    cardShadow: "0 16px 40px rgba(0, 0, 0, 0.36)",
    showGlow: false,
    showGrid: false,
  },
};

export const FONT_DISPLAY =
  "'PingFang SC', 'Hiragino Sans GB', 'SF Pro Display', 'Helvetica Neue', sans-serif";
export const FONT_MONO =
  "'SF Mono', 'DIN Alternate', 'Avenir Next', Menlo, monospace";

export const NOISE_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
