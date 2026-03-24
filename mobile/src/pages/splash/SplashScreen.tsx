import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Animated,
  StatusBar,
} from "react-native";
import { styles } from "./SplashScreen.styles";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "../../context/NavigationContext";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";


export default function SplashScreen() {
  const { navigate } = useNavigation();
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;

  // Animation values
  const orbScale   = useRef(new Animated.Value(0)).current;
  const orbOpacity = useRef(new Animated.Value(0)).current;
  const iconScale  = useRef(new Animated.Value(0.3)).current;
  const iconOpacity= useRef(new Animated.Value(0)).current;
  const wordY      = useRef(new Animated.Value(20)).current;
  const wordOpacity= useRef(new Animated.Value(0)).current;
  const tagY       = useRef(new Animated.Value(14)).current;
  const tagOpacity = useRef(new Animated.Value(0)).current;
  const dotsOpacity= useRef(new Animated.Value(0)).current;
  const exitOpacity= useRef(new Animated.Value(1)).current;

  // Dot pulse loop
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    // ── Entrance sequence ──
    Animated.sequence([
      // 1. Background orb blooms
      Animated.parallel([
        Animated.spring(orbScale,   { toValue: 1, tension: 40, friction: 10, useNativeDriver: true }),
        Animated.timing(orbOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      // 2. Logo icon bounces in
      Animated.parallel([
        Animated.spring(iconScale,   { toValue: 1, tension: 70, friction: 7, useNativeDriver: true }),
        Animated.timing(iconOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),
      // 3. Brand name slides up
      Animated.parallel([
        Animated.spring(wordY,       { toValue: 0, tension: 80, friction: 10, useNativeDriver: true }),
        Animated.timing(wordOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]),
      // 4. Tagline fades in
      Animated.parallel([
        Animated.spring(tagY,       { toValue: 0, tension: 80, friction: 10, useNativeDriver: true }),
        Animated.timing(tagOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]),
      // 5. Loading dots appear
      Animated.timing(dotsOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
    ]).start(() => {
      // ── Dots pulse while waiting ──
      const pulse = (dot: Animated.Value, delay: number) =>
        Animated.loop(
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(dot, { toValue: 1,   duration: 400, useNativeDriver: true }),
            Animated.timing(dot, { toValue: 0.3, duration: 400, useNativeDriver: true }),
          ])
        );
      pulse(dot1, 0).start();
      pulse(dot2, 150).start();
      pulse(dot3, 300).start();

      // ── Exit: fade out entire screen → navigate ──
      setTimeout(() => {
        Animated.timing(exitOpacity, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => navigate("login"));
      }, 1800);
    });
  }, []);

  return (
    <Animated.View style={[styles.root, { backgroundColor: theme.bg, opacity: exitOpacity }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.bg} />

      {/* Ambient bloom orb */}
      <Animated.View
        style={[
          styles.bloomOrb,
          {
            backgroundColor: theme.primaryGlow,
            transform: [{ scale: orbScale }],
            opacity: orbOpacity,
          },
        ]}
        pointerEvents="none"
      />
      <Animated.View
        style={[
          styles.bloomOrb2,
          {
            backgroundColor: theme.purpleGlow,
            transform: [{ scale: orbScale }],
            opacity: orbOpacity,
          },
        ]}
        pointerEvents="none"
      />

      {/* Center content */}
      <View style={styles.center}>
        {/* Logo icon */}
        <Animated.View
          style={[
            styles.iconWrap,
            {
              backgroundColor: theme.glassBgStrong,
              borderColor: theme.glassBorderStrong,
              shadowColor: theme.primary,
              transform: [{ scale: iconScale }],
              opacity: iconOpacity,
            },
          ]}
        >
          <View style={[styles.iconInner, { backgroundColor: theme.primary }]}>
            <Ionicons name="layers" size={32} color="#FFFFFF" />
          </View>
        </Animated.View>

        {/* Brand name */}
        <Animated.Text
          style={[
            styles.brandName,
            {
              color: theme.textPrimary,
              transform: [{ translateY: wordY }],
              opacity: wordOpacity,
            },
          ]}
        >
          Credora
        </Animated.Text>

        {/* Tagline */}
        <Animated.Text
          style={[
            styles.tagline,
            {
              color: theme.textMuted,
              transform: [{ translateY: tagY }],
              opacity: tagOpacity,
            },
          ]}
        >
          Smart lending, simplified
        </Animated.Text>
      </View>

      {/* Loading dots */}
      <Animated.View style={[styles.dotsRow, { opacity: dotsOpacity }]}>
        {[dot1, dot2, dot3].map((dot, i) => (
          <Animated.View
            key={i}
            style={[
              styles.dot,
              { backgroundColor: theme.primary, opacity: dot },
            ]}
          />
        ))}
      </Animated.View>
    </Animated.View>
  );
}

