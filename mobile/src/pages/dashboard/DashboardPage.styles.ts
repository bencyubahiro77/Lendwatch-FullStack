import { StyleSheet } from "react-native";
import type { ThemeColors } from "../../utils/colors";

export function makeStyles(theme: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.bg },

    glow1: {
      position: "absolute",
      top: -80, left: -80,
      width: 280, height: 280, borderRadius: 140,
      backgroundColor: theme.primaryGlow,
    },
    glow2: {
      position: "absolute",
      bottom: 160, right: -60,
      width: 220, height: 220, borderRadius: 110,
      backgroundColor: theme.purpleGlow,
    },

    safeArea: { flex: 1 },

    topBar: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 10,
    },
    topBarLeft: { flex: 1 },
    dateLabel: {
      fontSize: 13,
      fontWeight: "600",
      letterSpacing: 0.2,
    },
    topBarRight: { flexDirection: "row", gap: 8, alignItems: "center" },

    newLoanBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 12,
    },
    newLoanText: {
      color: "#FFFFFF",
      fontSize: 13,
      fontWeight: "700",
    },

    iconBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      borderWidth: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    notifDot: {
      position: "absolute",
      top: 8,
      right: 8,
      width: 8,
      height: 8,
      borderRadius: 4,
    },

    loadingWrap: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      paddingBottom: 80,
    },
    errorText: {
      fontSize: 14,
      textAlign: "center",
      paddingHorizontal: 40,
    },
    retryBtn: {
      paddingHorizontal: 20,
      paddingVertical: 10,
    },

    scroll: { flex: 1 },
    scrollContent: {
      paddingHorizontal: 20,
      paddingTop: 4,
      paddingBottom: 120,
      gap: 24,
    },

    section: { gap: 0 },

    statsGrid: { gap: 10 },
    statsRow: { flexDirection: "row", gap: 10 },

    activityCard: {
      borderRadius: 16,
      borderWidth: 1,
      paddingHorizontal: 14,
    },

    portfolioCard: {
      borderRadius: 18,
      borderWidth: 1,
      padding: 16,
      gap: 12,
    },
    portfolioTop: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    portfolioLabel: {
      fontSize: 11,
      fontWeight: "600",
      letterSpacing: 0.4,
      textTransform: "uppercase",
    },
    portfolioBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
    },
    portfolioBadgeText: {
      fontSize: 11,
      fontWeight: "700",
    },
    portfolioValue: {
      fontSize: 32,
      fontWeight: "900",
      letterSpacing: -1,
    },
    portfolioSub: {
      fontSize: 12,
      fontWeight: "500",
    },
    portfolioDivider: {
      height: 1,
    },
    portfolioMetaRow: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    portfolioMetaItem: { gap: 2 },
    portfolioMetaValue: {
      fontSize: 16,
      fontWeight: "800",
      letterSpacing: -0.3,
    },
    portfolioMetaLabel: {
      fontSize: 11,
      fontWeight: "400",
    },
  });
}
