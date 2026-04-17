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
import type { Loan } from "../../types/loan.types";

interface LoanCardProps {
  loan: Loan;
  isDeleting: boolean;
  onEdit: (loan: Loan) => void;
  onDelete: (loan: Loan) => void;
}

const AVATAR_COLORS = ["#1361BD", "#7C3AED", "#059669", "#D97706", "#DC2626", "#0891B2"];
function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `RWF ${(value / 1_000_000).toFixed(1)}M`;
  return `RWF ${Math.round(value).toLocaleString()}`;
}

function formatDueDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function getDueDaysDiff(iso: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(iso);
  due.setHours(0, 0, 0, 0);
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

const STATUS_CONFIG = {
  pending:  { label: "Pending",  bg: "rgba(19,97,189,0.12)",  text: "#1361BD" },
  overdue:  { label: "Overdue",  bg: "rgba(220,38,38,0.12)",  text: "#DC2626" },
  paid:     { label: "Paid",     bg: "rgba(5,150,105,0.12)",  text: "#059669" },
};

export function LoanCard({ loan, isDeleting, onEdit, onDelete }: LoanCardProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, tension: 120, friction: 8, useNativeDriver: true }).start();

  const initials = loan.borrower.name.trim().split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  const color = avatarColor(loan.borrower.name);
  const statusCfg = STATUS_CONFIG[loan.status] ?? STATUS_CONFIG.pending;
  const daysDiff = getDueDaysDiff(loan.due_date);

  // Due date urgency colour
  let dueDateColor = theme.textMuted;
  if (loan.status === "overdue") dueDateColor = "#DC2626";
  else if (loan.status === "pending" && daysDiff <= 7) dueDateColor = "#D97706";

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.card,
          {
            backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong,
            borderColor: loan.status === "overdue" ? "rgba(220,38,38,0.25)" : theme.glassBorder,
          },
        ]}
        onPress={() => onEdit(loan)}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        {/* Top row: avatar + name + status badge */}
        <View style={styles.topRow}>
          <View style={[styles.avatar, { backgroundColor: color + "22" }]}>
            <Text style={[styles.avatarText, { color }]}>{initials}</Text>
          </View>
          <View style={styles.nameBlock}>
            <Text style={[styles.borrowerName, { color: theme.textPrimary }]} numberOfLines={1}>
              {loan.borrower.name}
            </Text>
            <Text style={[styles.borrowerPhone, { color: theme.textMuted }]}>
              {loan.borrower.phone}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
            <Text style={[styles.statusText, { color: statusCfg.text }]}>{statusCfg.label}</Text>
          </View>
        </View>

        {/* Amount row */}
        <View style={styles.amountRow}>
          <View style={styles.amountBlock}>
            <Text style={[styles.amount, { color: theme.textPrimary }]}>
              {formatCurrency(loan.amount)}
            </Text>
            <Text style={[styles.amountMeta, { color: theme.textMuted }]}>
              @ {loan.interest_rate}% · Total {formatCurrency(loan.total_payable)}
            </Text>
          </View>
        </View>

        {/* Bottom row: due date + actions */}
        <View style={styles.bottomRow}>
          <View style={styles.dueDateRow}>
            <Ionicons name="calendar-outline" size={12} color={dueDateColor} />
            <Text style={[styles.dueDate, { color: dueDateColor }]}>
              {loan.status === "paid" ? "Paid" : `Due ${formatDueDate(loan.due_date)}`}
            </Text>
          </View>
          <View style={styles.actions}>
            {isDeleting ? (
              <ActivityIndicator size="small" color={theme.error} />
            ) : (
              <TouchableOpacity
                onPress={() => onDelete(loan)}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={16} color={theme.error} />
              </TouchableOpacity>
            )}
            <Ionicons name="chevron-forward" size={16} color={theme.textMuted} style={{ opacity: 0.5 }} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  nameBlock: { flex: 1, gap: 2 },
  borrowerName: { fontSize: 14, fontWeight: "700" },
  borrowerPhone: { fontSize: 11 },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    flexShrink: 0,
  },
  statusText: { fontSize: 11, fontWeight: "700" },
  amountRow: {
    paddingLeft: 50, // align with name (avatar width + gap)
  },
  amountBlock: { gap: 2 },
  amount: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  amountMeta: {
    fontSize: 12,
    fontWeight: "400",
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 50,
  },
  dueDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dueDate: {
    fontSize: 12,
    fontWeight: "500",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
});
