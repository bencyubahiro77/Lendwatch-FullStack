import React from "react";
import { View, StyleSheet } from "react-native";
import { useTheme } from "../../context/ThemeContext";

/**
 * Reusable background orb layer.
 * Drop inside any screen's root <View> with pointerEvents="none".
 */
export function BackgroundOrbs() {
  const { isDark } = useTheme();

  const blueOuter  = isDark ? "rgba(19, 97, 189, 0.08)"  : "rgba(19, 97, 189, 0.05)";
  const blueMid    = isDark ? "rgba(19, 97, 189, 0.12)"  : "rgba(19, 97, 189, 0.08)";
  const blueInner  = isDark ? "rgba(43, 135, 237, 0.16)" : "rgba(43, 135, 237, 0.10)";

  const purpleOuter = isDark ? "rgba(100, 30, 220, 0.05)" : "rgba(100, 30, 220, 0.03)";
  const purpleMid   = isDark ? "rgba(100, 30, 220, 0.09)" : "rgba(100, 30, 220, 0.05)";
  const purpleInner = isDark ? "rgba(120, 60, 240, 0.13)" : "rgba(120, 60, 240, 0.07)";

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={[styles.blueOuter,   { backgroundColor: blueOuter   }]} />
      <View style={[styles.blueMid,     { backgroundColor: blueMid     }]} />
      <View style={[styles.blueInner,   { backgroundColor: blueInner   }]} />
      <View style={[styles.purpleOuter, { backgroundColor: purpleOuter }]} />
      <View style={[styles.purpleMid,   { backgroundColor: purpleMid   }]} />
      <View style={[styles.purpleInner, { backgroundColor: purpleInner }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  blueOuter:   { position: "absolute", top: -180, left: -180, width: 480, height: 480, borderRadius: 240 },
  blueMid:     { position: "absolute", top: -90,  left: -90,  width: 300, height: 300, borderRadius: 150 },
  blueInner:   { position: "absolute", top: -20,  left: -20,  width: 160, height: 160, borderRadius: 80  },
  purpleOuter: { position: "absolute", bottom: -100, right: -150, width: 400, height: 400, borderRadius: 200 },
  purpleMid:   { position: "absolute", bottom: -40,  right: -70,  width: 260, height: 260, borderRadius: 130 },
  purpleInner: { position: "absolute", bottom: 30,   right: -20,  width: 140, height: 140, borderRadius: 70  },
});
