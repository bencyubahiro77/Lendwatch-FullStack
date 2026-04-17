import { StyleSheet } from "react-native";
import type { ThemeColors } from "../../utils/colors";

export function makeStyles(theme: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: theme.bg },

    glow1: {
      position: "absolute", top: -80, right: -60,
      width: 260, height: 260, borderRadius: 130,
      backgroundColor: theme.primaryGlow,
    },
    glow2: {
      position: "absolute", bottom: 140, left: -60,
      width: 200, height: 200, borderRadius: 100,
      backgroundColor: theme.purpleGlow,
    },

    safeArea: { flex: 1 },

    header: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 12,
      gap: 12,
    },
    topRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    titleWrap: { gap: 2 },
    title: {
      fontSize: 24,
      fontWeight: "900",
      letterSpacing: -0.5,
    },
    topActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    countBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
      borderWidth: 1,
    },
    countText: {
      fontSize: 12,
      fontWeight: "700",
    },
    addBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },

    searchRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    searchWrap: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      fontWeight: "500",
      padding: 0,
    },
    clearBtn: {
      padding: 2,
    },

    sortBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      borderWidth: 1,
      alignItems: "center",
      justifyContent: "center",
    },

    list: { flex: 1 },
    listContent: {
      paddingHorizontal: 20,
      paddingTop: 4,
      paddingBottom: 120,
      gap: 10,
    },

    loadMoreBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 14,
      marginTop: 4,
    },
    loadMoreText: {
      fontSize: 13,
      fontWeight: "600",
    },

    // Empty state
    empty: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      paddingBottom: 100,
    },
    emptyIconWrap: {
      width: 80,
      height: 80,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: "800",
      letterSpacing: -0.3,
    },
    emptySub: {
      fontSize: 13,
      textAlign: "center",
      paddingHorizontal: 40,
      lineHeight: 19,
    },

    // Access denied
    accessDenied: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 14,
      padding: 40,
    },
    accessDeniedIcon: {
      width: 80,
      height: 80,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    accessDeniedTitle: {
      fontSize: 20,
      fontWeight: "900",
      letterSpacing: -0.4,
      textAlign: "center",
    },
    accessDeniedSub: {
      fontSize: 14,
      textAlign: "center",
      lineHeight: 20,
    },
  });
}
