import { StyleSheet, Dimensions } from "react-native";
import type { ThemeColors } from "../../utils/colors";

const { height } = Dimensions.get("window");

export function makeStyles(theme: ThemeColors, isDark: boolean) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.bg },

    bgGlow1: {
      position: "absolute",
      top: -100, left: -80,
      width: 320, height: 320, borderRadius: 160,
      backgroundColor: theme.primaryGlow,
    },
    bgGlow2: {
      position: "absolute",
      bottom: -40, right: -60,
      width: 260, height: 260, borderRadius: 130,
      backgroundColor: theme.purpleGlow,
    },
    bgGlow3: {
      position: "absolute",
      top: "45%", right: -40,
      width: 200, height: 200, borderRadius: 100,
      backgroundColor: isDark ? "rgba(43,135,237,0.10)" : "rgba(19,97,189,0.06)",
    },

    safeArea: { flex: 1 },
    backBtn: {
      flexDirection: "row", alignItems: "center", gap: 6,
      paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4,
      alignSelf: "flex-start",
    },
    backBtnText: { fontSize: 14, color: theme.textSecondary, fontWeight: "500" },

    scrollContent: {
      paddingHorizontal: 20,
      paddingBottom: 32,
      flexGrow: 1,
      justifyContent: "center",
      minHeight: height * 0.8,
    },

    // ── Logo ──
    logoSection: { alignItems: "center", marginBottom: 28 },
    logoIconOuter: {
      width: 64, height: 64, borderRadius: 20,
      backgroundColor: theme.glassBgMed,
      borderWidth: 1, borderColor: theme.glassBorderStrong,
      alignItems: "center", justifyContent: "center",
      marginBottom: 10,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35, shadowRadius: 14, elevation: 6,
    },
    logoIconInner: {
      width: 48, height: 48, borderRadius: 14,
      backgroundColor: theme.primary,
      alignItems: "center", justifyContent: "center",
    },
    logoText: {
      fontSize: 20, fontWeight: "700",
      color: theme.textPrimary, letterSpacing: -0.4,
    },

    // ── Card ──
    card: {
      backgroundColor: theme.glassBgMed,
      borderWidth: 1, borderColor: theme.glassBorderStrong,
      borderRadius: 28, padding: 26, overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 16 },
      shadowOpacity: isDark ? 0.4 : 0.12,
      shadowRadius: 32, elevation: 16,
    },
    cardGlow: {
      position: "absolute", top: -50, left: -50,
      width: 180, height: 180, borderRadius: 90,
      backgroundColor: theme.primaryGlow,
    },
    cardTitle: {
      fontSize: 26, fontWeight: "800",
      color: theme.textPrimary, letterSpacing: -0.5, marginBottom: 6,
    },
    cardSub: { fontSize: 14, color: theme.textMuted, lineHeight: 22, marginBottom: 20 },
    emailHighlight: { color: theme.textPrimary, fontWeight: "600" },

    // ── Error ──
    errorBox: {
      flexDirection: "row", alignItems: "center", gap: 8,
      backgroundColor: theme.errorGlass,
      borderWidth: 1, borderColor: theme.errorBorder,
      borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 16,
    },
    errorText: { flex: 1, color: theme.error, fontSize: 13 },

    fields: { gap: 0 },
    fieldGap: { height: 14 },

    // ── Submit ──
    submitBtn: {
      flexDirection: "row", alignItems: "center", justifyContent: "center",
      backgroundColor: theme.primary,
      height: 52, borderRadius: 16, marginTop: 20,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.55, shadowRadius: 18, elevation: 10,
    },
    submitDisabled: { opacity: 0.45 },
    submitBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },

    // ── OTP ──
    otpIconRow: { alignItems: "center", marginBottom: 14 },
    otpIconBg: {
      width: 60, height: 60, borderRadius: 18,
      backgroundColor: isDark ? "rgba(43,135,237,0.14)" : "rgba(19,97,189,0.10)",
      borderWidth: 1,
      borderColor: isDark ? "rgba(43,135,237,0.3)" : "rgba(19,97,189,0.20)",
      alignItems: "center", justifyContent: "center",
    },
    otpWrapper: { marginVertical: 20 },
    resendRow: { alignItems: "center", marginTop: 14 },
    timerText: { fontSize: 13, color: theme.textMuted },
    timerHighlight: { color: theme.accentBlue, fontWeight: "700" },
    resendBtn: {
      flexDirection: "row", alignItems: "center", gap: 6,
      paddingVertical: 7, paddingHorizontal: 14, borderRadius: 100,
      backgroundColor: isDark ? "rgba(43,135,237,0.10)" : "rgba(19,97,189,0.08)",
      borderWidth: 1,
      borderColor: isDark ? "rgba(43,135,237,0.2)" : "rgba(19,97,189,0.18)",
    },
    resendBtnText: { fontSize: 13, color: theme.accentBlue, fontWeight: "600" },
    changeEmailBtn: {
      flexDirection: "row", alignItems: "center", gap: 5,
      justifyContent: "center", marginTop: 10, paddingVertical: 6,
    },
    changeEmailText: { fontSize: 13, color: theme.textMuted },

    // ── Footer ──
    cardDivider: { height: 1, backgroundColor: theme.glassBorder, marginVertical: 18 },
    footerRow: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
    footerText: { fontSize: 13, color: theme.textMuted },
    footerAction: { fontSize: 13, color: theme.accentBlue, fontWeight: "700" },

    // ── Trust badges ──
    trustRow: { flexDirection: "row", justifyContent: "center", gap: 16, marginTop: 24 },
    trustBadge: { flexDirection: "row", alignItems: "center", gap: 5 },
    trustText: { fontSize: 11, color: theme.textMuted },
  });
}
