// ─── Credora Design System ────────────────────────────────────────────────────

export interface ThemeColors {
  // Backgrounds
  bg: string;
  bg2: string;
  bg3: string;

  // Brand
  primary: string;
  primaryBright: string;
  primaryGlow: string;
  purpleGlow: string;

  // Glass surfaces
  glassBg: string;
  glassBgMed: string;
  glassBgStrong: string;
  glassBorder: string;
  glassBorderStrong: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;

  // Accents
  accentBlue: string;
  accentGreen: string;
  accentAmber: string;
  accentPurple: string;
  accentGlowBlue: string;
  accentGlowGreen: string;
  accentGlowAmber: string;
  accentGlowPurple: string;

  // Status
  success: string;
  successGlass: string;
  error: string;
  errorGlass: string;
  errorBorder: string;
  warning: string;

  // Tab bar
  tabBarBg: string;
  tabBarBorder: string;
  tabBarActive: string;
  tabBarInactive: string;
}

export const DarkTheme: ThemeColors = {
  bg: "#030A14",
  bg2: "#071A2E",
  bg3: "#0D2444",

  primary: "#1361BD",
  primaryBright: "#2B87ED",
  primaryGlow: "rgba(19, 97, 189, 0.10)",
  purpleGlow: "rgba(100, 30, 220, 0.07)",

  glassBg: "rgba(255, 255, 255, 0.06)",
  glassBgMed: "rgba(255, 255, 255, 0.09)",
  glassBgStrong: "rgba(255, 255, 255, 0.14)",
  glassBorder: "rgba(255, 255, 255, 0.11)",
  glassBorderStrong: "rgba(255, 255, 255, 0.22)",

  textPrimary: "#FFFFFF",
  textSecondary: "rgba(255, 255, 255, 0.62)",
  textMuted: "rgba(255, 255, 255, 0.36)",

  accentBlue: "#2B87ED",
  accentGreen: "#34D399",
  accentAmber: "#FBBF24",
  accentPurple: "#A78BFA",
  accentGlowBlue: "rgba(43, 135, 237, 0.22)",
  accentGlowGreen: "rgba(52, 211, 153, 0.22)",
  accentGlowAmber: "rgba(251, 191, 36, 0.22)",
  accentGlowPurple: "rgba(167, 139, 250, 0.22)",

  success: "#34D399",
  successGlass: "rgba(52, 211, 153, 0.14)",
  error: "#F87171",
  errorGlass: "rgba(248, 113, 113, 0.12)",
  errorBorder: "rgba(248, 113, 113, 0.35)",
  warning: "#FBBF24",

  tabBarBg: "rgba(6, 14, 28, 0.55)",
  tabBarBorder: "rgba(255, 255, 255, 0.14)",
  tabBarActive: "#2B87ED",
  tabBarInactive: "rgba(255, 255, 255, 0.40)",
};

export const LightTheme: ThemeColors = {
  bg: "#F0F4FF",
  bg2: "#E8EEFF",
  bg3: "#FFFFFF",

  primary: "#1361BD",
  primaryBright: "#2B87ED",
  primaryGlow: "rgba(19, 97, 189, 0.07)",
  purpleGlow: "rgba(100, 30, 220, 0.04)",

  glassBg: "rgba(255, 255, 255, 0.65)",
  glassBgMed: "rgba(255, 255, 255, 0.75)",
  glassBgStrong: "rgba(255, 255, 255, 0.88)",
  glassBorder: "rgba(19, 97, 189, 0.12)",
  glassBorderStrong: "rgba(19, 97, 189, 0.22)",

  textPrimary: "#0F1419",
  textSecondary: "rgba(15, 20, 25, 0.65)",
  textMuted: "rgba(15, 20, 25, 0.38)",

  accentBlue: "#1361BD",
  accentGreen: "#059669",
  accentAmber: "#D97706",
  accentPurple: "#7C3AED",
  accentGlowBlue: "rgba(19, 97, 189, 0.14)",
  accentGlowGreen: "rgba(5, 150, 105, 0.14)",
  accentGlowAmber: "rgba(217, 119, 6, 0.14)",
  accentGlowPurple: "rgba(124, 58, 237, 0.14)",

  success: "#059669",
  successGlass: "rgba(5, 150, 105, 0.10)",
  error: "#DC2626",
  errorGlass: "rgba(220, 38, 38, 0.08)",
  errorBorder: "rgba(220, 38, 38, 0.30)",
  warning: "#D97706",

  tabBarBg: "rgba(245, 248, 255, 0.60)",
  tabBarBorder: "rgba(19, 97, 189, 0.18)",
  tabBarActive: "#1361BD",
  tabBarInactive: "rgba(15, 20, 25, 0.38)",
};

// Legacy alias — existing Login/Signup pages reference Colors.darkBg etc.
export const Colors = {
  darkBg: DarkTheme.bg,
  darkBg2: DarkTheme.bg2,
  darkBg3: DarkTheme.bg3,
  primary: DarkTheme.primary,
  primaryBright: DarkTheme.primaryBright,
  primaryGlow: DarkTheme.primaryGlow,
  purpleGlow: DarkTheme.purpleGlow,
  glassBg: DarkTheme.glassBg,
  glassBgMed: DarkTheme.glassBgMed,
  glassBgStrong: DarkTheme.glassBgStrong,
  glassBorder: DarkTheme.glassBorder,
  glassBorderStrong: DarkTheme.glassBorderStrong,
  white: "#FFFFFF",
  textPrimary: DarkTheme.textPrimary,
  textSecondary: DarkTheme.textSecondary,
  textMuted: DarkTheme.textMuted,
  accentBlue: DarkTheme.accentBlue,
  accentGreen: DarkTheme.accentGreen,
  accentAmber: DarkTheme.accentAmber,
  accentPurple: DarkTheme.accentPurple,
  accentGlowBlue: DarkTheme.accentGlowBlue,
  accentGlowGreen: DarkTheme.accentGlowGreen,
  accentGlowAmber: DarkTheme.accentGlowAmber,
  accentGlowPurple: DarkTheme.accentGlowPurple,
  success: DarkTheme.success,
  successGlass: DarkTheme.successGlass,
  error: DarkTheme.error,
  errorGlass: DarkTheme.errorGlass,
  errorBorder: DarkTheme.errorBorder,
  warning: DarkTheme.warning,
  // legacy light keys
  foreground: "#0F1419",
  muted: "#6B7280",
  border: "#E5E7EB",
  background: "#F8FAFF",
  primaryBg: "#EFF6FF",
  errorBg: "#FEF2F2",
  successBg: "#F0FDF4",
  orbWhite: "rgba(255,255,255,0.08)",
  orbWhiteFaint: "rgba(255,255,255,0.05)",
} as const;
