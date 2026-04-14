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
import type { AppUser } from "../../types/user.types";

interface UserCardProps {
  user: AppUser;
  isDeleting: boolean;
  currentUserId?: number;
  onEdit: (user: AppUser) => void;
  onDelete: (user: AppUser) => void;
}

const AVATAR_COLORS = ["#1361BD", "#7C3AED", "#059669", "#D97706", "#DC2626", "#0891B2"];
function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function UserCard({ user, isDeleting, currentUserId, onEdit, onDelete }: UserCardProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, tension: 120, friction: 8, useNativeDriver: true }).start();

  const initials = user.full_name.trim().split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  const color = avatarColor(user.full_name);
  const isAdmin = user.role === "Admin";
  const isSelf = currentUserId !== undefined && user.id === currentUserId;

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
        onPress={() => onEdit(user)}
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
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: theme.textPrimary }]} numberOfLines={1}>
              {user.full_name}
            </Text>
            <View
              style={[
                styles.roleBadge,
                {
                  backgroundColor: isAdmin ? theme.accentGlowPurple : theme.primaryGlow,
                  borderColor: isAdmin ? theme.accentPurple + "44" : theme.primary + "44",
                },
              ]}
            >
              <Text style={[styles.roleText, { color: isAdmin ? theme.accentPurple : theme.primary }]}>
                {user.role}
              </Text>
            </View>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="mail-outline" size={11} color={theme.textMuted} />
            <Text style={[styles.meta, { color: theme.textMuted }]} numberOfLines={1}>
              {user.email}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="call-outline" size={11} color={theme.textMuted} />
            <Text style={[styles.meta, { color: theme.textMuted }]}>{user.phone_number}</Text>
            <Text style={[styles.dot, { color: theme.textMuted }]}>·</Text>
            <Text style={[styles.meta, { color: theme.textMuted }]}>{formatDate(user.created_at)}</Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {!isSelf && (
            isDeleting ? (
              <ActivityIndicator size="small" color={theme.error} />
            ) : (
              <TouchableOpacity
                onPress={() => onDelete(user)}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={17} color={theme.error} />
              </TouchableOpacity>
            )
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
  nameRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { fontSize: 14, fontWeight: "700", flexShrink: 1 },
  roleBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    flexShrink: 0,
  },
  roleText: { fontSize: 10, fontWeight: "700", letterSpacing: 0.2 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  meta: { fontSize: 11, fontWeight: "400", flexShrink: 1 },
  dot: { fontSize: 11 },
  actions: { flexDirection: "row", alignItems: "center", gap: 10, flexShrink: 0 },
  chevron: { opacity: 0.5 },
});
