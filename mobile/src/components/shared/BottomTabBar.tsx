import React, { useRef, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "../../context/NavigationContext";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import type { Screen } from "../../types/navigation";

const { width } = Dimensions.get("window");

interface Tab {
  key: Screen;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  label: string;
}

const TABS: Tab[] = [
  { key: "landing", icon: "home-outline", iconActive: "home", label: "Home" },
  {
    key: "settings",
    icon: "settings-outline",
    iconActive: "settings",
    label: "Settings",
  },
];

export default function BottomTabBar() {
  const { screen, navigate } = useNavigation();
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  // Animated scale for each tab press
  const scales = useRef(TABS.map(() => new Animated.Value(1))).current;
  // Indicator slide
  const indicatorX = useRef(new Animated.Value(0)).current;
  // Mount fade-in
  const mountAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(mountAnim, {
      toValue: 1,
      tension: 60,
      friction: 10,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const activeIdx = TABS.findIndex((t) => t.key === screen);
    if (activeIdx >= 0) {
      Animated.spring(indicatorX, {
        toValue: activeIdx,
        tension: 80,
        friction: 12,
        useNativeDriver: true,
      }).start();
    }
  }, [screen]);

  const handlePress = (tab: Tab, idx: number) => {
    Animated.sequence([
      Animated.spring(scales[idx], {
        toValue: 0.85,
        tension: 200,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.spring(scales[idx], {
        toValue: 1,
        tension: 120,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
    navigate(tab.key);
  };

  const PILL_WIDTH = Math.min(width * 0.48, 200);
  const TAB_WIDTH = PILL_WIDTH / TABS.length;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity: mountAnim,
          transform: [
            {
              translateY: mountAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [40, 0],
              }),
            },
          ],
        },
      ]}
      pointerEvents="box-none"
    >
      <View
        style={[
          styles.pill,
          {
            width: PILL_WIDTH,
            backgroundColor: theme.tabBarBg,
            borderColor: theme.tabBarBorder,
          },
        ]}
      >
        {/* Sliding active indicator */}
        <Animated.View
          style={[
            styles.indicator,
            {
              width: TAB_WIDTH - 12,
              backgroundColor: isDark
                ? "rgba(43,135,237,0.22)"
                : "rgba(19,97,189,0.12)",
              borderColor: isDark
                ? "rgba(43,135,237,0.35)"
                : "rgba(19,97,189,0.25)",
              transform: [
                {
                  translateX: indicatorX.interpolate({
                    inputRange: [0, 1],
                    outputRange: [6, TAB_WIDTH + 6],
                  }),
                },
              ],
            },
          ]}
        />

        {TABS.map((tab, idx) => {
          const isActive = screen === tab.key;
          return (
            <Animated.View
              key={tab.key}
              style={[styles.tabWrap, { transform: [{ scale: scales[idx] }] }]}
            >
              <TouchableOpacity
                style={[styles.tab, { width: TAB_WIDTH }]}
                onPress={() => handlePress(tab, idx)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={isActive ? tab.iconActive : tab.icon}
                  size={22}
                  color={isActive ? theme.tabBarActive : theme.tabBarInactive}
                />
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 30 : 20,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 999,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 40,
    borderWidth: 1,
    paddingVertical: 8,
    overflow: "hidden",
    // iOS shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    // Android elevation
    elevation: 12,
  },
  indicator: {
    position: "absolute",
    top: 4,
    bottom: 4,
    borderRadius: 32,
    borderWidth: 1,
  },
  tabWrap: {
    flex: 1,
  },
  tab: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
  },
});
