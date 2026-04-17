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
import { avatarColor, formatCurrency, formatDueDate, getDueDaysDiff, STATUS_CONFIG, PROGRESS_COLORS } from "../../lib/formatters";

interface LoanCardProps {
  loan: Loan;
  isDeleting: boolean;
  onEdit: (loan: Loan) => void;
  onDelete: (loan: Loan) => void;
}

export function LoanCard({ loan, isDeleting, onEdit, onDelete }: LoanCardProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const onPressIn = () =>
    Animated.spring(scaleAnim, { toValue: 0.97, tension: 200, friction: 10, useNativeDriver: true }).start();
  const onPressOut = () =>
    Animated.spring(scaleAnim, { toValue: 1, tension: 120, friction: 8, useNativeDriver: true }).start();

  const initials = loan.borrower.name
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const avatar = avatarColor(isDark);
  const statusCfg = STATUS_CONFIG[loan.status] ?? STATUS_CONFIG.pending;
  const daysDiff = getDueDaysDiff(loan.due_date);
  const progressColor = PROGRESS_COLORS[loan.status] ?? PROGRESS_COLORS.pending;

  // Progress: paid = 100%, overdue = 0%, pending = rough visual based on days
  const progressPercent =
    loan.status === "paid"
      ? 1
      : loan.status === "overdue"
      ? 0
      : Math.max(0, Math.min(0.85, 1 - daysDiff / 90));

  // Due date urgency colour
  let dueDateColor = theme.textPrimary;
  if (loan.status === "overdue") dueDateColor = "#DC2626";
  else if (loan.status === "pending" && daysDiff <= 7) dueDateColor = "#C07530";

  const cardBorderColor =
    loan.status === "overdue"
      ? "rgba(162,45,45,0.35)"
      : isDark
      ? theme.glassBorder
      : "rgba(0,0,0,0.08)";

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.card,
          {
            backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong,
            borderColor: cardBorderColor,
            borderWidth: loan.status === "overdue" ? 1 : 0.5,
          },
        ]}
        onPress={() => onEdit(loan)}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
      >
        {/* Top row: avatar + name + status badge */}
        <View style={styles.topRow}>
          <View style={[styles.avatar, { backgroundColor: avatar.bg }]}>
            <Text style={[styles.avatarText, { color: avatar.text }]}>{initials}</Text>
          </View>

          <Text style={[styles.borrowerName, { color: theme.textPrimary }]} numberOfLines={1}>
            {loan.borrower.name}
          </Text>

          <View style={[styles.statusBadge, { backgroundColor: statusCfg.bg }]}>
            <Text style={[styles.statusText, { color: statusCfg.text }]}>{statusCfg.label}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.09)" }]} />

        {/* Amount section */}
        <View style={styles.amountSection}>
          <Text style={[styles.amount, { color: loan.status === "paid" ? theme.textSecondary : theme.textPrimary }]}>
            {formatCurrency(loan.amount)}
          </Text>
          <Text style={[styles.amountMeta, { color: theme.textPrimary }]}>
            @ {loan.interest_rate}% · Total {formatCurrency(loan.total_payable)}
          </Text>

          {/* Progress bar */}
          <View style={[styles.progressTrack, { backgroundColor: isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)" }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.round(progressPercent * 100)}%` as any, backgroundColor: progressColor },
              ]}
            />
          </View>
        </View>

        {/* Footer: due date + actions */}
        <View style={styles.footer}>
          <View style={styles.dueDateRow}>
            <View style={[styles.dueDot, { backgroundColor: statusCfg.dot }]} />
            <Text style={[styles.dueDate, { color: dueDateColor }]}>
              {loan.status === "paid" ? `Paid ${formatDueDate(loan.due_date)}` : `Due ${formatDueDate(loan.due_date)}`}
            </Text>
          </View>

          <View style={styles.actions}>
            {isDeleting ? (
              <ActivityIndicator size="small" color={theme.error} />
            ) : (
              <TouchableOpacity
                style={[styles.iconBtn, { borderColor: isDark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.14)" }]}
                onPress={() => onDelete(loan)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={14} color={theme.error} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.iconBtn, { borderColor: isDark ? "rgba(255,255,255,0.16)" : "rgba(0,0,0,0.14)" }]}
              onPress={() => onEdit(loan)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-forward" size={14} color={theme.textMuted} />
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  borrowerName: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 8,
    flexShrink: 0,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "600",
  },
  divider: {
    height: 0.5,
  },
  amountSection: {
    paddingLeft: 48,
    gap: 3,
  },
  amount: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  amountMeta: {
    fontSize: 12,
    fontWeight: "500",
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    marginTop: 8,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 2,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 48,
  },
  dueDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  dueDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dueDate: {
    fontSize: 12,
    fontWeight: "500",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 0.5,
    alignItems: "center",
    justifyContent: "center",
  },
});
