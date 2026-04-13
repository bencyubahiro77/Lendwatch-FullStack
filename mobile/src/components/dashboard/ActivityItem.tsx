import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import type { StatCardColor } from "./StatCard";

export interface ActivityEntry {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: StatCardColor;
  title: string;
  subtitle: string;
  amount?: string;
  amountPositive?: boolean;
  time: string;
}

interface ActivityItemProps {
  item: ActivityEntry;
  isLast?: boolean;
}

const COLOR_MAP = {
  blue:   { accent: "accentBlue",   glow: "accentGlowBlue" },
  green:  { accent: "accentGreen",  glow: "accentGlowGreen" },
  amber:  { accent: "accentAmber",  glow: "accentGlowAmber" },
  purple: { accent: "accentPurple", glow: "accentGlowPurple" },
  red:    { accent: "error",        glow: "errorGlass" },
} as const;

export function ActivityItem({ item, isLast }: ActivityItemProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  const accentColor = theme[COLOR_MAP[item.color].accent as keyof typeof theme] as string;
  const glowColor = theme[COLOR_MAP[item.color].glow as keyof typeof theme] as string;

  const amountColor =
    item.amountPositive === undefined ? theme.textSecondary :
    item.amountPositive ? theme.success : theme.error;

  return (
    <View
      style={[
        styles.row,
        !isLast && {
          borderBottomWidth: 1,
          borderBottomColor: theme.glassBorder,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: glowColor }]}>
        <Ionicons name={item.icon} size={16} color={accentColor} />
      </View>

      <View style={styles.middle}>
        <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textMuted }]} numberOfLines={1}>
          {item.subtitle}
        </Text>
      </View>

      <View style={styles.right}>
        {item.amount && (
          <Text style={[styles.amount, { color: amountColor }]}>{item.amount}</Text>
        )}
        <Text style={[styles.time, { color: theme.textMuted }]}>{item.time}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 11,
    gap: 12,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  middle: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 11,
    fontWeight: "400",
  },
  right: {
    alignItems: "flex-end",
    gap: 2,
    flexShrink: 0,
  },
  amount: {
    fontSize: 13,
    fontWeight: "700",
  },
  time: {
    fontSize: 11,
  },
});
