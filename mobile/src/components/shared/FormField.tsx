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
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";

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
}: FormFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const isPassword = secureTextEntry === true;

  return (
    <View>
      <Text style={[styles.label, { color: theme.textSecondary }]}>
        {label}
        {required && (
          <Text style={{ color: theme.error }}> *</Text>
        )}
      </Text>
      <View
        style={[
          styles.inputWrapper,
          {
            backgroundColor: isDark ? theme.glassBg : "#FFFFFF",
            borderColor: error
              ? theme.errorBorder
              : isDark
              ? theme.glassBorder
              : "#E5E7EB",
          },
          disabled && styles.inputDisabled,
        ]}
      >
        <TextInput
          style={[styles.input, { color: theme.textPrimary }]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={theme.textMuted}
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
              color={theme.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>
      {error ? (
        <Text style={[styles.errorText, { color: theme.error }]}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 7,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  inputDisabled: { opacity: 0.5 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
  },
  errorText: { fontSize: 12, marginTop: 5, marginLeft: 2 },
  iconBtn: { padding: 4 },
});
