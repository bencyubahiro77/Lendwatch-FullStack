import React, { useRef, useEffect, useMemo } from "react";
import { View, Text, TouchableOpacity, Animated, Dimensions } from "react-native";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "../../../context/NavigationContext";
import { useTheme } from "../../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../../utils/colors";
import { useAppSelector } from "../../../store/hooks";
import { styles, AI_BTN_SIZE, SIDE_PAD, GAP } from "./BottomTabBar.styles";
import type { Screen } from "../../../types/navigation";

const { width } = Dimensions.get("window");

interface Tab {
  key: Screen;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  label: string;
}

const BASE_TABS: Tab[] = [
  { key: "dashboard", icon: "home-outline",   iconActive: "home",   label: "Home"      },
  { key: "borrowers", icon: "people-outline", iconActive: "people", label: "Borrowers" },
  { key: "loans",     icon: "card-outline",   iconActive: "card",   label: "Loans"     },
];

const ADMIN_TAB: Tab = {
  key: "users",
  icon: "person-circle-outline",
  iconActive: "person-circle",
  label: "Users",
};

export default function BottomTabBar() {
  const { screen, navigate } = useNavigation();
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  const isAdmin = useAppSelector((state) => {
    const user = state.auth.user;
    return user?.is_admin === true || user?.role === "Admin";
  });

  const TABS = useMemo(() => {
    if (!isAdmin) return BASE_TABS;
    return [...BASE_TABS, ADMIN_TAB];
  }, [isAdmin]);

  const scales     = useRef<Animated.Value[]>([]).current;
  while (scales.length < TABS.length) scales.push(new Animated.Value(1));

  const aiScale    = useRef(new Animated.Value(1)).current;
  const indicatorX = useRef(new Animated.Value(0)).current;
  const mountAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(mountAnim, { toValue: 1, tension: 55, friction: 11, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    const idx = TABS.findIndex((t) => t.key === screen);
    if (idx >= 0) {
      Animated.spring(indicatorX, { toValue: idx, tension: 80, friction: 14, useNativeDriver: true }).start();
    }
  }, [screen, TABS]);

  const bounce = (anim: Animated.Value) => {
    Animated.sequence([
      Animated.spring(anim, { toValue: 0.88, tension: 200, friction: 8, useNativeDriver: true }),
      Animated.spring(anim, { toValue: 1,    tension: 120, friction: 6, useNativeDriver: true }),
    ]).start();
  };

  const PILL_WIDTH = width - SIDE_PAD * 2 - AI_BTN_SIZE - GAP;
  const TAB_WIDTH  = PILL_WIDTH / TABS.length;

  const blurIntensity = isDark ? 40 : 55;
  const blurTint      = isDark ? "dark" : "light";

  // AI button — neutral glass
  const aiBtnBg     = isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.55)";
  const aiBtnBorder = isDark ? "rgba(255,255,255,0.14)" : "rgba(19,97,189,0.18)";

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: mountAnim,
          transform: [{ translateY: mountAnim.interpolate({ inputRange: [0, 1], outputRange: [70, 0] }) }],
        },
      ]}
      pointerEvents="box-none"
    >
      {/* ── Pill ───────────────────────────────────────────── */}
      <View style={[styles.pillOuter, { borderColor: theme.tabBarBorder }]}>
        <BlurView intensity={blurIntensity} tint={blurTint} style={styles.blurFill}>

          {/* Glass shimmer */}
          <View style={[styles.topHighlight, { backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.65)" }]} />


          <View style={styles.tabRow}>
            {TABS.map((tab, idx) => {
              const isActive = screen === tab.key;
              return (
                <Animated.View key={tab.key} style={[styles.tabWrap, { transform: [{ scale: scales[idx] }] }]}>
                  <TouchableOpacity
                    style={[styles.tab, { width: TAB_WIDTH }]}
                    onPress={() => { bounce(scales[idx]); navigate(tab.key); }}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={isActive ? tab.iconActive : tab.icon}
                      size={24}
                      color={isActive ? theme.tabBarActive : theme.tabBarInactive}
                    />
                    <Text
                      style={[
                        styles.label,
                        { color: isActive ? theme.tabBarActive : theme.tabBarInactive },
                        isActive && styles.labelActive,
                      ]}
                      numberOfLines={1}
                    >
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

        </BlurView>
      </View>

      {/* ── AI Button ──────────────────────────────────────── */}
      <Animated.View style={{ transform: [{ scale: aiScale }] }}>
        <BlurView
          intensity={blurIntensity}
          tint={blurTint}
          style={[styles.aiBtn, { borderColor: aiBtnBorder }]}
        >
          <View style={[styles.aiBtnInner, { backgroundColor: aiBtnBg }]}>
            <TouchableOpacity
              style={styles.aiBtnInner}
              onPress={() => { bounce(aiScale); navigate("ai"); }}
              activeOpacity={0.8}
            >
              <Ionicons name="sparkles" size={26} color={theme.tabBarActive} />
            </TouchableOpacity>
          </View>
        </BlurView>
      </Animated.View>

    </Animated.View>
  );
}
