import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardTypeOptions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../utils/colors";

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  disabled?: boolean;
  required?: boolean;
  maxLength?: number;
  dark?: boolean; // ← dark glass theme
}

export function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry,
  keyboardType = "default",
  autoCapitalize = "none",
  disabled,
  required,
  maxLength,
  dark = false,
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = secureTextEntry === true;

  return (
    <View>
      <Text style={dark ? darkStyles.label : lightStyles.label}>
        {label}
        {required && (
          <Text style={dark ? darkStyles.required : lightStyles.required}> *</Text>
        )}
      </Text>
      <View
        style={[
          dark ? darkStyles.inputWrapper : lightStyles.inputWrapper,
          error
            ? dark
              ? darkStyles.inputError
              : lightStyles.inputError
            : dark
            ? darkStyles.inputNormal
            : lightStyles.inputNormal,
          disabled && (dark ? darkStyles.inputDisabled : lightStyles.inputDisabled),
        ]}
      >
        <TextInput
          style={dark ? darkStyles.input : lightStyles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={dark ? Colors.textMuted : Colors.muted}
          secureTextEntry={isPassword && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={!disabled}
          maxLength={maxLength}
          autoCorrect={false}
          autoComplete="off"
        />
        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword((p) => !p)}
            style={styles.iconBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={showPassword ? "eye-off-outline" : "eye-outline"}
              size={19}
              color={dark ? Colors.textMuted : Colors.muted}
            />
          </TouchableOpacity>
        )}
      </View>
      {error ? (
        <Text style={dark ? darkStyles.errorText : lightStyles.errorText}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  iconBtn: { padding: 4 },
});

// ── Light theme ──────────────────────────────────────────────────────────────
const lightStyles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: Colors.foreground,
    marginBottom: 6,
  },
  required: { color: Colors.error },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
  },
  inputNormal: { borderColor: Colors.border },
  inputError: { borderColor: "#EF4444" },
  inputDisabled: { backgroundColor: "#F9FAFB", opacity: 0.7 },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 15,
    color: Colors.foreground,
  },
  errorText: { color: "#EF4444", fontSize: 12, marginTop: 5, marginLeft: 2 },
});

// ── Dark glass theme ─────────────────────────────────────────────────────────
const darkStyles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: "500",
    color: Colors.textSecondary,
    marginBottom: 7,
  },
  required: { color: Colors.error },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    backgroundColor: Colors.glassBg,
    paddingHorizontal: 16,
  },
  inputNormal: { borderColor: Colors.glassBorder },
  inputError: { borderColor: Colors.errorBorder },
  inputDisabled: { opacity: 0.5 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: Colors.white,
  },
  errorText: { color: Colors.error, fontSize: 12, marginTop: 5, marginLeft: 2 },
});
