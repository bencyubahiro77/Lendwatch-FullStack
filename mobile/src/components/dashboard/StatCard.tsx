import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";

export type StatCardColor = "blue" | "green" | "amber" | "purple" | "red";

interface StatCardProps {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  color?: StatCardColor;
  trend?: { value: number; direction: "up" | "down" };
  subtitle?: string;
}

const COLOR_MAP = {
  blue:   { accent: "accentBlue",   glow: "accentGlowBlue" },
  green:  { accent: "accentGreen",  glow: "accentGlowGreen" },
  amber:  { accent: "accentAmber",  glow: "accentGlowAmber" },
  purple: { accent: "accentPurple", glow: "accentGlowPurple" },
  red:    { accent: "error",        glow: "errorGlass" },
} as const;

export function StatCard({
  label,
  value,
  icon,
  color = "blue",
  trend,
  subtitle,
}: StatCardProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  const accentColor = theme[COLOR_MAP[color].accent as keyof typeof theme] as string;
  const glowColor = theme[COLOR_MAP[color].glow as keyof typeof theme] as string;

  const trendColor =
    !trend ? theme.textMuted :
    color === "red"
      ? (trend.direction === "up" ? theme.error : theme.success)
      : (trend.direction === "up" ? theme.success : theme.error);

  const trendIcon = trend?.direction === "up" ? "arrow-up" : "arrow-down";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: isDark ? theme.glassBg : theme.glassBgStrong,
          borderColor: theme.glassBorder,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: glowColor }]}>
        <Ionicons name={icon} size={18} color={accentColor} />
      </View>

      <Text style={[styles.value, { color: theme.textPrimary }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>

      <Text style={[styles.label, { color: theme.textMuted }]} numberOfLines={1}>
        {label}
      </Text>

      {(trend || subtitle) && (
        <View style={styles.footer}>
          {trend && (
            <>
              <Ionicons name={trendIcon} size={10} color={trendColor} />
              <Text style={[styles.trend, { color: trendColor }]}>
                {Math.abs(trend.value)}%
              </Text>
            </>
          )}
          {subtitle && (
            <Text style={[styles.subtitle, { color: theme.textMuted }]} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 4,
    minHeight: 108,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  value: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 26,
  },
  label: {
    fontSize: 11,
    fontWeight: "500",
    letterSpacing: 0.2,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  trend: {
    fontSize: 11,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 11,
    fontWeight: "400",
  },
});
