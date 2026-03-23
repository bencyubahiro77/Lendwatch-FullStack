import { StyleSheet } from "react-native";
import type { ThemeColors } from "../../utils/colors";

export function makeStyles(theme: ThemeColors, isDark: boolean) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.bg },

    bgGlow1: {
      position: "absolute",
      top: -80, left: -80,
      width: 300, height: 300, borderRadius: 150,
      backgroundColor: theme.primaryGlow,
    },
    bgGlow2: {
      position: "absolute",
      bottom: -40, right: -60,
      width: 260, height: 260, borderRadius: 130,
      backgroundColor: theme.purpleGlow,
    },

    safeArea: { flex: 1 },
    topBar: {
      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4,
    },
    backBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 4 },
    backBtnText: { fontSize: 14, color: theme.textSecondary, fontWeight: "500" },
    signInLink: { fontSize: 14, color: theme.accentBlue, fontWeight: "600" },

    scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },

    // ── Logo ──
    logoSection: { alignItems: "center", paddingVertical: 20 },
    logoIconOuter: {
      width: 60, height: 60, borderRadius: 18,
      backgroundColor: theme.glassBgMed,
      borderWidth: 1, borderColor: theme.glassBorderStrong,
      alignItems: "center", justifyContent: "center",
      marginBottom: 10,
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35, shadowRadius: 14, elevation: 6,
    },
    logoIconInner: {
      width: 44, height: 44, borderRadius: 13,
      backgroundColor: theme.primary,
      alignItems: "center", justifyContent: "center",
    },
    logoText: {
      fontSize: 20, fontWeight: "700",
      color: theme.textPrimary, letterSpacing: -0.4, marginBottom: 4,
    },
    logoSub: { fontSize: 13, color: theme.textMuted },

    // ── Card ──
    card: {
      backgroundColor: theme.glassBgMed,
      borderWidth: 1, borderColor: theme.glassBorderStrong,
      borderRadius: 28, padding: 24, overflow: "hidden",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: isDark ? 0.35 : 0.10,
      shadowRadius: 28, elevation: 14,
    },
    cardGlow: {
      position: "absolute", top: -60, right: -60,
      width: 200, height: 200, borderRadius: 100,
      backgroundColor: theme.primaryGlow,
    },

    // ── Error ──
    errorBox: {
      flexDirection: "row", alignItems: "center", gap: 8,
      backgroundColor: theme.errorGlass,
      borderWidth: 1, borderColor: theme.errorBorder,
      borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 16,
    },
    errorText: { flex: 1, color: theme.error, fontSize: 13 },

    gap: { height: 14 },

    // ── Phone ──
    fieldLabel: { fontSize: 13, fontWeight: "500", color: theme.textSecondary, marginBottom: 7 },
    required: { color: theme.error },
    phoneRow: { flexDirection: "row", gap: 8 },
    prefixBtn: {
      flexDirection: "row", alignItems: "center", gap: 5,
      borderWidth: 1, borderColor: theme.glassBorder,
      borderRadius: 14, paddingHorizontal: 12, paddingVertical: 14,
      backgroundColor: theme.glassBg,
    },
    prefixBtnOpen: { borderColor: theme.accentBlue },
    prefixBtnText: { fontSize: 14, fontWeight: "600", color: theme.textPrimary },
    phoneInput: {
      flex: 1, borderWidth: 1, borderRadius: 14,
      paddingHorizontal: 16, paddingVertical: 14,
      fontSize: 15, color: theme.textPrimary,
      backgroundColor: theme.glassBg,
    },
    inputNormal: { borderColor: theme.glassBorder },
    inputErr: { borderColor: theme.errorBorder },
    prefixDropdown: {
      marginTop: 6,
      backgroundColor: theme.bg3,
      borderWidth: 1, borderColor: theme.glassBorderStrong,
      borderRadius: 14, overflow: "hidden",
    },
    prefixOption: {
      flexDirection: "row", alignItems: "center", justifyContent: "space-between",
      paddingHorizontal: 16, paddingVertical: 12,
      borderBottomWidth: 1, borderBottomColor: theme.glassBorder,
    },
    prefixOptionActive: {
      backgroundColor: isDark ? "rgba(43,135,237,0.10)" : "rgba(19,97,189,0.08)",
    },
    prefixOptionText: { fontSize: 14, color: theme.textSecondary },
    prefixOptionTextActive: { color: theme.accentBlue, fontWeight: "700" },
    fieldError: { color: theme.error, fontSize: 12, marginTop: 5, marginLeft: 2 },

    // ── Password Strength ──
    strengthRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 },
    strengthBars: { flex: 1, flexDirection: "row", gap: 4 },
    strengthBar: { flex: 1, height: 3, borderRadius: 2 },
    strengthLabel: { fontSize: 11, fontWeight: "700", minWidth: 36, textAlign: "right" },

    // ── Submit ──
    submitBtn: {
      backgroundColor: theme.primary,
      height: 52, borderRadius: 16,
      alignItems: "center", justifyContent: "center",
      shadowColor: theme.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.55, shadowRadius: 18, elevation: 10,
    },
    submitDisabled: { opacity: 0.45 },
    submitBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 15 },

    // ── Footer ──
    cardDivider: { height: 1, backgroundColor: theme.glassBorder, marginVertical: 18 },
    footerRow: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
    footerText: { fontSize: 13, color: theme.textMuted },
    footerAction: { fontSize: 13, color: theme.accentBlue, fontWeight: "700" },

    terms: {
      fontSize: 11, color: theme.textMuted,
      textAlign: "center", lineHeight: 18, marginTop: 18, paddingHorizontal: 10,
    },
    termsLink: { color: theme.accentBlue, textDecorationLine: "underline" },
  });
}
