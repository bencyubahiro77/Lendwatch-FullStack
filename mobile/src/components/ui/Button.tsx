import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";

type Variant = "primary" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled,
  loading,
  fullWidth,
  icon,
  iconPosition = "left",
  style,
}: ButtonProps) {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  const textColor =
    variant === "primary" ? "#FFFFFF" :
    variant === "outline" ? theme.primary :
    theme.accentBlue;

  const containerStyle = [
    styles.base,
    size === "sm" && styles.sizeSm,
    size === "md" && styles.sizeMd,
    size === "lg" && styles.sizeLg,
    variant === "primary" && { backgroundColor: theme.primary },
    variant === "outline" && {
      borderWidth: 1.5,
      borderColor: theme.primary,
      backgroundColor: "transparent" as const,
    },
    fullWidth && styles.fullWidth,
    (disabled || loading) && styles.disabled,
    style,
  ];

  const textStyle = [
    styles.text,
    size === "sm" && styles.textSm,
    size === "md" && styles.textMd,
    size === "lg" && styles.textLg,
    { color: textColor },
  ];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.82}
      style={containerStyle}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "primary" ? "#FFFFFF" : theme.primary}
          style={styles.spinner}
        />
      ) : (
        icon && iconPosition === "left" && (
          <View style={styles.iconLeft}>{icon}</View>
        )
      )}
      {!loading && <Text style={textStyle}>{title}</Text>}
      {!loading && icon && iconPosition === "right" && (
        <View style={styles.iconRight}>{icon}</View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
  },
  sizeSm: { paddingVertical: 8, paddingHorizontal: 16 },
  sizeMd: { paddingVertical: 12, paddingHorizontal: 24 },
  sizeLg: { height: 52, paddingHorizontal: 32 },
  fullWidth: { width: "100%" },
  disabled: { opacity: 0.45 },
  text: { fontWeight: "700" },
  textSm: { fontSize: 13 },
  textMd: { fontSize: 14 },
  textLg: { fontSize: 15 },
  spinner: {},
  iconLeft: { marginRight: 8 },
  iconRight: { marginLeft: 8 },
});
