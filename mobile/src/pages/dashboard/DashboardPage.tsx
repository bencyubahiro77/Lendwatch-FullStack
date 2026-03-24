import React, { useMemo } from "react";
import { View, Text, StyleSheet, StatusBar, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { useAppSelector } from "../../store/hooks";
import { useNavigation } from "../../context/NavigationContext";
import { makeStyles } from "./DashboardPage.styles";

export default function DashboardPage() {
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const styles = useMemo(() => makeStyles(theme), [isDark]);
  const user = useAppSelector((state) => state.auth.user);
  const { navigate } = useNavigation();

  return (
    <View style={styles.root}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.bg} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.glow1} />
        <View style={styles.glow2} />
      </View>
      <SafeAreaView style={styles.safeArea}>
        {/* Top-right settings button */}
        <View style={styles.topBar}>
          <View style={{ flex: 1 }} />
          <TouchableOpacity
            style={[
              styles.settingsBtn,
              {
                backgroundColor: isDark ? theme.glassBgMed : theme.glassBgStrong,
                borderColor: theme.glassBorderStrong,
              },
            ]}
            onPress={() => navigate("settings")}
            activeOpacity={0.75}
          >
            <Ionicons name="settings-outline" size={20} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={[styles.greeting, { color: theme.textPrimary }]}>
            Hello, {user?.full_name?.split(" ")[0] ?? "there"} 👋
          </Text>
          <Text style={[styles.sub, { color: theme.textMuted }]}>
            Dashboard coming soon
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
