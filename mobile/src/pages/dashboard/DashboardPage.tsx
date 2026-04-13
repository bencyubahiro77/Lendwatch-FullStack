import React, { useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Animated,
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
import type { ActivityEntry } from "../../components/dashboard/ActivityItem";
import type { UpcomingLoan } from "../../types/dashboard.types";

// ─── Formatters ──────────────────────────────────────────────────────────────

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `RWF ${Math.round(value / 1_000_000)}M`;
  return `RWF ${Math.round(value).toLocaleString()}`;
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

// ─── Animated section helper ─────────────────────────────────────────────────

function useSlideAnim() {
  return useRef(new Animated.Value(0)).current;
}

function animStyle(anim: Animated.Value, offsetY = 28) {
  return {
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [offsetY, 0],
        }),
      },
    ],
  };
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

  // ── Animation refs ──
  const topBarAnim    = useSlideAnim();
  const portfolioAnim = useSlideAnim();
  const statsAnim     = useSlideAnim();
  const activityAnim  = useSlideAnim();
  const borrowersAnim = useSlideAnim();

  // Top bar slides in immediately on mount
  useEffect(() => {
    Animated.spring(topBarAnim, {
      toValue: 1,
      tension: 70,
      friction: 12,
      useNativeDriver: true,
    }).start();
  }, []);

  // Content sections stagger in once data arrives
  useEffect(() => {
    if (!isLoading && summary) {
      Animated.stagger(90, [
        Animated.spring(portfolioAnim, { toValue: 1, tension: 65, friction: 11, useNativeDriver: true }),
        Animated.spring(statsAnim,     { toValue: 1, tension: 65, friction: 11, useNativeDriver: true }),
        Animated.spring(activityAnim,  { toValue: 1, tension: 65, friction: 11, useNativeDriver: true }),
        Animated.spring(borrowersAnim, { toValue: 1, tension: 65, friction: 11, useNativeDriver: true }),
      ]).start();
    }
  }, [isLoading, summary]);

  useEffect(() => {
    dispatch(fetchDashboardSummary());
  }, []);

  const onRefresh = () => {
    dispatch(fetchDashboardSummary());
  };

  // ── Derived stats ──
  const totalLoans     = summary?.loan_status_breakdown.total ?? 0;
  const paidLoans      = summary?.loan_status_breakdown.paid  ?? 0;
  const collectionRate = formatPercent(paidLoans, totalLoans);
  const parRate        = formatPercent(summary?.total_overdue_loans ?? 0, summary?.total_active_loans ?? 1);
  const portfolioValue = formatCurrency(summary?.total_loan_amount ?? 0);
  const activeLoans    = String(summary?.total_active_loans ?? 0);
  const totalBorrowers = String(summary?.total_borrowers    ?? 0);
  const overdueLoans   = String(summary?.total_overdue_loans ?? 0);
  const completedLoans = String(paidLoans);
  const activityItems  = upcomingToActivity(summary?.upcoming_loans ?? []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={theme.bg} />

      {/* Background glows */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.glow1} />
        <View style={styles.glow2} />
      </View>

      <SafeAreaView style={styles.safeArea}>

        {/* ── Top Bar — slides in from above ── */}
        <Animated.View style={[styles.topBar, animStyle(topBarAnim, -16)]}>
          <View style={styles.topBarLeft}>
            <Text style={[styles.dateLabel, { color: theme.textMuted }]}>
              {getFormattedDate()}
            </Text>
          </View>

          <View style={styles.topBarRight}>
            <TouchableOpacity
              style={[styles.newLoanBtn, { backgroundColor: theme.primary }]}
              onPress={() => navigate("loans")}
              activeOpacity={0.82}
            >
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.newLoanText}>New Loan</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.iconBtn,
                { backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong, borderColor: theme.glassBorderStrong },
              ]}
              activeOpacity={0.75}
            >
              <Ionicons name="notifications-outline" size={20} color={theme.textSecondary} />
              <View style={[styles.notifDot, { backgroundColor: theme.error }]} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.iconBtn,
                { backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong, borderColor: theme.glassBorderStrong },
              ]}
              onPress={() => navigate("settings")}
              activeOpacity={0.75}
            >
              <Ionicons name="settings-outline" size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* ── Loading state ── */}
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
            {/* ── Portfolio Card ── */}
            <Animated.View style={animStyle(portfolioAnim)}>
              <View
                style={[
                  styles.portfolioCard,
                  { backgroundColor: theme.primary, borderColor: "rgba(255,255,255,0.18)" },
                ]}
              >
                <View style={styles.portfolioTop}>
                  <Text style={[styles.portfolioLabel, { color: "rgba(255,255,255,0.65)" }]}>
                    Total Portfolio
                  </Text>
                </View>

                <View>
                  <Text style={[styles.portfolioValue, { color: "#FFFFFF" }]}>
                    {portfolioValue}
                  </Text>
                  <Text style={[styles.portfolioSub, { color: "rgba(255,255,255,0.65)" }]}>
                    across {activeLoans} active loans
                  </Text>
                </View>

                <View style={[styles.portfolioDivider, { backgroundColor: "rgba(255,255,255,0.20)" }]} />

                <View style={styles.portfolioMetaRow}>
                  <View style={styles.portfolioMetaItem}>
                    <Text style={[styles.portfolioMetaValue, { color: "#FFFFFF" }]}>{collectionRate}</Text>
                    <Text style={[styles.portfolioMetaLabel, { color: "rgba(255,255,255,0.60)" }]}>Collection rate</Text>
                  </View>
                  <View style={styles.portfolioMetaItem}>
                    <Text style={[styles.portfolioMetaValue, { color: "#FFFFFF" }]}>{parRate}</Text>
                    <Text style={[styles.portfolioMetaLabel, { color: "rgba(255,255,255,0.60)" }]}>PAR (at risk)</Text>
                  </View>
                  <View style={styles.portfolioMetaItem}>
                    <Text style={[styles.portfolioMetaValue, { color: "#FFFFFF" }]}>{completedLoans}</Text>
                    <Text style={[styles.portfolioMetaLabel, { color: "rgba(255,255,255,0.60)" }]}>Completed</Text>
                  </View>
                </View>
              </View>
            </Animated.View>

            {/* ── Key Stats Grid ── */}
            <Animated.View style={[styles.section, animStyle(statsAnim)]}>
              <SectionHeader title="Key Metrics" />
              <View style={styles.statsGrid}>
                <View style={styles.statsRow}>
                  <StatCard label="Active Loans"    value={activeLoans}    icon="document-text"    color="blue"   />
                  <StatCard label="Total Borrowers" value={totalBorrowers} icon="people"           color="purple" />
                </View>
                <View style={styles.statsRow}>
                  <StatCard label="Overdue Loans"   value={overdueLoans}   icon="alert-circle"     color="red"    />
                  <StatCard label="Completed"        value={completedLoans} icon="checkmark-circle" color="green"  />
                </View>
              </View>
            </Animated.View>

            {/* ── Upcoming / Overdue Loans ── */}
            {activityItems.length > 0 && (
              <Animated.View style={[styles.section, animStyle(activityAnim)]}>
                <SectionHeader
                  title="Upcoming & Overdue"
                  actionLabel="See all"
                  onAction={() => navigate("loans")}
                />
                <View
                  style={[
                    styles.activityCard,
                    { backgroundColor: isDark ? theme.glassBg : theme.glassBgStrong, borderColor: theme.glassBorder },
                  ]}
                >
                  {activityItems.map((item, index) => (
                    <ActivityItem key={item.id} item={item} isLast={index === activityItems.length - 1} />
                  ))}
                </View>
              </Animated.View>
            )}

            {/* ── Top Borrowers ── */}
            {(summary?.top_borrowers ?? []).length > 0 && (
              <Animated.View style={[styles.section, animStyle(borrowersAnim)]}>
                <SectionHeader
                  title="Top Borrowers"
                  actionLabel="See all"
                  onAction={() => navigate("borrowers")}
                />
                <View
                  style={[
                    styles.activityCard,
                    { backgroundColor: isDark ? theme.glassBg : theme.glassBgStrong, borderColor: theme.glassBorder },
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
              </Animated.View>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </View>
  );
}
