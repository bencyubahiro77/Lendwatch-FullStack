import React, { useEffect, useRef, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  FlatList,
  TextInput,
  TouchableOpacity,
  Animated,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchLoans,
  createLoan,
  updateLoan,
  deleteLoan,
} from "../../store/actions/loanActions";
import { setSearch, setFilterStatus, clearError } from "../../store/slices/loanSlice";
import { makeStyles } from "./LoansPage.styles";
import { LoanCard } from "../../components/loans/LoanCard";
import { LoanSheet } from "../../components/loans/LoanSheet";
import type { Loan, LoanStatus } from "../../types/loan.types";

type SortOrder = "desc" | "asc";

const STATUS_TABS: { key: LoanStatus | "all"; label: string; activeColor: string; activeBg: string }[] = [
  { key: "all",     label: "All",     activeColor: "#1361BD", activeBg: "rgba(19,97,189,0.12)"  },
  { key: "pending", label: "Pending", activeColor: "#1361BD", activeBg: "rgba(19,97,189,0.12)"  },
  { key: "overdue", label: "Overdue", activeColor: "#DC2626", activeBg: "rgba(220,38,38,0.12)"  },
  { key: "paid",    label: "Paid",    activeColor: "#059669", activeBg: "rgba(5,150,105,0.12)"  },
];

export default function LoansPage() {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const styles = useMemo(() => makeStyles(theme), [isDark]);
  const dispatch = useAppDispatch();

  const {
    items, pagination, isLoading, isLoadingMore, isRefreshing,
    isSaving, isDeleting, error, search, filterStatus,
  } = useAppSelector((s) => s.loans);

  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [sheetVisible, setSheetVisible] = useState(false);
  const [editing, setEditing] = useState<Loan | null>(null);

  // ── Animations ──
  const headerAnim = useRef(new Animated.Value(0)).current;
  const listAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(60, [
      Animated.spring(headerAnim, { toValue: 1, tension: 70, friction: 12, useNativeDriver: true }),
      Animated.spring(listAnim,   { toValue: 1, tension: 65, friction: 12, useNativeDriver: true }),
    ]).start();
    dispatch(fetchLoans({ search, filterStatus, sortOrder }));
  }, []);

  // ── Debounced search ──
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSearchChange = (text: string) => {
    dispatch(setSearch(text));
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      dispatch(fetchLoans({ page: 1, search: text, filterStatus, sortOrder }));
    }, 400);
  };
  const onClearSearch = () => {
    dispatch(setSearch(""));
    dispatch(fetchLoans({ page: 1, search: "", filterStatus, sortOrder }));
  };

  // ── Status tab filter ──
  const onTabPress = (tab: LoanStatus | "all") => {
    dispatch(setFilterStatus(tab));
    dispatch(fetchLoans({ page: 1, search, filterStatus: tab, sortOrder }));
  };

  // ── Sort ──
  const toggleSort = () => {
    const next: SortOrder = sortOrder === "desc" ? "asc" : "desc";
    setSortOrder(next);
    dispatch(fetchLoans({ page: 1, search, filterStatus, sortOrder: next }));
  };

  // ── Refresh / load more ──
  const onRefresh = () => dispatch(fetchLoans({ page: 1, search, filterStatus, sortOrder }));
  const onLoadMore = () => {
    if (!pagination?.hasNextPage || isLoadingMore) return;
    dispatch(fetchLoans({ page: (pagination.currentPage ?? 1) + 1, search, filterStatus, sortOrder }));
  };

  // ── Sheet handlers ──
  const openAdd  = () => { setEditing(null); dispatch(clearError()); setSheetVisible(true); };
  const openEdit = (loan: Loan) => { setEditing(loan); dispatch(clearError()); setSheetVisible(true); };
  const closeSheet = () => setSheetVisible(false);

  const handleSave = useCallback(async (data: {
    borrower_id: number;
    amount: number;
    interest_rate?: number;
    due_date: string;
    status?: LoanStatus;
  }) => {
    if (editing) {
      const payload: Parameters<typeof updateLoan>[0] = { id: editing.id, amount: data.amount, due_date: data.due_date };
      if (data.interest_rate !== undefined) payload.interest_rate = data.interest_rate;
      if (data.status) payload.status = data.status;
      const res = await dispatch(updateLoan(payload));
      if (updateLoan.fulfilled.match(res)) closeSheet();
    } else {
      const payload: Parameters<typeof createLoan>[0] = {
        borrower_id: data.borrower_id,
        amount: data.amount,
        due_date: data.due_date,
      };
      if (data.interest_rate !== undefined) payload.interest_rate = data.interest_rate;
      const res = await dispatch(createLoan(payload));
      if (createLoan.fulfilled.match(res)) closeSheet();
    }
  }, [editing]);

  const handleDelete = useCallback((loan: Loan) => {
    const isPaid = loan.status === "paid";
    Alert.alert(
      "Delete Loan",
      isPaid
        ? `This loan for ${loan.borrower.name} is already paid. Are you sure you want to permanently remove this record?`
        : `Delete this loan for ${loan.borrower.name}? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => dispatch(deleteLoan(loan.id)) },
      ]
    );
  }, []);

  const animStyle = (anim: Animated.Value, offsetY = 20) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [offsetY, 0] }) }],
  });

  const renderEmpty = () => {
    if (isLoading) return null;
    const isFiltered = filterStatus !== "all" || search.length > 0;
    return (
      <View style={styles.empty}>
        <View style={[styles.emptyIconWrap, { backgroundColor: theme.primaryGlow }]}>
          <Ionicons name="card-outline" size={36} color={theme.primary} />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
          {isFiltered ? "No loans found" : "No loans yet"}
        </Text>
        <Text style={[styles.emptySub, { color: theme.textMuted }]}>
          {isFiltered
            ? "Try changing your filter or search term"
            : "Tap the + button to create your first loan"}
        </Text>
      </View>
    );
  };

  const renderFooter = () => {
    if (!pagination?.hasNextPage) return null;
    return (
      <TouchableOpacity style={styles.loadMoreBtn} onPress={onLoadMore} activeOpacity={0.7}>
        {isLoadingMore ? (
          <ActivityIndicator size="small" color={theme.primaryBright} />
        ) : (
          <>
            <Ionicons name="chevron-down" size={15} color={theme.accentBlue} />
            <Text style={[styles.loadMoreText, { color: theme.accentBlue }]}>Load more</Text>
          </>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.bg} />

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.glow1} />
        <View style={styles.glow2} />
      </View>

      <SafeAreaView style={styles.safeArea}>

        {/* ── Header ── */}
        <Animated.View style={[styles.header, animStyle(headerAnim, -14)]}>
          <View style={styles.topRow}>
            <View style={styles.titleWrap}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>Loans</Text>
            </View>
            <View style={styles.topActions}>
              {pagination && (
                <View style={[styles.countBadge, { backgroundColor: theme.primaryGlow, borderColor: theme.glassBorder }]}>
                  <Ionicons name="card" size={12} color={theme.primary} />
                  <Text style={[styles.countText, { color: theme.primary }]}>{pagination.totalCount}</Text>
                </View>
              )}
              <TouchableOpacity
                style={[styles.addBtn, { backgroundColor: theme.primary }]}
                onPress={openAdd}
                activeOpacity={0.8}
              >
                <Ionicons name="add" size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Search + sort */}
          <View style={styles.searchRow}>
            <View style={[styles.searchWrap, { backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong, borderColor: theme.glassBorder }]}>
              <Ionicons name="search" size={16} color={theme.textMuted} />
              <TextInput
                style={[styles.searchInput, { color: theme.textPrimary }]}
                placeholder="Search by borrower name…"
                placeholderTextColor={theme.textMuted}
                value={search}
                onChangeText={onSearchChange}
                returnKeyType="search"
                autoCorrect={false}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={onClearSearch} style={styles.clearBtn}>
                  <Ionicons name="close-circle" size={16} color={theme.textMuted} />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity
              style={[styles.sortBtn, { backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong, borderColor: theme.glassBorder }]}
              onPress={toggleSort}
              activeOpacity={0.75}
            >
              <Ionicons name={sortOrder === "desc" ? "arrow-down" : "arrow-up"} size={17} color={theme.accentBlue} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* ── Status tabs ── */}
        <Animated.View style={animStyle(headerAnim, -10)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
            {STATUS_TABS.map((tab) => {
              const active = filterStatus === tab.key;
              return (
                <TouchableOpacity
                  key={tab.key}
                  style={[
                    styles.tab,
                    {
                      backgroundColor: active ? tab.activeBg : isDark ? theme.glassBgMed : theme.glassBgStrong,
                      borderColor: active ? tab.activeColor + "44" : theme.glassBorder,
                    },
                  ]}
                  onPress={() => onTabPress(tab.key)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.tabText, { color: active ? tab.activeColor : theme.textMuted }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* ── List ── */}
        {isLoading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color={theme.primaryBright} />
          </View>
        ) : (
          <Animated.View style={[{ flex: 1 }, animStyle(listAnim)]}>
            <FlatList
              key={filterStatus}
              data={items}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <LoanCard
                  loan={item}
                  isDeleting={isDeleting === item.id}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              )}
              contentContainerStyle={[styles.listContent, items.length === 0 && { flex: 1 }]}
              style={styles.list}
              ListEmptyComponent={renderEmpty}
              ListFooterComponent={renderFooter}
              onRefresh={onRefresh}
              refreshing={isRefreshing}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            />
          </Animated.View>
        )}
      </SafeAreaView>

      <LoanSheet
        visible={sheetVisible}
        editing={editing}
        isSaving={isSaving}
        error={error}
        onClose={closeSheet}
        onSave={handleSave}
      />
    </View>
  );
}
