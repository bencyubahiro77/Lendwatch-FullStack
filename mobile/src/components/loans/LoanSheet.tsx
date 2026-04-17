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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { Button } from "../ui/Button";
import { BorrowerPickerModal } from "./BorrowerPickerModal";
import type { Loan, LoanStatus } from "../../types/loan.types";
import type { Borrower } from "../../types/borrower.types";

const { height: SCREEN_H } = Dimensions.get("window");
const SHEET_H = SCREEN_H * 0.82;

const STATUSES: { key: LoanStatus; label: string; color: string }[] = [
  { key: "pending", label: "Pending", color: "#1361BD" },
  { key: "overdue", label: "Overdue", color: "#DC2626" },
  { key: "paid",    label: "Paid",    color: "#059669" },
];

// Auto-format date input as DD/MM/YYYY
function formatDateInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

// Convert DD/MM/YYYY → YYYY-MM-DD for API
function toISODate(display: string): string | null {
  const parts = display.split("/");
  if (parts.length !== 3 || parts[2].length !== 4) return null;
  const [dd, mm, yyyy] = parts;
  if (!dd || !mm || !yyyy) return null;
  return `${yyyy}-${mm}-${dd}`;
}

// Convert YYYY-MM-DD → DD/MM/YYYY for display
function toDisplayDate(iso: string): string {
  if (!iso) return "";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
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

  const slideAnim = useRef(new Animated.Value(SHEET_H)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const [selectedBorrower, setSelectedBorrower] = useState<Borrower | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [amount, setAmount] = useState("");
  const [interestRate, setInterestRate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<LoanStatus>("pending");

  const [borrowerErr, setBorrowerErr] = useState("");
  const [amountErr, setAmountErr] = useState("");
  const [dueDateErr, setDueDateErr] = useState("");

  useEffect(() => {
    if (visible) {
      if (editing) {
        setSelectedBorrower({ id: editing.borrower.id, name: editing.borrower.name, phone: editing.borrower.phone, user_id: 0, created_at: "" });
        setAmount(String(editing.amount));
        setInterestRate(editing.interest_rate > 0 ? String(editing.interest_rate) : "");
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
      Animated.parallel([
        Animated.spring(slideAnim, { toValue: 0, tension: 70, friction: 14, useNativeDriver: true }),
        Animated.timing(backdropAnim, { toValue: 1, duration: 240, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: SHEET_H, duration: 260, useNativeDriver: true }),
        Animated.timing(backdropAnim, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start();
    }
  }, [visible, editing]);

  const validate = () => {
    let ok = true;
    if (!selectedBorrower) { setBorrowerErr("Please select a borrower"); ok = false; } else setBorrowerErr("");
    const amt = parseFloat(amount);
    if (!amount || isNaN(amt) || amt <= 0) { setAmountErr("Enter a valid amount"); ok = false; } else setAmountErr("");
    const iso = toISODate(dueDate);
    if (!iso) { setDueDateErr("Enter date as DD/MM/YYYY"); ok = false; }
    else {
      const d = new Date(iso);
      if (isNaN(d.getTime())) { setDueDateErr("Invalid date"); ok = false; }
      else if (!editing && d < new Date(new Date().toDateString())) { setDueDateErr("Due date cannot be in the past"); ok = false; }
      else setDueDateErr("");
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

  const isPaid = editing?.status === "paid";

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
            {/* Handle */}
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

            {/* API error */}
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
              {/* Borrower selector */}
              <View>
                <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                  Borrower <Text style={{ color: theme.error }}>*</Text>
                </Text>
                <TouchableOpacity
                  style={[
                    styles.selectorBtn,
                    {
                      backgroundColor: isDark ? theme.glassBg : "#FFFFFF",
                      borderColor: borrowerErr ? theme.errorBorder : isDark ? theme.glassBorder : "#E5E7EB",
                    },
                  ]}
                  onPress={() => !editing && setPickerVisible(true)}
                  activeOpacity={editing ? 1 : 0.7}
                >
                  {selectedBorrower ? (
                    <Text style={[styles.selectorValue, { color: theme.textPrimary }]}>
                      {selectedBorrower.name}
                    </Text>
                  ) : (
                    <Text style={[styles.selectorPlaceholder, { color: theme.textMuted }]}>
                      Tap to select a borrower
                    </Text>
                  )}
                  {!editing && (
                    <Ionicons name="chevron-down" size={16} color={theme.textMuted} />
                  )}
                </TouchableOpacity>
                {borrowerErr ? <Text style={[styles.fieldError, { color: theme.error }]}>{borrowerErr}</Text> : null}
              </View>

              {/* Amount */}
              <View>
                <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                  Amount <Text style={{ color: theme.error }}>*</Text>
                </Text>
                <View style={[styles.inputRow, { backgroundColor: isDark ? theme.glassBg : "#FFFFFF", borderColor: amountErr ? theme.errorBorder : isDark ? theme.glassBorder : "#E5E7EB" }]}>
                  <Text style={[styles.inputPrefix, { color: theme.textMuted }]}>RWF</Text>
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
                <View style={[styles.inputRow, { backgroundColor: isDark ? theme.glassBg : "#FFFFFF", borderColor: isDark ? theme.glassBorder : "#E5E7EB" }]}>
                  <TextInput
                    style={[styles.input, { color: theme.textPrimary }]}
                    value={interestRate}
                    onChangeText={(v) => { if (/^\d*\.?\d*$/.test(v)) setInterestRate(v); }}
                    placeholder="e.g. 5"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="decimal-pad"
                    autoCorrect={false}
                  />
                  <Text style={[styles.inputSuffix, { color: theme.textMuted }]}>%</Text>
                </View>
                <Text style={[styles.fieldHint, { color: theme.textMuted }]}>
                  Leave empty to use your account default
                </Text>
              </View>

              {/* Due date */}
              <View>
                <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                  Due Date <Text style={{ color: theme.error }}>*</Text>
                </Text>
                <View style={[styles.inputRow, { backgroundColor: isDark ? theme.glassBg : "#FFFFFF", borderColor: dueDateErr ? theme.errorBorder : isDark ? theme.glassBorder : "#E5E7EB" }]}>
                  <Ionicons name="calendar-outline" size={16} color={theme.textMuted} />
                  <TextInput
                    style={[styles.input, { color: theme.textPrimary }]}
                    value={dueDate}
                    onChangeText={(v) => {
                      setDueDate(formatDateInput(v));
                      if (dueDateErr) setDueDateErr("");
                    }}
                    placeholder="DD/MM/YYYY"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="numeric"
                    maxLength={10}
                    autoCorrect={false}
                  />
                </View>
                {dueDateErr ? <Text style={[styles.fieldError, { color: theme.error }]}>{dueDateErr}</Text> : null}
              </View>

              {/* Status — edit mode only */}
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
                          <Text style={[styles.statusChipText, { color: active ? s.color : theme.textMuted }]}>
                            {s.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  {isPaid && (
                    <Text style={[styles.fieldHint, { color: theme.textMuted }]}>
                      Paid loans cannot have their status changed
                    </Text>
                  )}
                </View>
              )}
            </ScrollView>

            {/* Buttons */}
            <View style={styles.btnRow}>
              <Button title="Cancel" variant="outline" onPress={onClose} style={styles.btnHalf} />
              <Button
                title={editing ? "Save Changes" : "Create Loan"}
                onPress={handleSave}
                loading={isSaving}
                style={styles.btnHalf}
              />
            </View>
          </Animated.View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Borrower picker slides over the sheet */}
      <BorrowerPickerModal
        visible={pickerVisible}
        selectedId={selectedBorrower?.id}
        onSelect={(b) => { setSelectedBorrower(b); if (borrowerErr) setBorrowerErr(""); }}
        onClose={() => setPickerVisible(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  kvWrap: {
    flex: 1,
    justifyContent: "flex-end",
  },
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 17, fontWeight: "800", letterSpacing: -0.3 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  errorText: { fontSize: 13, flex: 1 },
  scrollArea: { flexGrow: 0 },
  fields: { gap: 14, paddingBottom: 4 },
  fieldLabel: { fontSize: 13, fontWeight: "500", marginBottom: 7 },
  fieldHint: { fontSize: 11, marginTop: 5, marginLeft: 2 },
  fieldError: { fontSize: 12, marginTop: 5, marginLeft: 2 },
  selectorBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  selectorValue: { fontSize: 15, fontWeight: "500", flex: 1 },
  selectorPlaceholder: { fontSize: 15, flex: 1 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    gap: 8,
  },
  inputPrefix: { fontSize: 14, fontWeight: "600" },
  inputSuffix: { fontSize: 14, fontWeight: "600" },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
  },
  statusRow: {
    flexDirection: "row",
    gap: 8,
  },
  statusChip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  statusChipText: { fontSize: 13, fontWeight: "700" },
  btnRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  btnHalf: { flex: 1 },
});
