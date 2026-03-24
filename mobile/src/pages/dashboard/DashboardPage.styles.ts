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
      bottom: 100, right: -60,
      width: 220, height: 220, borderRadius: 110,
      backgroundColor: theme.purpleGlow,
    },
    safeArea: { flex: 1 },
    topBar: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 4,
    },
    settingsBtn: {
      width: 40, height: 40,
      borderRadius: 12,
      borderWidth: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    content: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 24,
      paddingBottom: 100, // room for tab bar
    },
    greeting: {
      fontSize: 28,
      fontWeight: "800",
      letterSpacing: -0.5,
      textAlign: "center",
    },
    sub: {
      fontSize: 14,
      marginTop: 8,
      textAlign: "center",
    },
  });
}
