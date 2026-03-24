import { StyleSheet, Platform } from "react-native";

export const AI_BTN_SIZE  = 64;
export const SIDE_PAD     = 12;
export const GAP          = 8;
export const CIRCLE_SIZE  = 50;  // active indicator circle diameter

export const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 28 : 16,
    left: SIDE_PAD,
    right: SIDE_PAD,
    flexDirection: "row",
    alignItems: "center",
    gap: GAP,
    zIndex: 999,
  },

  pillOuter: {
    flex: 1,
    borderRadius: 36,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.30,
    shadowRadius: 28,
    elevation: 16,
  },

  blurFill: {
    flex: 1,
    borderRadius: 36,
    overflow: "hidden",
  },

  // Hairline shimmer at top of glass
  topHighlight: {
    position: "absolute",
    top: 0,
    left: 20,
    right: 20,
    height: 1,
  },

  tabRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 4,
  },

  tabWrap: { flex: 1 },

  tab: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    gap: 4,
  },

  // Sliding active circle — absolute, centered behind the icon
  activeCard: {
    position: "absolute",
    top: 5,
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
  },

  label: {
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 0.1,
  },

  labelActive: {
    fontWeight: "700",
  },

  // AI button
  aiBtn: {
    width: AI_BTN_SIZE,
    height: AI_BTN_SIZE,
    borderRadius: AI_BTN_SIZE / 2,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.30,
    shadowRadius: 16,
    elevation: 12,
  },

  aiBtnInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
