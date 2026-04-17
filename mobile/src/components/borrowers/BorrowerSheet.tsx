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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { FormField } from "../shared/FormField";
import { Button } from "../ui/Button";
import type { Borrower } from "../../types/borrower.types";

const { height: SCREEN_H } = Dimensions.get("window");
const SHEET_H = SCREEN_H * 0.56;

const PHONE_PREFIXES = ["078", "079", "072", "073"];

function parsePhone(phone: string): { prefix: string; digits: string } {
  for (const p of PHONE_PREFIXES) {
    if (phone.startsWith(p)) return { prefix: p, digits: phone.slice(p.length) };
  }
  return { prefix: "078", digits: phone };
}

interface BorrowerSheetProps {
  visible: boolean;
  editing: Borrower | null;
  isSaving: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (data: { name: string; phone: string }) => void;
}

export function BorrowerSheet({ visible, editing, isSaving, error, onClose, onSave }: BorrowerSheetProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  const slideAnim = useRef(new Animated.Value(SHEET_H)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const [name, setName] = useState("");
  const [phonePrefix, setPhonePrefix] = useState("078");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [prefixOpen, setPrefixOpen] = useState(false);
  const [nameErr, setNameErr] = useState("");
  const [phoneErr, setPhoneErr] = useState("");

  useEffect(() => {
    if (visible) {
      setName(editing?.name ?? "");
      const parsed = parsePhone(editing?.phone ?? "");
      setPhonePrefix(parsed.prefix);
      setPhoneDigits(editing ? parsed.digits : "");
      setNameErr("");
      setPhoneErr("");
      setPrefixOpen(false);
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
    if (!name.trim()) { setNameErr("Name is required"); ok = false; } else setNameErr("");
    if (phoneDigits.trim().length !== 7) { setPhoneErr("Enter exactly 7 digits"); ok = false; } else setPhoneErr("");
    return ok;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({ name: name.trim(), phone: phonePrefix + phoneDigits.trim() });
  };

  return (
    <Modal transparent visible={visible} animationType="none" onRequestClose={onClose}>
      {/* Backdrop */}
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
              {editing ? "Edit Borrower" : "Add Borrower"}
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

          {/* Fields */}
          <View style={styles.fields}>
            <FormField
              label="Full Name"
              value={name}
              onChangeText={(v) => { setName(v); if (nameErr) setNameErr(""); }}
              placeholder="e.g. Jean Habimana"
              error={nameErr}
              autoCapitalize="words"
              required
            />

            {/* Phone with prefix selector */}
            <View>
              <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
                Phone Number <Text style={{ color: theme.error }}>*</Text>
              </Text>
              <View style={styles.phoneRow}>
                {/* Prefix picker */}
                <TouchableOpacity
                  style={[
                    styles.prefixBtn,
                    {
                      backgroundColor: isDark ? theme.glassBg : "#FFFFFF",
                      borderColor: phoneErr
                        ? theme.errorBorder
                        : isDark ? theme.glassBorder : "#E5E7EB",
                    },
                  ]}
                  onPress={() => setPrefixOpen((o) => !o)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.prefixText, { color: theme.textPrimary }]}>{phonePrefix}</Text>
                  <Ionicons
                    name={prefixOpen ? "chevron-up" : "chevron-down"}
                    size={12}
                    color={theme.textMuted}
                  />
                </TouchableOpacity>

                {/* 7-digit only input */}
                <View
                  style={[
                    styles.digitsWrap,
                    {
                      backgroundColor: isDark ? theme.glassBg : "#FFFFFF",
                      borderColor: phoneErr
                        ? theme.errorBorder
                        : isDark ? theme.glassBorder : "#E5E7EB",
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.digitsInput, { color: theme.textPrimary }]}
                    value={phoneDigits}
                    onChangeText={(v) => {
                      if (/^\d*$/.test(v) && v.length <= 7) {
                        setPhoneDigits(v);
                        if (phoneErr) setPhoneErr("");
                      }
                    }}
                    placeholder="1234567"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="numeric"
                    maxLength={7}
                    autoCorrect={false}
                  />
                  <Text
                    style={[
                      styles.digitCount,
                      { color: phoneDigits.length === 7 ? theme.success : theme.textMuted },
                    ]}
                  >
                    {phoneDigits.length}/7
                  </Text>
                </View>
              </View>

              {/* Prefix dropdown */}
              {prefixOpen && (
                <View
                  style={[
                    styles.dropdown,
                    {
                      backgroundColor: isDark ? theme.bg2 : "#FFFFFF",
                      borderColor: theme.glassBorder,
                    },
                  ]}
                >
                  {PHONE_PREFIXES.map((p, i) => (
                    <TouchableOpacity
                      key={p}
                      style={[
                        styles.dropdownItem,
                        i < PHONE_PREFIXES.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.glassBorder },
                        phonePrefix === p && { backgroundColor: theme.primaryGlow },
                      ]}
                      onPress={() => { setPhonePrefix(p); setPrefixOpen(false); }}
                    >
                      <Text style={[styles.dropdownText, { color: theme.textPrimary }]}>{p}</Text>
                      {phonePrefix === p && <Ionicons name="checkmark" size={14} color={theme.primary} />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {phoneErr ? (
                <Text style={[styles.fieldError, { color: theme.error }]}>{phoneErr}</Text>
              ) : null}
            </View>
          </View>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <Button title="Cancel" variant="outline" onPress={onClose} style={styles.btnHalf} />
            <Button
              title={editing ? "Save Changes" : "Add Borrower"}
              onPress={handleSave}
              loading={isSaving}
              style={styles.btnHalf}
            />
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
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
    gap: 16,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 4,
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
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  errorText: { fontSize: 13, flex: 1 },
  fields: { gap: 12 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 7,
  },
  phoneRow: {
    flexDirection: "row",
    gap: 8,
  },
  prefixBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  prefixText: {
    fontSize: 15,
    fontWeight: "600",
  },
  digitsWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  digitsInput: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
  },
  digitCount: {
    fontSize: 11,
    fontWeight: "600",
  },
  dropdown: {
    marginTop: 6,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dropdownText: {
    fontSize: 14,
    fontWeight: "600",
  },
  fieldError: {
    fontSize: 12,
    marginTop: 5,
    marginLeft: 2,
  },
  btnRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  btnHalf: { flex: 1 },
});
