import type { ThemeColors } from "../../utils/colors";

// ─── Static data that doesn't depend on theme ────────────────────────────────

export const SPARKLINE = [40, 65, 50, 75, 55, 85, 70, 90, 78, 95];

export const STATS = [
  { val: "50+", lbl: "Active Lenders" },
  { val: "99.9%", lbl: "Uptime" },
  { val: "40%", lbl: "Fewer Defaults" },
] as const;

export const STEPS = [
  { n: "01", title: "Create Account", body: "Free sign-up in under 2 minutes" },
  { n: "02", title: "Add Borrowers", body: "Import or manually add borrowers" },
  { n: "03", title: "Track Loans", body: "Automated repayment monitoring" },
  { n: "04", title: "Get Paid", body: "Instant MoMo payment settlement" },
] as const;

// ─── Theme-dependent data (accent colors come from active theme) ──────────────

export function getFeatures(theme: ThemeColors) {
  return [
    {
      icon: "trending-up" as const,
      title: "Smart Tracking",
      desc: "Real-time loan portfolio monitoring with automated alerts",
      accent: theme.accentBlue,
      glow: theme.accentGlowBlue,
    },
    {
      icon: "shield-checkmark" as const,
      title: "Bank Security",
      desc: "Enterprise encryption protecting every transaction",
      accent: theme.accentAmber,
      glow: theme.accentGlowAmber,
    },
    {
      icon: "phone-portrait" as const,
      title: "MoMo Pay",
      desc: "Instant MTN Mobile Money payment collection",
      accent: theme.accentGreen,
      glow: theme.accentGlowGreen,
    },
    {
      icon: "analytics" as const,
      title: "AI Insights",
      desc: "Predictive risk scoring to reduce defaults",
      accent: theme.accentPurple,
      glow: theme.accentGlowPurple,
    },
  ];
}

export const TRUST_BADGES = [
  { icon: "shield-checkmark-outline" as const, text: "Encrypted" },
  { icon: "flash-outline" as const, text: "MoMo Ready" },
  { icon: "lock-closed-outline" as const, text: "Secure" },
] as const;

export const BORROWER_INITIALS = ["S", "J", "M", "A"] as const;
