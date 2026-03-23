import React from "react";
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
} from "react-native";
import { Colors } from "../../utils/colors";

type Variant = "primary" | "outline" | "ghost" | "white";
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
}: ButtonProps) {
  const containerStyle = [
    styles.base,
    size === "sm" && styles.sizeSm,
    size === "md" && styles.sizeMd,
    size === "lg" && styles.sizeLg,
    variant === "primary" && styles.variantPrimary,
    variant === "outline" && styles.variantOutline,
    variant === "ghost" && styles.variantGhost,
    variant === "white" && styles.variantWhite,
    fullWidth && styles.fullWidth,
    (disabled || loading) && styles.disabled,
  ];

  const textStyle = [
    styles.text,
    size === "sm" && styles.textSm,
    size === "md" && styles.textMd,
    size === "lg" && styles.textLg,
    variant === "primary" && styles.textOnPrimary,
    variant === "outline" && styles.textOnOutline,
    variant === "ghost" && styles.textOnGhost,
    variant === "white" && styles.textOnWhite,
  ];

  const spinnerColor =
    variant === "primary" ? Colors.white : Colors.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.82}
      style={containerStyle}
    >
      {loading ? (
        <ActivityIndicator size="small" color={spinnerColor} style={styles.spinner} />
      ) : (
        icon && iconPosition === "left" && (
          <View style={styles.iconLeft}>{icon}</View>
        )
      )}
      <Text style={textStyle}>{title}</Text>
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
    borderRadius: 100,
  },
  // Sizes
  sizeSm: { paddingVertical: 8, paddingHorizontal: 16 },
  sizeMd: { paddingVertical: 12, paddingHorizontal: 24 },
  sizeLg: { paddingVertical: 15, paddingHorizontal: 32 },
  // Variants
  variantPrimary: { backgroundColor: Colors.primary },
  variantOutline: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: "transparent",
  },
  variantGhost: { backgroundColor: "transparent" },
  variantWhite: { backgroundColor: Colors.white },
  // Width
  fullWidth: { width: "100%" },
  disabled: { opacity: 0.5 },
  // Text
  text: { fontWeight: "600" },
  textSm: { fontSize: 13 },
  textMd: { fontSize: 14 },
  textLg: { fontSize: 15 },
  textOnPrimary: { color: Colors.white },
  textOnOutline: { color: Colors.primary },
  textOnGhost: { color: Colors.primary },
  textOnWhite: { color: Colors.primary },
  // Icons
  spinner: { marginRight: 8 },
  iconLeft: { marginRight: 8 },
  iconRight: { marginLeft: 8 },
});
