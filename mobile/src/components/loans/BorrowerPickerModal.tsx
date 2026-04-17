import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  FlatList,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchBorrowers } from "../../store/actions/borrowerActions";
import type { Borrower } from "../../types/borrower.types";

interface BorrowerPickerModalProps {
  visible: boolean;
  selectedId?: number;
  onSelect: (borrower: Borrower) => void;
  onClose: () => void;
}

const AVATAR_COLORS = ["#1361BD", "#7C3AED", "#059669", "#D97706", "#DC2626", "#0891B2"];
function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function BorrowerPickerModal({ visible, selectedId, onSelect, onClose }: BorrowerPickerModalProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const dispatch = useAppDispatch();

  const { items: borrowers, isLoading } = useAppSelector((s) => s.borrowers);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (visible) {
      setSearch("");
      dispatch(fetchBorrowers({ page: 1, search: "", sortOrder: "asc", sortBy: "name" }));
    }
  }, [visible]);

  const onSearchChange = (text: string) => {
    setSearch(text);
    dispatch(fetchBorrowers({ page: 1, search: text, sortOrder: "asc", sortBy: "name" }));
  };

  const filtered = search
    ? borrowers.filter((b) =>
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.phone.includes(search)
      )
    : borrowers;

  const renderItem = ({ item }: { item: Borrower }) => {
    const initials = item.name.trim().split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
    const color = avatarColor(item.name);
    const isSelected = item.id === selectedId;

    return (
      <TouchableOpacity
        style={[
          styles.item,
          { borderBottomColor: theme.glassBorder },
          isSelected && { backgroundColor: theme.primaryGlow },
        ]}
        onPress={() => { onSelect(item); onClose(); }}
        activeOpacity={0.7}
      >
        <View style={[styles.avatar, { backgroundColor: color + "22" }]}>
          <Text style={[styles.avatarText, { color }]}>{initials}</Text>
        </View>
        <View style={styles.itemInfo}>
          <Text style={[styles.itemName, { color: theme.textPrimary }]}>{item.name}</Text>
          <Text style={[styles.itemPhone, { color: theme.textMuted }]}>{item.phone}</Text>
        </View>
        {isSelected && <Ionicons name="checkmark-circle" size={20} color={theme.primary} />}
      </TouchableOpacity>
    );
  };

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      <View style={[styles.sheet, { backgroundColor: isDark ? theme.bg2 : "#FFFFFF", borderColor: theme.glassBorderStrong }]}>
        {/* Handle */}
        <View style={[styles.handle, { backgroundColor: theme.glassBorderStrong }]} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.textPrimary }]}>Select Borrower</Text>
          <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="close" size={22} color={theme.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={[styles.searchWrap, { backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong, borderColor: theme.glassBorder }]}>
          <Ionicons name="search" size={16} color={theme.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: theme.textPrimary }]}
            placeholder="Search by name or phone…"
            placeholderTextColor={theme.textMuted}
            value={search}
            onChangeText={onSearchChange}
            autoCorrect={false}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => onSearchChange("")}>
              <Ionicons name="close-circle" size={16} color={theme.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* List */}
        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={theme.primaryBright} />
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            renderItem={renderItem}
            style={styles.list}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                  {search ? `No borrowers match "${search}"` : "No borrowers found"}
                </Text>
              </View>
            }
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingTop: 10,
    paddingHorizontal: 20,
    paddingBottom: 32,
    maxHeight: "70%",
    gap: 14,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    padding: 0,
  },
  list: { flex: 1 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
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
  itemInfo: { flex: 1, gap: 2 },
  itemName: { fontSize: 14, fontWeight: "700" },
  itemPhone: { fontSize: 12 },
  loadingWrap: {
    paddingVertical: 40,
    alignItems: "center",
  },
  empty: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
  },
});
