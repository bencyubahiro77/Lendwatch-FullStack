import React from "react";
import { TouchableOpacity, View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import type { StatCardColor } from "./StatCard";

interface QuickActionProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color?: StatCardColor;
  onPress?: () => void;
}

const COLOR_MAP = {
  blue:   { accent: "accentBlue",   glow: "accentGlowBlue" },
  green:  { accent: "accentGreen",  glow: "accentGlowGreen" },
  amber:  { accent: "accentAmber",  glow: "accentGlowAmber" },
  purple: { accent: "accentPurple", glow: "accentGlowPurple" },
  red:    { accent: "error",        glow: "errorGlass" },
} as const;

export function QuickAction({ icon, label, color = "blue", onPress }: QuickActionProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  const accentColor = theme[COLOR_MAP[color].accent as keyof typeof theme] as string;
  const glowColor = theme[COLOR_MAP[color].glow as keyof typeof theme] as string;

  return (
    <TouchableOpacity style={styles.wrap} onPress={onPress} activeOpacity={0.75}>
      <View
        style={[
          styles.circle,
          {
            backgroundColor: glowColor,
            borderColor: isDark ? theme.glassBorder : theme.glassBorderStrong,
          },
        ]}
      >
        <Ionicons name={icon} size={22} color={accentColor} />
      </View>
      <Text style={[styles.label, { color: theme.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 11,
    fontWeight: "500",
    textAlign: "center",
  },
});
