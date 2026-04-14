import React, { useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import type { Borrower } from "../../types/borrower.types";

interface BorrowerCardProps {
  borrower: Borrower;
  isDeleting: boolean;
  onEdit: (borrower: Borrower) => void;
  onDelete: (borrower: Borrower) => void;
}

// Deterministic colour from name
const AVATAR_COLORS = ["#1361BD", "#7C3AED", "#059669", "#D97706", "#DC2626", "#0891B2"];
function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function BorrowerCard({ borrower, isDeleting, onEdit, onDelete }: BorrowerCardProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, tension: 120, friction: 8, useNativeDriver: true }).start();

  const initials = borrower.name.trim().split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  const color = avatarColor(borrower.name);

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.card,
          {
            backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong,
            borderColor: theme.glassBorder,
          },
        ]}
        onPress={() => onEdit(borrower)}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        {/* Avatar */}
        <View style={[styles.avatar, { backgroundColor: color + "22" }]}>
          <Text style={[styles.avatarText, { color }]}>{initials}</Text>
        </View>

        {/* Info */}
        <View style={styles.info}>
          <Text style={[styles.name, { color: theme.textPrimary }]} numberOfLines={1}>
            {borrower.name}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="call-outline" size={11} color={theme.textMuted} />
            <Text style={[styles.meta, { color: theme.textMuted }]}>{borrower.phone}</Text>
            <Text style={[styles.dot, { color: theme.textMuted }]}>·</Text>
            <Text style={[styles.meta, { color: theme.textMuted }]}>{formatDate(borrower.created_at)}</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {isDeleting ? (
            <ActivityIndicator size="small" color={theme.error} />
          ) : (
            <TouchableOpacity
              onPress={() => onDelete(borrower)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={17} color={theme.error} />
            </TouchableOpacity>
          )}
          <Ionicons name="chevron-forward" size={16} color={theme.textMuted} style={styles.chevron} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 14, fontWeight: "700" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  meta: { fontSize: 11, fontWeight: "400" },
  dot: { fontSize: 11 },
  actions: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 0 },
  chevron: { opacity: 0.5 },
});
