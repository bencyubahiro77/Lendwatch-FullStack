import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
  StatusBar as RNStatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import { useNavigation } from "../../context/NavigationContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { styles } from "./SettingsPage.styles";

// ─── Animated Toggle Switch ────────────────────────────────────────────────────
function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  const slideAnim = useRef(new Animated.Value(isDark ? 1 : 0)).current;
  const bgAnim = useRef(new Animated.Value(isDark ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: isDark ? 1 : 0,
        tension: 100,
        friction: 10,
        useNativeDriver: false,
      }),
      Animated.timing(bgAnim, {
        toValue: isDark ? 1 : 0,
        duration: 280,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isDark]);

  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 26],
  });

  const bgColor = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#CBD5E1", "#1361BD"],
  });

  return (
    <TouchableOpacity onPress={toggleTheme} activeOpacity={0.8}>
      <Animated.View
        style={[
          styles.toggleTrack,
          { backgroundColor: bgColor, borderColor: theme.glassBorderStrong },
        ]}
      >
        <Animated.View
          style={[
            styles.toggleThumb,
            {
              transform: [{ translateX }],
              backgroundColor: "#FFFFFF",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 4,
            },
          ]}
        >
          <Ionicons
            name={isDark ? "moon" : "sunny"}
            size={12}
            color={isDark ? "#1361BD" : "#F59E0B"}
          />
        </Animated.View>
      </Animated.View>
    </TouchableOpacity>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({ label, theme }: { label: string; theme: typeof DarkTheme }) {
  return (
    <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
      {label}
    </Text>
  );
}

// ─── Settings Row ─────────────────────────────────────────────────────────────
function SettingsRow({
  icon,
  iconColor,
  iconBg,
  label,
  value,
  right,
  theme,
  onPress,
  showBorder = true,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  label: string;
  value?: string;
  right?: React.ReactNode;
  theme: typeof DarkTheme;
  onPress?: () => void;
  showBorder?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      style={[
        styles.row,
        {
          backgroundColor: theme.glassBgMed,
          borderColor: theme.glassBorder,
          borderBottomColor: showBorder ? theme.glassBorder : "transparent",
        },
      ]}
    >
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={[styles.rowLabel, { color: theme.textPrimary }]}>{label}</Text>
      <View style={styles.rowRight}>
        {value && (
          <Text style={[styles.rowValue, { color: theme.textMuted }]}>{value}</Text>
        )}
        {right}
        {onPress && !right && (
          <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
        )}
      </View>
    </TouchableOpacity>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function SettingsPage() {
  const { isDark, mode } = useTheme();
  const { isLoggedIn, setLoggedIn, navigate } = useNavigation();
  const theme = isDark ? DarkTheme : LightTheme;

  // Staggered entrance animations
  const headerAnim = useRef(new Animated.Value(0)).current;
  const section1Anim = useRef(new Animated.Value(0)).current;
  const section2Anim = useRef(new Animated.Value(0)).current;
  const section3Anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(80, [
      Animated.spring(headerAnim, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }),
      Animated.spring(section1Anim, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }),
      Animated.spring(section2Anim, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }),
      Animated.spring(section3Anim, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  const animStyle = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      },
    ],
  });

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: theme.bg },
      ]}
    >
      {/* Ambient orbs */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View
          style={[
            styles.orb,
            {
              width: 280,
              height: 280,
              top: -80,
              right: -60,
              backgroundColor: theme.primaryGlow,
            },
          ]}
        />
        <View
          style={[
            styles.orb,
            {
              width: 200,
              height: 200,
              bottom: 120,
              left: -60,
              backgroundColor: theme.purpleGlow,
            },
          ]}
        />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View style={[styles.header, animStyle(headerAnim)]}>
          <View style={styles.headerLeft}>
            <View
              style={[
                styles.headerIconWrap,
                { backgroundColor: theme.glassBgStrong, borderColor: theme.glassBorderStrong },
              ]}
            >
              <Ionicons name="settings" size={22} color={theme.primary} />
            </View>
            <View>
              <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
                Settings
              </Text>
              <Text style={[styles.headerSub, { color: theme.textMuted }]}>
                Customize your experience
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Appearance */}
        <Animated.View style={animStyle(section1Anim)}>
          <SectionHeader label="APPEARANCE" theme={theme} />
          <View style={[styles.card, { borderColor: theme.glassBorder }]}>
            <SettingsRow
              icon="contrast-outline"
              iconColor={theme.primary}
              iconBg={isDark ? "rgba(19,97,189,0.18)" : "rgba(19,97,189,0.10)"}
              label="Theme"
              value={mode === "dark" ? "Dark" : "Light"}
              right={<ThemeToggle />}
              theme={theme}
              showBorder={false}
            />
          </View>
        </Animated.View>

        {/* Account — only shown when logged in */}
        {isLoggedIn && (
          <Animated.View style={animStyle(section2Anim)}>
            <SectionHeader label="ACCOUNT" theme={theme} />
            <View style={[styles.card, { borderColor: theme.glassBorder }]}>
              <SettingsRow
                icon="person-circle-outline"
                iconColor={theme.accentBlue}
                iconBg={isDark ? "rgba(43,135,237,0.18)" : "rgba(43,135,237,0.10)"}
                label="Profile"
                theme={theme}
                onPress={() => {}}
              />
              <View style={[styles.divider, { backgroundColor: theme.glassBorder }]} />
              <SettingsRow
                icon="shield-checkmark-outline"
                iconColor={theme.accentGreen}
                iconBg={isDark ? "rgba(52,211,153,0.18)" : "rgba(52,211,153,0.10)"}
                label="Security"
                theme={theme}
                onPress={() => {}}
              />
              <View style={[styles.divider, { backgroundColor: theme.glassBorder }]} />
              <SettingsRow
                icon="notifications-outline"
                iconColor={theme.accentAmber}
                iconBg={isDark ? "rgba(251,191,36,0.18)" : "rgba(251,191,36,0.10)"}
                label="Notifications"
                theme={theme}
                onPress={() => {}}
                showBorder={false}
              />
            </View>
          </Animated.View>
        )}

        {/* App Info */}
        <Animated.View style={animStyle(section3Anim)}>
          <SectionHeader label="APP" theme={theme} />
          <View style={[styles.card, { borderColor: theme.glassBorder }]}>
            <SettingsRow
              icon="information-circle-outline"
              iconColor={theme.accentPurple}
              iconBg={isDark ? "rgba(167,139,250,0.18)" : "rgba(124,58,237,0.10)"}
              label="About Credora"
              value="v1.0.0"
              theme={theme}
              showBorder={false}
            />
          </View>

          {/* Sign In prompt when logged out */}
          {!isLoggedIn && (
            <TouchableOpacity
              style={[
                styles.signInPrompt,
                {
                  backgroundColor: isDark ? "rgba(19,97,189,0.14)" : "rgba(19,97,189,0.08)",
                  borderColor: isDark ? "rgba(43,135,237,0.30)" : "rgba(19,97,189,0.22)",
                },
              ]}
              onPress={() => navigate("login")}
              activeOpacity={0.75}
            >
              <Ionicons name="log-in-outline" size={18} color={theme.primary} />
              <Text style={[styles.signInText, { color: theme.primary }]}>
                Sign In to your account
              </Text>
              <Ionicons name="chevron-forward" size={16} color={theme.primary} style={{ marginLeft: "auto" }} />
            </TouchableOpacity>
          )}

          {/* Sign Out — only when logged in */}
          {isLoggedIn && (
            <TouchableOpacity
              style={[
                styles.signOut,
                {
                  backgroundColor: isDark ? "rgba(248,113,113,0.10)" : "rgba(220,38,38,0.07)",
                  borderColor: theme.errorBorder,
                },
              ]}
              onPress={() => {
                setLoggedIn(false);
                navigate("landing");
              }}
              activeOpacity={0.75}
            >
              <Ionicons name="log-out-outline" size={18} color={theme.error} />
              <Text style={[styles.signOutText, { color: theme.error }]}>Sign Out</Text>
            </TouchableOpacity>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

