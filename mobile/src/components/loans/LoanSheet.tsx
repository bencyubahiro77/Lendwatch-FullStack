import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Modal,
  Animated,
  TouchableOpacity,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Dimensions,
  TextInput,
  ScrollView,
  FlatList,
  ActivityIndicator,
} from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { Button } from "../ui/Button";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchBorrowers } from "../../store/actions/borrowerActions";
import { avatarColor } from "../../lib/formatters";
import type { Loan, LoanStatus } from "../../types/loan.types";
import type { Borrower } from "../../types/borrower.types";

const { height: SCREEN_H } = Dimensions.get("window");
const SHEET_H = SCREEN_H * 0.82;

const STATUSES: { key: LoanStatus; label: string; color: string }[] = [
  { key: "pending", label: "Pending", color: "#1361BD" },
  { key: "overdue", label: "Overdue", color: "#DC2626" },
  { key: "paid",    label: "Paid",    color: "#059669" },
];

function toISODate(display: string): string | null {
  const parts = display.split("/");
  if (parts.length !== 3 || parts[2].length !== 4) return null;
  const [dd, mm, yyyy] = parts;
  if (!dd || !mm || !yyyy) return null;
  return `${yyyy}-${mm}-${dd}`;
}

function toDisplayDate(iso: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function parseDisplayDate(display: string): Date | null {
  const iso = toISODate(display);
  if (!iso) return null;
  const d = new Date(iso + "T12:00:00");
  return isNaN(d.getTime()) ? null : d;
}

interface LoanSheetProps {
  visible: boolean;
  editing: Loan | null;
  isSaving: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (data: {
    borrower_id: number;
    amount: number;
    interest_rate?: number;
    due_date: string;
    status?: LoanStatus;
  }) => void;
}

export function LoanSheet({ visible, editing, isSaving, error, onClose, onSave }: LoanSheetProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const dispatch = useAppDispatch();
  const { items: borrowers, isLoading: borrowersLoading } = useAppSelector((s) => s.borrowers);

  const slideAnim = useRef(new Animated.Value(SHEET_H)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  // Form state
  const [selectedBorrower, setSelectedBorrower] = useState<Borrower | null>(null);
  const [amount, setAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<LoanStatus>("pending");

  // UI state
  const [showBorrowerPicker, setShowBorrowerPicker] = useState(false);
  const [borrowerSearch, setBorrowerSearch] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Validation errors
  const [borrowerErr, setBorrowerErr] = useState("");
  const [amountErr, setAmountErr] = useState("");
  const [dueDateErr, setDueDateErr] = useState("");

  useEffect(() => {
    if (visible) {
      if (editing) {
        setSelectedBorrower({
          id: editing.borrower.id,
          name: editing.borrower.name,
          phone: editing.borrower.phone,
          user_id: 0,
          created_at: "",
        });
        setAmount(String(editing.amount));
        const rate = Number(editing.interest_rate);
        setInterestRate(rate > 0 ? String(parseFloat(rate.toFixed(4))) : "");
        setDueDate(toDisplayDate(editing.due_date));
        setStatus(editing.status);
      } else {
        setSelectedBorrower(null);
        setAmount("");
        setInterestRate("");
        setDueDate("");
        setStatus("pending");
      }
      setBorrowerErr("");
      setAmountErr("");
      setDueDateErr("");
      setShowBorrowerPicker(false);
      setBorrowerSearch("");
      setShowDatePicker(false);
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 70, friction: 14, useNativeDriver: true }),
        Animated.timing(backdropAnim, { toValue: 1, duration: 240, useNativeDriver: true }),
      ]).start();
    } else {
      setShowBorrowerPicker(false);
      setShowDatePicker(false);
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: SHEET_H, duration: 260, useNativeDriver: true }),
        Animated.timing(backdropAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, editing]);

  const openBorrowerPicker = () => {
    setBorrowerSearch("");
    dispatch(fetchBorrowers({ page: 1, search: "", sortOrder: "asc", sortBy: "name" }));
    setShowBorrowerPicker(true);
  };

  const onBorrowerSearchChange = (text: string) => {
    setBorrowerSearch(text);
    dispatch(fetchBorrowers({ page: 1, search: text, sortOrder: "asc", sortBy: "name" }));
  };

  const filteredBorrowers = borrowerSearch
    ? borrowers.filter(
        (b) =>
          b.name.toLowerCase().includes(borrowerSearch.toLowerCase()) ||
          b.phone.includes(borrowerSearch)
      )
    : borrowers;

  const validate = () => {
    let ok = true;
    if (!selectedBorrower) { setBorrowerErr("Please select a borrower"); ok = false; } else setBorrowerErr("");
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt <= 0) { setAmountErr("Enter a valid amount"); ok = false; } else setAmountErr("");
    if (!dueDate) {
      setDueDateErr("Please select a due date"); ok = false;
    } else {
      const iso = toISODate(dueDate);
      if (!iso) { setDueDateErr("Invalid date"); ok = false; }
      else {
        const d = new Date(iso);
        if (isNaN(d.getTime())) { setDueDateErr("Invalid date"); ok = false; }
        else if (!editing && d < new Date(new Date().toDateString())) { setDueDateErr("Due date cannot be in the past"); ok = false; }
        else setDueDateErr("");
      }
    }
    return ok;
  };

  const handleSave = () => {
    if (!validate()) return;
    const iso = toISODate(dueDate)!;
    const rate = interestRate ? parseFloat(interestRate) : undefined;
    onSave({
      borrower_id: selectedBorrower!.id,
      amount: parseFloat(amount),
      interest_rate: rate,
      due_date: iso,
      status: editing ? status : undefined,
    });
  };

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === "android") setShowDatePicker(false);
    if (event.type === "set" && selectedDate) {
      const iso = selectedDate.toISOString().split("T")[0];
      setDueDate(toDisplayDate(iso));
      if (dueDateErr) setDueDateErr("");
    }
  };

  const datePickerValue = dueDate ? (parseDisplayDate(dueDate) ?? new Date()) : new Date();
  const isPaid = editing?.status === "paid";
  const inputBg = isDark ? theme.glassBg : "#FFFFFF";
  const borderColor = (err: string) => err ? theme.errorBorder : isDark ? theme.glassBorder : "#E5E7EB";

  const avatar = avatarColor(isDark);

  // ── Inline borrower picker view ──────────────────────────────────────────────
  const renderBorrowerPicker = () => (
    <View style={styles.pickerWrap}>
      {/* Picker header */}
      <View style={styles.pickerHeader}>
        <TouchableOpacity
          onPress={() => setShowBorrowerPicker(false)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={20} color={theme.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Select Borrower</Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Search */}
      <View style={[styles.searchWrap, { backgroundColor: inputBg, borderColor: isDark ? theme.glassBorder : "#E5E7EB" }]}>
        <Ionicons name="search" size={15} color={theme.textMuted} />
        <TextInput
          style={[styles.searchInput, { color: theme.textPrimary }]}
          value={borrowerSearch}
          onChangeText={onBorrowerSearchChange}
          placeholder="Search by name or phone…"
          placeholderTextColor={theme.textMuted}
          autoCorrect={false}
        />
        {borrowerSearch.length > 0 && (
          <TouchableOpacity onPress={() => onBorrowerSearchChange("")}>
            <Ionicons name="close-circle" size={15} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      {borrowersLoading ? (
        <View style={styles.pickerLoading}>
          <ActivityIndicator color={theme.primaryBright} />
        </View>
      ) : (
        <FlatList
          data={filteredBorrowers}
          keyExtractor={(b) => String(b.id)}
          style={styles.pickerList}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.pickerEmpty}>
              <Text style={[styles.pickerEmptyText, { color: theme.textMuted }]}>
                {borrowerSearch ? `No results for "${borrowerSearch}"` : "No borrowers found"}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const initials = item.name.trim().split(" ").slice(0, 2).map((w: string) => w[0]?.toUpperCase() ?? "").join("");
            const isSelected = item.id === selectedBorrower?.id;
            return (
              <TouchableOpacity
                style={[
                  styles.borrowerRow,
                  { borderBottomColor: theme.glassBorder },
                  isSelected && { backgroundColor: theme.primaryGlow },
                ]}
                onPress={() => {
                  setSelectedBorrower(item);
                  setBorrowerErr("");
                  setShowBorrowerPicker(false);
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.borrowerAvatar, { backgroundColor: avatar.bg }]}>
                  <Text style={[styles.borrowerAvatarText, { color: avatar.text }]}>{initials}</Text>
                </View>
                <View style={styles.borrowerInfo}>
                  <Text style={[styles.borrowerName, { color: theme.textPrimary }]}>{item.name}</Text>
                  <Text style={[styles.borrowerPhone, { color: theme.textMuted }]}>{item.phone}</Text>
                </View>
                {isSelected && <Ionicons name="checkmark-circle" size={20} color={theme.primary} />}
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );

  // ── Main form view ───────────────────────────────────────────────────────────
  const renderForm = () => (
    <>
      {error ? (
        <View style={[styles.errorBox, { backgroundColor: theme.errorGlass, borderColor: theme.errorBorder }]}>
          <Ionicons name="alert-circle-outline" size={14} color={theme.error} />
          <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text>
        </View>
      ) : null}

      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={styles.fields}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Borrower */}
        <View>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
            Borrower <Text style={{ color: theme.error }}>*</Text>
          </Text>
          <TouchableOpacity
            style={[styles.selectorBtn, { backgroundColor: inputBg, borderColor: borderColor(borrowerErr) }]}
            onPress={() => !editing && openBorrowerPicker()}
            activeOpacity={editing ? 1 : 0.7}
          >
            {selectedBorrower ? (
              <Text style={[styles.selectorValue, { color: theme.textPrimary }]}>{selectedBorrower.name}</Text>
            ) : (
              <Text style={[styles.selectorPlaceholder, { color: theme.textMuted }]}>Tap to select a borrower</Text>
            )}
            {!editing && <Ionicons name="chevron-down" size={16} color={theme.textMuted} />}
          </TouchableOpacity>
          {borrowerErr ? <Text style={[styles.fieldError, { color: theme.error }]}>{borrowerErr}</Text> : null}
        </View>

        {/* Amount */}
        <View>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
            Amount <Text style={{ color: theme.error }}>*</Text>
          </Text>
          <View style={[styles.inputRow, { backgroundColor: inputBg, borderColor: borderColor(amountErr) }]}>
            <Text style={[styles.inputAffix, { color: theme.textMuted }]}>RWF</Text>
            <TextInput
              style={[styles.input, { color: theme.textPrimary }]}
              value={amount}
              onChangeText={(v) => { if (/^\d*\.?\d*$/.test(v)) { setAmount(v); if (amountErr) setAmountErr(""); } }}
              placeholder="0"
              placeholderTextColor={theme.textMuted}
              keyboardType="decimal-pad"
              autoCorrect={false}
            />
          </View>
          {amountErr ? <Text style={[styles.fieldError, { color: theme.error }]}>{amountErr}</Text> : null}
        </View>

        {/* Interest rate */}
        <View>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Interest Rate</Text>
          <View style={[styles.inputRow, { backgroundColor: inputBg, borderColor: borderColor("") }]}>
            <TextInput
              style={[styles.input, { color: theme.textPrimary }]}
              value={interestRate}
              onChangeText={(v) => { if (/^\d*\.?\d*$/.test(v)) setInterestRate(v); }}
              placeholder="e.g. 5"
              placeholderTextColor={theme.textMuted}
              keyboardType="decimal-pad"
              autoCorrect={false}
            />
            <Text style={[styles.inputAffix, { color: theme.textMuted }]}>%</Text>
          </View>
          <Text style={[styles.fieldHint, { color: theme.textMuted }]}>Leave empty to use your account default</Text>
        </View>

        {/* Due date */}
        <View>
          <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
            Due Date <Text style={{ color: theme.error }}>*</Text>
          </Text>
          <TouchableOpacity
            style={[styles.selectorBtn, { backgroundColor: inputBg, borderColor: borderColor(dueDateErr) }]}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="calendar-outline" size={16} color={theme.textMuted} />
            {dueDate ? (
              <Text style={[styles.selectorValue, { color: theme.textPrimary, marginLeft: 8 }]}>{dueDate}</Text>
            ) : (
              <Text style={[styles.selectorPlaceholder, { color: theme.textMuted, marginLeft: 8 }]}>Select due date</Text>
            )}
          </TouchableOpacity>
          {dueDateErr ? <Text style={[styles.fieldError, { color: theme.error }]}>{dueDateErr}</Text> : null}
        </View>

        {/* Status — edit only */}
        {editing && (
          <View>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Status</Text>
            <View style={styles.statusRow}>
              {STATUSES.map((s) => {
                const active = status === s.key;
                const disabled = isPaid && s.key !== "paid";
                return (
                  <TouchableOpacity
                    key={s.key}
                    style={[
                      styles.statusChip,
                      {
                        backgroundColor: active ? s.color + "20" : isDark ? theme.glassBgMed : theme.glassBgStrong,
                        borderColor: active ? s.color + "66" : theme.glassBorder,
                        opacity: disabled ? 0.4 : 1,
                      },
                    ]}
                    onPress={() => { if (!disabled) setStatus(s.key); }}
                    activeOpacity={disabled ? 1 : 0.7}
                  >
                    <Text style={[styles.statusChipText, { color: active ? s.color : theme.textMuted }]}>{s.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {isPaid && (
              <Text style={[styles.fieldHint, { color: theme.textMuted }]}>Paid loans cannot have their status changed</Text>
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.btnRow}>
        <Button title="Cancel" variant="outline" onPress={onClose} style={styles.btnHalf} />
        <Button title={editing ? "Save Changes" : "Create Loan"} onPress={handleSave} loading={isSaving} style={styles.btnHalf} />
      </View>
    </>
  );

  return (
    <>
      <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]} />
        </TouchableWithoutFeedback>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.kvWrap}
          pointerEvents="box-none"
        >
          <Animated.View
            style={[
              styles.sheet,
              {
                backgroundColor: isDark ? theme.bg2 : theme.bg3,
                borderColor: theme.glassBorderStrong,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: theme.glassBorderStrong }]} />

            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>
                {editing ? "Edit Loan" : "New Loan"}
              </Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close" size={22} color={theme.textMuted} />
              </TouchableOpacity>
            </View>

            {/* Form */}
            {renderForm()}

            {/* Borrower picker — absolutely positioned overlay so sheet keeps its height */}
            {showBorrowerPicker && (
              <View style={[styles.pickerOverlay, { backgroundColor: isDark ? theme.bg2 : theme.bg3 }]}>
                {renderBorrowerPicker()}
              </View>
            )}
          </Animated.View>
        </KeyboardAvoidingView>

        {/* Android date picker — renders as native dialog */}
        {Platform.OS === "android" && showDatePicker && (
          <DateTimePicker
            value={datePickerValue}
            mode="date"
            display="default"
            minimumDate={editing ? undefined : new Date()}
            onChange={onDateChange}
          />
        )}
      </Modal>

      {/* iOS date picker panel */}
      {Platform.OS === "ios" && (
        <Modal
          transparent
          visible={showDatePicker}
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          {/* flex:1 backdrop pushes panel to bottom without overlapping it */}
          <TouchableWithoutFeedback onPress={() => setShowDatePicker(false)}>
            <View style={styles.dateBackdrop} />
          </TouchableWithoutFeedback>
          <View style={[styles.datePanel, { backgroundColor: isDark ? theme.bg2 : "#FFFFFF", borderColor: theme.glassBorderStrong }]}>
            <View style={styles.datePanelHeader}>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={{ color: theme.textMuted, fontSize: 15 }}>Cancel</Text>
              </TouchableOpacity>
              <Text style={[styles.datePanelTitle, { color: theme.textPrimary }]}>Select Date</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <Text style={{ color: theme.primary, fontSize: 15, fontWeight: "600" }}>Done</Text>
              </TouchableOpacity>
            </View>
            <DateTimePicker
              value={datePickerValue}
              mode="date"
              display="spinner"
              minimumDate={editing ? undefined : new Date()}
              onChange={onDateChange}
              style={{ height: 180 }}
              textColor={isDark ? "#FFFFFF" : "#0F1419"}
            />
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  kvWrap: { flex: 1, justifyContent: "flex-end" },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 10,
    gap: 14,
    maxHeight: SHEET_H,
  },
  handle: {
    width: 36, height: 4, borderRadius: 2,
    alignSelf: "center", marginBottom: 2,
  },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  errorBox: { flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderRadius: 10, borderWidth: 1 },
  errorText: { fontSize: 13, flex: 1 },
  scrollArea: { flexGrow: 0 },
  fields: { gap: 14, paddingBottom: 4 },
  fieldLabel: { fontSize: 13, fontWeight: "500", marginBottom: 7 },
  fieldHint: { fontSize: 11, marginTop: 5, marginLeft: 2 },
  fieldError: { fontSize: 12, marginTop: 5, marginLeft: 2 },
  selectorBtn: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, borderWidth: 1,
    paddingHorizontal: 16, paddingVertical: 14,
  },
  selectorValue: { fontSize: 15, fontWeight: "500", flex: 1 },
  selectorPlaceholder: { fontSize: 15, flex: 1 },
  inputRow: {
    flexDirection: "row", alignItems: "center",
    borderRadius: 14, borderWidth: 1,
    paddingHorizontal: 16, gap: 8,
  },
  inputAffix: { fontSize: 14, fontWeight: "600" },
  input: { flex: 1, paddingVertical: 14, fontSize: 15 },
  statusRow: { flexDirection: "row", gap: 8 },
  statusChip: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 10, borderWidth: 1 },
  statusChipText: { fontSize: 13, fontWeight: "700" },
  btnRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  btnHalf: { flex: 1 },
  // Borrower picker overlay
  pickerOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 32,
    gap: 12,
  },
  pickerWrap: { flex: 1, gap: 12 },
  pickerHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backBtn: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  searchWrap: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: 12, borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 14, fontWeight: "500", padding: 0 },
  pickerList: { flex: 1 },
  pickerLoading: { paddingVertical: 32, alignItems: "center" },
  pickerEmpty: { paddingVertical: 32, alignItems: "center" },
  pickerEmptyText: { fontSize: 14 },
  borrowerRow: {
    flexDirection: "row", alignItems: "center",
    paddingVertical: 12, gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  borrowerAvatar: {
    width: 38, height: 38, borderRadius: 10,
    alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  borrowerAvatarText: { fontSize: 13, fontWeight: "800", letterSpacing: 0.5 },
  borrowerInfo: { flex: 1, gap: 2 },
  borrowerName: { fontSize: 14, fontWeight: "700" },
  borrowerPhone: { fontSize: 12 },
  // Date picker
  dateBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  datePanelContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  datePanel: {
    borderTopLeftRadius: 20, borderTopRightRadius: 20,
    borderWidth: 1, borderBottomWidth: 0, paddingBottom: 32,
  },
  datePanelHeader: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    paddingHorizontal: 20, paddingVertical: 14,
  },
  datePanelTitle: { fontSize: 15, fontWeight: "700" },
});
