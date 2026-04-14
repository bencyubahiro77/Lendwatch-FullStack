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
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { FormField } from "../shared/FormField";
import { Button } from "../ui/Button";
import type { AppUser } from "../../types/user.types";

const { height: SCREEN_H } = Dimensions.get("window");
const SHEET_H = SCREEN_H * 0.78;

interface UserSheetProps {
  visible: boolean;
  editing: AppUser | null;
  isSaving: boolean;
  error: string | null;
  onClose: () => void;
  onSave: (data: {
    full_name: string;
    email: string;
    phone_number: string;
    password: string;
  }) => void;
}

export function UserSheet({ visible, editing, isSaving, error, onClose, onSave }: UserSheetProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  const slideAnim = useRef(new Animated.Value(SHEET_H)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const [fullNameErr, setFullNameErr] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [phoneErr, setPhoneErr] = useState("");
  const [passwordErr, setPasswordErr] = useState("");

  useEffect(() => {
    if (visible) {
      setFullName(editing?.full_name ?? "");
      setEmail(editing?.email ?? "");
      setPhone(editing?.phone_number ?? "");
      setPassword("");
      setFullNameErr("");
      setEmailErr("");
      setPhoneErr("");
      setPasswordErr("");
      // reset error state handled by parent via clearError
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
    if (!fullName.trim()) { setFullNameErr("Full name is required"); ok = false; } else setFullNameErr("");
    if (!editing && !email.trim()) { setEmailErr("Email is required"); ok = false; } else setEmailErr("");
    if (!phone.trim()) { setPhoneErr("Phone number is required"); ok = false; } else setPhoneErr("");
    if (!editing && !password.trim()) { setPasswordErr("Password is required"); ok = false; } else setPasswordErr("");
    return ok;
  };


  const handleSave = () => {
    if (!validate()) return;
    onSave({
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone_number: phone.trim(),
      password: password.trim(),
    });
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
              {editing ? "Edit User" : "Add User"}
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
          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.fields}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <FormField
              label="Full Name"
              value={fullName}
              onChangeText={(v) => { setFullName(v); if (fullNameErr) setFullNameErr(""); }}
              placeholder="e.g. Jean Habimana"
              error={fullNameErr}
              autoCapitalize="words"
              required
            />
            <FormField
              label="Email"
              value={email}
              onChangeText={(v) => { setEmail(v); if (emailErr) setEmailErr(""); }}
              placeholder="e.g. jean@example.com"
              error={emailErr}
              keyboardType="email-address"
              autoCapitalize="none"
              disabled={!!editing}
              required={!editing}
            />
            <FormField
              label="Phone Number"
              value={phone}
              onChangeText={(v) => { setPhone(v); if (phoneErr) setPhoneErr(""); }}
              placeholder="e.g. +250788123456"
              error={phoneErr}
              keyboardType="phone-pad"
              required
            />
            {!editing && (
              <FormField
                label="Password"
                value={password}
                onChangeText={(v) => { setPassword(v); if (passwordErr) setPasswordErr(""); }}
                placeholder="Min 8 characters"
                error={passwordErr}
                secureTextEntry
                required
              />
            )}
          </ScrollView>

          {/* Buttons */}
          <View style={styles.btnRow}>
            <Button title="Cancel" variant="outline" onPress={onClose} style={styles.btnHalf} />
            <Button
              title={editing ? "Save Changes" : "Add User"}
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
    gap: 14,
    maxHeight: SHEET_H,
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
  fields: { gap: 12, paddingBottom: 4 },
  btnRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  btnHalf: { flex: 1 },
});
