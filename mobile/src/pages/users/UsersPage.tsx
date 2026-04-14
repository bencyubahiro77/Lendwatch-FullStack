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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  fetchUsers,
  updateUser,
  deleteUser,
} from "../../store/actions/userActions";
import { setSearch, clearError } from "../../store/slices/userSlice";
import { makeStyles } from "./UsersPage.styles";
import { UserCard } from "../../components/users/UserCard";
import { UserSheet } from "../../components/users/UserSheet";
import type { AppUser } from "../../types/user.types";

type SortOrder = "desc" | "asc";

export default function UsersPage() {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const styles = useMemo(() => makeStyles(theme), [isDark]);
  const dispatch = useAppDispatch();

  const currentUser = useAppSelector((s) => s.auth.user);
  const isAdmin = currentUser?.is_admin === true || currentUser?.role === "Admin";
  const currentUserId = currentUser ? Number(currentUser.id) : undefined;

  const { items, pagination, isLoading, isLoadingMore, isRefreshing, isSaving, isDeleting, error, search } =
    useAppSelector((s) => s.users);

  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [sheetVisible, setSheetVisible] = useState(false);
  const [editing, setEditing] = useState<AppUser | null>(null);

  // ── Animations ──
  const headerAnim = useRef(new Animated.Value(0)).current;
  const listAnim   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(60, [
      Animated.spring(headerAnim, { toValue: 1, tension: 70, friction: 12, useNativeDriver: true }),
      Animated.spring(listAnim,   { toValue: 1, tension: 65, friction: 12, useNativeDriver: true }),
    ]).start();
    if (isAdmin) {
      dispatch(fetchUsers({ search, sortOrder }));
    }
  }, []);

  // ── Debounced search ──
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onSearchChange = (text: string) => {
    dispatch(setSearch(text));
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      dispatch(fetchUsers({ page: 1, search: text, sortOrder }));
    }, 400);
  };

  const onClearSearch = () => {
    dispatch(setSearch(""));
    dispatch(fetchUsers({ page: 1, search: "", sortOrder }));
  };

  // ── Sort toggle ──
  const toggleSort = () => {
    const next: SortOrder = sortOrder === "desc" ? "asc" : "desc";
    setSortOrder(next);
    dispatch(fetchUsers({ page: 1, search, sortOrder: next }));
  };

  // ── Refresh ──
  const onRefresh = () => {
    dispatch(fetchUsers({ page: 1, search, sortOrder }));
  };

  // ── Load more ──
  const onLoadMore = () => {
    if (!pagination?.hasNextPage || isLoadingMore) return;
    dispatch(fetchUsers({ page: (pagination.currentPage ?? 1) + 1, search, sortOrder }));
  };

  // ── Sheet handlers ──
  const openEdit = (u: AppUser) => { setEditing(u); dispatch(clearError()); setSheetVisible(true); };
  const closeSheet = () => setSheetVisible(false);

  const handleSave = useCallback(async (data: {
    full_name: string;
    email: string;
    phone_number: string;
    password: string;
  }) => {
    if (!editing) return;
    const payload: { id: number; full_name?: string; phone_number?: string } = {
      id: editing.id,
      full_name: data.full_name,
      phone_number: data.phone_number,
    };
    const res = await dispatch(updateUser(payload));
    if (updateUser.fulfilled.match(res)) closeSheet();
  }, [editing]);

  const handleDelete = useCallback((user: AppUser) => {
    Alert.alert(
      "Delete User",
      `Are you sure you want to delete ${user.full_name}? This action cannot be undone and will remove all data associated with this account.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => dispatch(deleteUser(user.id)) },
      ]
    );
  }, []);

  const animStyle = (anim: Animated.Value, offsetY = 20) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [offsetY, 0] }) }],
  });

  // ── Admin guard ──
  if (!isAdmin) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.bg} />
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <View style={styles.glow1} />
          <View style={styles.glow2} />
        </View>
        <SafeAreaView style={[styles.safeArea, styles.accessDenied]}>
          <View style={[styles.accessDeniedIcon, { backgroundColor: theme.errorGlass }]}>
            <Ionicons name="lock-closed-outline" size={36} color={theme.error} />
          </View>
          <Text style={[styles.accessDeniedTitle, { color: theme.textPrimary }]}>
            Admin Only
          </Text>
          <Text style={[styles.accessDeniedSub, { color: theme.textMuted }]}>
            You don't have permission to view this page. Contact an administrator for access.
          </Text>
        </SafeAreaView>
      </View>
    );
  }

  const renderEmpty = () => {
    if (isLoading) return null;
    return (
      <View style={styles.empty}>
        <View style={[styles.emptyIconWrap, { backgroundColor: theme.accentGlowPurple }]}>
          <Ionicons name="person-circle-outline" size={36} color={theme.accentPurple} />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
          {search ? "No results found" : "No users yet"}
        </Text>
        <Text style={[styles.emptySub, { color: theme.textMuted }]}>
          {search
            ? `No users match "${search}"`
            : "Tap the + button to add your first user"}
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

      {/* Background glows */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.glow1} />
        <View style={styles.glow2} />
      </View>

      <SafeAreaView style={styles.safeArea}>

        {/* ── Header ── */}
        <Animated.View style={[styles.header, animStyle(headerAnim, -14)]}>
          <View style={styles.topRow}>
            <View style={styles.titleWrap}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>Users</Text>
            </View>
            {pagination && (
              <View style={[styles.countBadge, { backgroundColor: theme.accentGlowPurple, borderColor: theme.glassBorder }]}>
                <Ionicons name="people" size={12} color={theme.accentPurple} />
                <Text style={[styles.countText, { color: theme.accentPurple }]}>
                  {pagination.totalCount}
                </Text>
              </View>
            )}
          </View>

          {/* Search + sort */}
          <View style={styles.searchRow}>
            <View
              style={[
                styles.searchWrap,
                { backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong, borderColor: theme.glassBorder },
              ]}
            >
              <Ionicons name="search" size={16} color={theme.textMuted} />
              <TextInput
                style={[styles.searchInput, { color: theme.textPrimary }]}
                placeholder="Search by name or email…"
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
              style={[
                styles.sortBtn,
                { backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong, borderColor: theme.glassBorder },
              ]}
              onPress={toggleSort}
              activeOpacity={0.75}
            >
              <Ionicons
                name={sortOrder === "desc" ? "arrow-down" : "arrow-up"}
                size={17}
                color={theme.accentBlue}
              />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* ── List ── */}
        {isLoading ? (
          <View style={styles.empty}>
            <ActivityIndicator size="large" color={theme.primaryBright} />
          </View>
        ) : (
          <Animated.View style={[{ flex: 1 }, animStyle(listAnim)]}>
            <FlatList
              data={items}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <UserCard
                  user={item}
                  isDeleting={isDeleting === item.id}
                  currentUserId={currentUserId}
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

      {/* ── Add / Edit Sheet ── */}
      <UserSheet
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
