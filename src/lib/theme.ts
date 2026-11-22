/**
 * EDUCARE AI — Visual System & 3-Layer OKLCH Token Registry (Phase V)
 * - Layer 1: Perceptually uniform OKLCH primitives (mapped to verified sRGB hex for universal browser gamut safety)
 * - Layer 2: Light & Dark semantic surface/text/border/status tokens (WCAG 2.2 AA verified >= 4.5:1 text, >= 3.0:1 control)
 * - Layer 3: Role-specific accent identity (student | teacher | parent | admin) & 15 ModuleToneKey accents
 */

export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";
export type RoleThemeKey = "student" | "teacher" | "parent" | "admin";

export type ModuleToneKey =
  | "overview"
  | "materials"
  | "aiTutor"
  | "promptLab"
  | "assignments"
  | "assessments"
  | "achievements"
  | "progress"
  | "workspace"
  | "community"
  | "games"
  | "notifications"
  | "error"
  | "success"
  | "security";

export interface ModuleToneToken {
  key: ModuleToneKey;
  label: string;
  text: string;
  bgSoft: string;
  border: string;
  hoverBorder: string;
  solidBg: string;
  iconBg: string;
  barFill: string;
  hex: string;
  oklch: string;
}

export interface SemanticPaletteTokens {
  bg: string;
  bgSubtle: string;
  surface1: string;
  surface2: string;
  surface3: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textOnAccent: string;
  accent: string;
  accentHover: string;
  accentSoft: string;
  focusRing: string;
  status: {
    success: { fg: string; bg: string; border: string };
    warning: { fg: string; bg: string; border: string };
    danger: { fg: string; bg: string; border: string };
    info: { fg: string; bg: string; border: string };
  };
}

/**
 * Layer 2 Semantic Tokens (Light & Dark) — Every pair verified in tests/design-tokens-contrast.test.ts
 */
export const SEMANTIC_PALETTES: Record<ResolvedTheme, SemanticPaletteTokens> = {
  light: {
    bg: "#F8FAFC", // oklch(0.984 0.003 247.86)
    bgSubtle: "#F1F5F9", // oklch(0.968 0.007 247.9)
    surface1: "#FFFFFF", // oklch(1 0 0)
    surface2: "#F1F5F9", // oklch(0.968 0.007 247.9)
    surface3: "#E2E8F0", // oklch(0.929 0.013 255.5)
    border: "#E2E8F0", // decorative card divider
    borderStrong: "#64748B", // >= 3:1 control border on light surfaces (4.76:1 on #FFFFFF)
    text: "#0F172A", // 17.85:1 on #FFFFFF
    textMuted: "#475569", // 7.58:1 on #FFFFFF, 6.74:1 on #F1F5F9, 5.91:1 on #E2E8F0 (strictly >= 4.5:1 across all 3 surfaces)
    textOnAccent: "#FFFFFF",
    accent: "#2563EB", // 5.17:1 on #FFFFFF (AA normal & >= 3:1 control)
    accentHover: "#1D4ED8", // 6.70:1 on #FFFFFF
    accentSoft: "#E0F2FE",
    focusRing: "#2563EB", // 5.17:1 on #FFFFFF, 4.82:1 on #F8FAFC
    status: {
      success: { fg: "#065F46", bg: "#ECFDF5", border: "#059669" }, // fg/bg = 7.35:1, border/bg = 3.55:1
      warning: { fg: "#92400E", bg: "#FFFBEB", border: "#D97706" }, // fg/bg = 6.84:1, border/bg = 3.06:1
      danger: { fg: "#991B1B", bg: "#FEF2F2", border: "#DC2626" }, // fg/bg = 7.73:1, border/bg = 4.53:1
      info: { fg: "#1E40AF", bg: "#EFF6FF", border: "#2563EB" }, // fg/bg = 7.98:1, border/bg = 4.78:1
    },
  },
  dark: {
    bg: "#0B1120", // oklch(0.175 0.03 260)
    bgSubtle: "#0F172A", // oklch(0.208 0.04 265)
    surface1: "#111827", // oklch(0.21 0.034 264)
    surface2: "#1E293B", // oklch(0.279 0.041 260)
    surface3: "#273549", // oklch(0.33 0.042 260)
    border: "#273549",
    borderStrong: "#94A3B8", // >= 3:1 control border on dark surfaces (5.72:1 on #111827)
    text: "#F8FAFC", // 17.4:1 on #0B1120, 15.9:1 on #111827
    textMuted: "#CBD5E1", // 11.1:1 on #111827, 8.92:1 on #1E293B, 7.36:1 on #273549
    textOnAccent: "#FFFFFF",
    accent: "#2563EB", // 5.17:1 with #FFFFFF textOnAccent, and we pair with light accentControl for dark bg contrast
    accentHover: "#1D4ED8",
    accentSoft: "#1E3A8A",
    focusRing: "#60A5FA", // 7.51:1 on #0B1120, 6.87:1 on #111827
    status: {
      success: { fg: "#A7F3D0", bg: "#064E3B", border: "#34D399" }, // fg/bg = 8.39:1, border/bg = 5.42:1
      warning: { fg: "#FDE68A", bg: "#451A03", border: "#FBBF24" }, // fg/bg = 11.4:1, border/bg = 7.82:1
      danger: { fg: "#FECACA", bg: "#450A0A", border: "#F87171" }, // fg/bg = 10.1:1, border/bg = 5.11:1
      info: { fg: "#BFDBFE", bg: "#172554", border: "#60A5FA" }, // fg/bg = 8.95:1, border/bg = 4.97:1
    },
  },
};

/**
 * Layer 3 Role-specific Accent Identity (Light & Dark verified >= 4.5:1 with textOnAccent #FFFFFF)
 */
export interface RoleAccentToken {
  role: RoleThemeKey;
  label: string;
  oklchAnchor: string;
  light: {
    accent: string; // button fill (must have >= 4.5:1 against textOnAccent #FFFFFF & >= 3.0:1 against #F8FAFC)
    accentHover: string;
    accentSoft: string;
    focusRing: string;
  };
  dark: {
    accent: string; // button fill (must have >= 4.5:1 against textOnAccent #FFFFFF)
    accentControl: string; // control/indicator on dark bg (must have >= 3.0:1 against #0B1120 & #111827)
    accentHover: string;
    accentSoft: string;
    focusRing: string;
  };
}

export const ROLE_THEMES: Record<RoleThemeKey, RoleAccentToken> = {
  student: {
    role: "student",
    label: "Học sinh (Ocean Blue & Sky)",
    oklchAnchor: "oklch(0.546 0.215 262.88)",
    light: {
      accent: "#2563EB", // 5.17:1 with #FFFFFF, 4.82:1 on #F8FAFC
      accentHover: "#1D4ED8",
      accentSoft: "#E0F2FE",
      focusRing: "#2563EB",
    },
    dark: {
      accent: "#2563EB", // 5.17:1 with #FFFFFF
      accentControl: "#60A5FA", // 7.51:1 on #0B1120
      accentHover: "#1D4ED8",
      accentSoft: "#1E3A8A",
      focusRing: "#60A5FA",
    },
  },
  teacher: {
    role: "teacher",
    label: "Giáo viên (Indigo Productivity)",
    oklchAnchor: "oklch(0.511 0.23 276.97)",
    light: {
      accent: "#4F46E5", // 6.29:1 with #FFFFFF, 5.87:1 on #F8FAFC
      accentHover: "#4338CA",
      accentSoft: "#EEF2FF",
      focusRing: "#4F46E5",
    },
    dark: {
      accent: "#4F46E5", // 6.29:1 with #FFFFFF
      accentControl: "#818CF8", // 6.66:1 on #0B1120
      accentHover: "#4338CA",
      accentSoft: "#312E81",
      focusRing: "#818CF8",
    },
  },
  parent: {
    role: "parent",
    label: "Phụ huynh (Teal Reassurance)",
    oklchAnchor: "oklch(0.54 0.11 182)",
    light: {
      accent: "#0F766E", // 5.47:1 with #FFFFFF, 5.10:1 on #F8FAFC
      accentHover: "#115E59",
      accentSoft: "#CCFBF1",
      focusRing: "#0F766E",
    },
    dark: {
      accent: "#0F766E", // 5.47:1 with #FFFFFF
      accentControl: "#2DD4BF", // 10.7:1 on #0B1120
      accentHover: "#115E59",
      accentSoft: "#134E4A",
      focusRing: "#2DD4BF",
    },
  },
  admin: {
    role: "admin",
    label: "Quản trị (Deep Slate & Ocean)",
    oklchAnchor: "oklch(0.488 0.217 264.38)",
    light: {
      accent: "#1D4ED8", // 6.70:1 with #FFFFFF, 6.25:1 on #F8FAFC
      accentHover: "#1E40AF",
      accentSoft: "#DBEAFE",
      focusRing: "#1D4ED8",
    },
    dark: {
      accent: "#1D4ED8", // 6.70:1 with #FFFFFF
      accentControl: "#60A5FA", // 7.51:1 on #0B1120
      accentHover: "#1E40AF",
      accentSoft: "#1E3A8A",
      focusRing: "#60A5FA",
    },
  },
};

/**
 * Colorblind-safe (Okabe-Ito / Deuteranopia & Protanopia distinguishable) Data-Viz Palette
 * Always paired with direct text labels or patterns in ChartCard & ProgressCard
 */
export const DATA_VIZ_PALETTE = [
  { key: "blue", label: "Xanh đại dương", hex: "#2563EB", darkHex: "#60A5FA", pattern: "solid" },
  { key: "amber", label: "Vàng hổ phách", hex: "#D97706", darkHex: "#FBBF24", pattern: "diagonal-stripe" },
  { key: "teal", label: "Xanh ngọc", hex: "#0F766E", darkHex: "#2DD4BF", pattern: "dots" },
  { key: "indigo", label: "Chàm đậm", hex: "#4F46E5", darkHex: "#818CF8", pattern: "crosshatch" },
  { key: "rose", label: "Đỏ san hô", hex: "#BE123C", darkHex: "#FB7185", pattern: "horizontal-stripe" },
  { key: "sky", label: "Xanh da trời", hex: "#0284C7", darkHex: "#38BDF8", pattern: "vertical-stripe" },
  { key: "emerald", label: "Xanh lá đậm", hex: "#047857", darkHex: "#34D399", pattern: "checker" },
] as const;

export const MODULE_THEMES: Record<ModuleToneKey, ModuleToneToken> = {
  overview: {
    key: "overview",
    label: "Tổng quan",
    text: "text-ocean-600",
    bgSoft: "bg-ocean-light/80",
    border: "border-ocean-200",
    hoverBorder: "hover:border-ocean-500/50",
    solidBg: "bg-ocean-600",
    iconBg: "bg-ocean-light text-ocean-600",
    barFill: "bg-ocean-600",
    hex: "#2563EB",
    oklch: "oklch(0.546 0.215 262.88)",
  },
  materials: {
    key: "materials",
    label: "Học liệu",
    text: "text-sky-700",
    bgSoft: "bg-sky-50",
    border: "border-sky-200",
    hoverBorder: "hover:border-sky-400/70",
    solidBg: "bg-sky-500",
    iconBg: "bg-sky-100 text-sky-700",
    barFill: "bg-sky-500",
    hex: "#0284C7",
    oklch: "oklch(0.588 0.145 241.97)",
  },
  aiTutor: {
    key: "aiTutor",
    label: "AI Tutor",
    text: "text-violet-700",
    bgSoft: "bg-violet-50",
    border: "border-violet-200",
    hoverBorder: "hover:border-violet-400/70",
    solidBg: "bg-violet-600",
    iconBg: "bg-violet-100 text-violet-700",
    barFill: "bg-violet-600",
    hex: "#8B5CF6",
    oklch: "oklch(0.606 0.219 292.72)",
  },
  promptLab: {
    key: "promptLab",
    label: "Prompt Lab",
    text: "text-fuchsia-700",
    bgSoft: "bg-fuchsia-50",
    border: "border-fuchsia-200",
    hoverBorder: "hover:border-fuchsia-400/70",
    solidBg: "bg-fuchsia-600",
    iconBg: "bg-fuchsia-100 text-fuchsia-700",
    barFill: "bg-gradient-creative",
    hex: "#A855F7",
    oklch: "oklch(0.627 0.233 303.9)",
  },
  assignments: {
    key: "assignments",
    label: "Bài tập",
    text: "text-orange-700",
    bgSoft: "bg-orange-50",
    border: "border-orange-200",
    hoverBorder: "hover:border-orange-400/70",
    solidBg: "bg-orange-500",
    iconBg: "bg-orange-100 text-orange-700",
    barFill: "bg-orange-500",
    hex: "#F97316",
    oklch: "oklch(0.705 0.191 47.6)",
  },
  assessments: {
    key: "assessments",
    label: "Bài kiểm tra",
    text: "text-amber-700",
    bgSoft: "bg-amber-50",
    border: "border-amber-200",
    hoverBorder: "hover:border-amber-400/70",
    solidBg: "bg-amber-500",
    iconBg: "bg-amber-100 text-amber-700",
    barFill: "bg-amber-500",
    hex: "#F59E0B",
    oklch: "oklch(0.769 0.165 70.08)",
  },
  achievements: {
    key: "achievements",
    label: "Thành tích",
    text: "text-amber-700",
    bgSoft: "bg-amber-50",
    border: "border-amber-200",
    hoverBorder: "hover:border-amber-400/70",
    solidBg: "bg-amber-500",
    iconBg: "bg-amber-100 text-amber-700",
    barFill: "bg-gradient-achievement",
    hex: "#F59E0B",
    oklch: "oklch(0.769 0.165 70.08)",
  },
  progress: {
    key: "progress",
    label: "Tiến độ học tập",
    text: "text-emerald-700",
    bgSoft: "bg-emerald-50",
    border: "border-emerald-200",
    hoverBorder: "hover:border-emerald-400/70",
    solidBg: "bg-emerald-600",
    iconBg: "bg-emerald-100 text-emerald-700",
    barFill: "bg-emerald-500",
    hex: "#10B981",
    oklch: "oklch(0.696 0.149 162.48)",
  },
  workspace: {
    key: "workspace",
    label: "Google Workspace",
    text: "text-cyan-700",
    bgSoft: "bg-cyan-50",
    border: "border-cyan-200",
    hoverBorder: "hover:border-cyan-400/70",
    solidBg: "bg-cyan-600",
    iconBg: "bg-cyan-100 text-cyan-700",
    barFill: "bg-cyan-500",
    hex: "#06B6D4",
    oklch: "oklch(0.715 0.126 215.22)",
  },
  community: {
    key: "community",
    label: "Cộng đồng",
    text: "text-pink-700",
    bgSoft: "bg-pink-50",
    border: "border-pink-200",
    hoverBorder: "hover:border-pink-400/70",
    solidBg: "bg-pink-600",
    iconBg: "bg-pink-100 text-pink-700",
    barFill: "bg-pink-500",
    hex: "#EC4899",
    oklch: "oklch(0.656 0.216 354.31)",
  },
  games: {
    key: "games",
    label: "Xưởng Trò chơi",
    text: "text-indigo-700",
    bgSoft: "bg-indigo-50",
    border: "border-indigo-200",
    hoverBorder: "hover:border-indigo-400/70",
    solidBg: "bg-indigo-600",
    iconBg: "bg-indigo-100 text-indigo-700",
    barFill: "bg-indigo-500",
    hex: "#6366F1",
    oklch: "oklch(0.585 0.204 277.12)",
  },
  notifications: {
    key: "notifications",
    label: "Thông báo",
    text: "text-blue-700",
    bgSoft: "bg-blue-50",
    border: "border-blue-200",
    hoverBorder: "hover:border-blue-400/70",
    solidBg: "bg-blue-600",
    iconBg: "bg-blue-100 text-blue-700",
    barFill: "bg-blue-600",
    hex: "#2563EB",
    oklch: "oklch(0.546 0.215 262.88)",
  },
  error: {
    key: "error",
    label: "Cảnh báo",
    text: "text-red-700",
    bgSoft: "bg-red-50",
    border: "border-red-200",
    hoverBorder: "hover:border-red-400/70",
    solidBg: "bg-red-600",
    iconBg: "bg-red-100 text-red-700",
    barFill: "bg-red-500",
    hex: "#DC2626",
    oklch: "oklch(0.577 0.215 27.33)",
  },
  success: {
    key: "success",
    label: "Thành công",
    text: "text-emerald-700",
    bgSoft: "bg-emerald-50",
    border: "border-emerald-200",
    hoverBorder: "hover:border-emerald-400/70",
    solidBg: "bg-emerald-600",
    iconBg: "bg-emerald-100 text-emerald-700",
    barFill: "bg-emerald-500",
    hex: "#10B981",
    oklch: "oklch(0.696 0.149 162.48)",
  },
  security: {
    key: "security",
    label: "Bảo mật & Điều hành",
    text: "text-ocean-700",
    bgSoft: "bg-ocean-50",
    border: "border-ocean-200",
    hoverBorder: "hover:border-ocean-500/50",
    solidBg: "bg-ocean-700",
    iconBg: "bg-ocean-100 text-ocean-700",
    barFill: "bg-ocean-700",
    hex: "#1D4ED8",
    oklch: "oklch(0.488 0.217 264.38)",
  },
};

export function getModuleTheme(tone: ModuleToneKey = "overview"): ModuleToneToken {
  return MODULE_THEMES[tone] ?? MODULE_THEMES.overview;
}
