import React, { useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { useAppSelector, useAppDispatch } from "../../store/hooks";
import { useNavigation } from "../../context/NavigationContext";
import { fetchDashboardSummary } from "../../store/actions/dashboardActions";
import { makeStyles } from "./DashboardPage.styles";
import { StatCard } from "../../components/dashboard/StatCard";
import { SectionHeader } from "../../components/dashboard/SectionHeader";
import { ActivityItem } from "../../components/dashboard/ActivityItem";
import { QuickAction } from "../../components/dashboard/QuickAction";
import type { ActivityEntry } from "../../components/dashboard/ActivityItem";
import type { UpcomingLoan } from "../../types/dashboard.types";

// ─── Formatters ──────────────────────────────────────────────────────────────

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

function formatPercent(num: number, den: number): string {
  if (den === 0) return "0%";
  return `${((num / den) * 100).toFixed(1)}%`;
}

function getFormattedDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function upcomingToActivity(loans: UpcomingLoan[]): ActivityEntry[] {
  return loans.map((loan, i) => ({
    id: String(i),
    icon: loan.status === "OVERDUE" ? "alert-circle" : "time",
    color: loan.status === "OVERDUE" ? "red" : "amber",
    title: loan.status === "OVERDUE" ? "Overdue Loan" : "Due Soon",
    subtitle: `${loan.borrower} · ${loan.due_date}`,
    amount: formatCurrency(loan.amount),
    amountPositive: false,
    time: loan.status === "OVERDUE" ? "Overdue" : "Upcoming",
  }));
}

// ─────────────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const styles = useMemo(() => makeStyles(theme), [isDark]);
  const dispatch = useAppDispatch();
  const { navigate } = useNavigation();

  const { summary, isLoading, isRefreshing, error } = useAppSelector(
    (state) => state.dashboard
  );

  useEffect(() => {
    dispatch(fetchDashboardSummary());
  }, []);

  const onRefresh = () => {
    dispatch(fetchDashboardSummary());
  };

  // ── Derived stats ──
  const totalLoans = summary?.loan_status_breakdown.total ?? 0;
  const paidLoans = summary?.loan_status_breakdown.paid ?? 0;
  const collectionRate = formatPercent(paidLoans, totalLoans);
  const parRate = formatPercent(
    summary?.total_overdue_loans ?? 0,
    summary?.total_active_loans ?? 1
  );
  const portfolioValue = formatCurrency(summary?.total_loan_amount ?? 0);
  const activeLoans = String(summary?.total_active_loans ?? 0);
  const totalBorrowers = String(summary?.total_borrowers ?? 0);
  const overdueLoans = String(summary?.total_overdue_loans ?? 0);
  const completedLoans = String(paidLoans);

  const activityItems = upcomingToActivity(summary?.upcoming_loans ?? []);

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={theme.bg}
      />

      {/* Background glows */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.glow1} />
        <View style={styles.glow2} />
      </View>

      <SafeAreaView style={styles.safeArea}>
        {/* ── Top Bar ── */}
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            <Text style={[styles.dateLabel, { color: theme.textMuted }]}>
              {getFormattedDate()}
            </Text>
          </View>

          <View style={styles.topBarRight}>
            <TouchableOpacity
              style={[
                styles.iconBtn,
                {
                  backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong,
                  borderColor: theme.glassBorderStrong,
                },
              ]}
              activeOpacity={0.75}
            >
              <Ionicons name="notifications-outline" size={20} color={theme.textSecondary} />
              <View style={[styles.notifDot, { backgroundColor: theme.error }]} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.iconBtn,
                {
                  backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong,
                  borderColor: theme.glassBorderStrong,
                },
              ]}
              onPress={() => navigate("settings")}
              activeOpacity={0.75}
            >
              <Ionicons name="settings-outline" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Loading skeleton ── */}
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={theme.primaryBright} />
          </View>
        ) : error ? (
          <View style={styles.loadingWrap}>
            <Ionicons name="cloud-offline-outline" size={40} color={theme.textMuted} />
            <Text style={[styles.errorText, { color: theme.textMuted }]}>{error}</Text>
            <TouchableOpacity onPress={onRefresh} style={styles.retryBtn}>
              <Text style={{ color: theme.primaryBright, fontWeight: "600" }}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* ── Scrollable body ── */
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={onRefresh}
                tintColor={theme.primaryBright}
                colors={[theme.primaryBright]}
              />
            }
          >
            {/* ── Portfolio Hero Card ── */}
            <View
              style={[
                styles.portfolioCard,
                {
                  backgroundColor: isDark
                    ? "rgba(19, 97, 189, 0.18)"
                    : "rgba(19, 97, 189, 0.08)",
                  borderColor: isDark
                    ? "rgba(43, 135, 237, 0.30)"
                    : "rgba(19, 97, 189, 0.20)",
                },
              ]}
            >
              <View style={styles.portfolioTop}>
                <Text style={[styles.portfolioLabel, { color: theme.textMuted }]}>
                  Total Portfolio
                </Text>
                <View
                  style={[styles.portfolioBadge, { backgroundColor: theme.successGlass }]}
                >
                  <Ionicons name="checkmark-circle" size={11} color={theme.success} />
                  <Text style={[styles.portfolioBadgeText, { color: theme.success }]}>
                    {collectionRate} collected
                  </Text>
                </View>
              </View>

              <View>
                <Text style={[styles.portfolioValue, { color: theme.textPrimary }]}>
                  {portfolioValue}
                </Text>
                <Text style={[styles.portfolioSub, { color: theme.textMuted }]}>
                  across {activeLoans} active loans
                </Text>
              </View>

              <View style={[styles.portfolioDivider, { backgroundColor: theme.glassBorder }]} />

              <View style={styles.portfolioMetaRow}>
                <View style={styles.portfolioMetaItem}>
                  <Text style={[styles.portfolioMetaValue, { color: theme.accentGreen }]}>
                    {collectionRate}
                  </Text>
                  <Text style={[styles.portfolioMetaLabel, { color: theme.textMuted }]}>
                    Collection rate
                  </Text>
                </View>
                <View style={styles.portfolioMetaItem}>
                  <Text style={[styles.portfolioMetaValue, { color: theme.accentAmber }]}>
                    {parRate}
                  </Text>
                  <Text style={[styles.portfolioMetaLabel, { color: theme.textMuted }]}>
                    PAR (at risk)
                  </Text>
                </View>
                <View style={styles.portfolioMetaItem}>
                  <Text style={[styles.portfolioMetaValue, { color: theme.accentBlue }]}>
                    {completedLoans}
                  </Text>
                  <Text style={[styles.portfolioMetaLabel, { color: theme.textMuted }]}>
                    Completed
                  </Text>
                </View>
              </View>
            </View>

            {/* ── Key Stats Grid ── */}
            <View style={styles.section}>
              <SectionHeader title="Key Metrics" />
              <View style={styles.statsGrid}>
                <View style={styles.statsRow}>
                  <StatCard
                    label="Active Loans"
                    value={activeLoans}
                    icon="document-text"
                    color="blue"
                  />
                  <StatCard
                    label="Total Borrowers"
                    value={totalBorrowers}
                    icon="people"
                    color="purple"
                  />
                </View>
                <View style={styles.statsRow}>
                  <StatCard
                    label="Overdue Loans"
                    value={overdueLoans}
                    icon="alert-circle"
                    color="red"
                  />
                  <StatCard
                    label="Completed"
                    value={completedLoans}
                    icon="checkmark-circle"
                    color="green"
                  />
                </View>
              </View>
            </View>

            {/* ── Quick Actions ── */}
            <View style={styles.section}>
              <SectionHeader title="Quick Actions" />
              <View style={styles.quickActionsRow}>
                <QuickAction
                  icon="add-circle"
                  label="New Loan"
                  color="blue"
                  onPress={() => navigate("loans")}
                />
              </View>
            </View>

            {/* ── Upcoming / Overdue Loans ── */}
            {activityItems.length > 0 && (
              <View style={styles.section}>
                <SectionHeader
                  title="Upcoming & Overdue"
                  actionLabel="See all"
                  onAction={() => navigate("loans")}
                />
                <View
                  style={[
                    styles.activityCard,
                    {
                      backgroundColor: isDark ? theme.glassBg : theme.glassBgStrong,
                      borderColor: theme.glassBorder,
                    },
                  ]}
                >
                  {activityItems.map((item, index) => (
                    <ActivityItem
                      key={item.id}
                      item={item}
                      isLast={index === activityItems.length - 1}
                    />
                  ))}
                </View>
              </View>
            )}

            {/* ── Top Borrowers ── */}
            {(summary?.top_borrowers ?? []).length > 0 && (
              <View style={styles.section}>
                <SectionHeader
                  title="Top Borrowers"
                  actionLabel="See all"
                  onAction={() => navigate("borrowers")}
                />
                <View
                  style={[
                    styles.activityCard,
                    {
                      backgroundColor: isDark ? theme.glassBg : theme.glassBgStrong,
                      borderColor: theme.glassBorder,
                    },
                  ]}
                >
                  {(summary?.top_borrowers ?? []).map((b, index) => (
                    <ActivityItem
                      key={b.name}
                      item={{
                        id: b.name,
                        icon: "person",
                        color: "purple",
                        title: b.name,
                        subtitle: `${b.value} loan${b.value !== 1 ? "s" : ""}`,
                        time: "",
                      }}
                      isLast={index === (summary?.top_borrowers.length ?? 0) - 1}
                    />
                  ))}
                </View>
              </View>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}
