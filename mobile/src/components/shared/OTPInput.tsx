import React, { useRef } from "react";
import {
  View,
  TextInput,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from "react-native";
import { Colors } from "../../utils/colors";

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  dark?: boolean;
}

export function OTPInput({ value, onChange, length = 6, dark = false }: OTPInputProps) {
  const inputRefs = useRef<(TextInput | null)[]>([]);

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

  const s = dark ? darkStyles : lightStyles;

  return (
    <View style={styles.container}>
      {Array.from({ length }).map((_, index) => (
        <TextInput
          key={index}
          ref={(ref) => {
            inputRefs.current[index] = ref;
          }}
          style={[s.box, value[index] ? s.boxFilled : s.boxEmpty]}
          value={value[index] || ""}
          onChangeText={(text) => handleChange(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          keyboardType="numeric"
          maxLength={1}
          selectTextOnFocus
          textAlign="center"
          caretHidden
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
  },
});

const lightStyles = StyleSheet.create({
  box: {
    width: 46,
    height: 54,
    borderWidth: 1.5,
    borderRadius: 12,
    fontSize: 22,
    fontWeight: "700",
    color: Colors.foreground,
    backgroundColor: Colors.white,
  },
  boxEmpty: { borderColor: Colors.border },
  boxFilled: {
    borderColor: Colors.primary,
    backgroundColor: "#EFF6FF",
  },
});

const darkStyles = StyleSheet.create({
  box: {
    width: 46,
    height: 54,
    borderWidth: 1.5,
    borderRadius: 14,
    fontSize: 22,
    fontWeight: "700",
    color: Colors.white,
    backgroundColor: Colors.glassBg,
  },
  boxEmpty: { borderColor: Colors.glassBorder },
  boxFilled: {
    borderColor: Colors.primaryBright,
    backgroundColor: "rgba(43, 135, 237, 0.14)",
  },
});
