import { StyleSheet } from "react-native";

// SettingsPage uses inline style props for all theme colors,
// so this file only contains layout/structural styles.
export const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 16 },

  orb: { position: "absolute", borderRadius: 999, opacity: 0.6 },

  header: { marginBottom: 28 },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerIconWrap: {
    width: 48, height: 48, borderRadius: 14,
    borderWidth: 1, alignItems: "center", justifyContent: "center",
  },
  headerTitle: { fontSize: 26, fontWeight: "700", letterSpacing: -0.5 },
  headerSub: { fontSize: 13, marginTop: 1 },

  sectionLabel: {
    fontSize: 11, fontWeight: "700",
    letterSpacing: 1.2, marginBottom: 8, marginLeft: 4,
  },

  card: { borderRadius: 18, borderWidth: 1, overflow: "hidden", marginBottom: 24 },

  row: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 16, paddingVertical: 14, gap: 12,
  },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: "500" },
  rowRight: { flexDirection: "row", alignItems: "center", gap: 6 },
  rowValue: { fontSize: 14 },

  divider: { height: 1, marginLeft: 62 },

  toggleTrack: { width: 52, height: 28, borderRadius: 14, borderWidth: 1, justifyContent: "center" },
  toggleThumb: {
    width: 22, height: 22, borderRadius: 11,
    alignItems: "center", justifyContent: "center", elevation: 3,
  },

  signInPrompt: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingVertical: 14, paddingHorizontal: 18,
    borderRadius: 14, borderWidth: 1, marginBottom: 8,
  },
  signInText: { fontSize: 15, fontWeight: "600" },

  signOut: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 14,
    borderRadius: 14, borderWidth: 1, marginBottom: 8,
  },
  signOutText: { fontSize: 15, fontWeight: "600", color: "#FFFFFF" },
});
