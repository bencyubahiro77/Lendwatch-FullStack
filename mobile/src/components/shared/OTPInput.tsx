import React, { useRef } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
}

export function OTPInput({ value, onChange, length = 6 }: OTPInputProps) {
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  const handleChange = (text: string, index: number) => {
    const digit = text.replace(/[^0-9]/g, "").slice(-1);
    const chars = value.split("");
    chars[index] = digit;
    const updated = chars.join("").slice(0, length);
    onChange(updated);
    if (digit && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    if (e.nativeEvent.key === "Backspace" && !value[index] && index > 0) {
      const chars = value.split("");
      chars[index - 1] = "";
      onChange(chars.join(""));
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {Array.from({ length }).map((_, index) => {
        const isFilled = !!value[index];
        return (
          <TextInput
            key={index}
            ref={(ref) => { inputRefs.current[index] = ref; }}
            style={[
              styles.box,
              {
                color: theme.textPrimary,
                borderColor: isFilled
                  ? theme.primaryBright
                  : isDark ? theme.glassBorder : "#E5E7EB",
                backgroundColor: isFilled
                  ? isDark ? "rgba(43, 135, 237, 0.14)" : "#EFF6FF"
                  : isDark ? theme.glassBg : "#FFFFFF",
              },
            ]}
            value={value[index] || ""}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            keyboardType="numeric"
            maxLength={1}
            selectTextOnFocus
            textAlign="center"
            caretHidden
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
  },
  box: {
    width: 46,
    height: 54,
    borderWidth: 1.5,
    borderRadius: 14,
    fontSize: 22,
    fontWeight: "700",
  },
});
