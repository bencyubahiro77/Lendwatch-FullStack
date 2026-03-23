import React, { useRef, useEffect, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Platform,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "../../context/NavigationContext";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { makeStyles } from "./LandingPage.styles";
import {
  SPARKLINE,
  STATS,
  STEPS,
  BORROWER_INITIALS,
  getFeatures,
} from "../../components/landing/data";

// ─── Staggered animation hook ─────────────────────────────────────────────────
function useStaggerAnims(count: number, delay = 60) {
  const anims = useRef(Array.from({ length: count }, () => new Animated.Value(0))).current;
  useEffect(() => {
    Animated.stagger(
      delay,
      anims.map((a) =>
        Animated.spring(a, { toValue: 1, tension: 55, friction: 10, useNativeDriver: true })
      )
    ).start();
  }, []);
  return anims;
}

function animStyle(anim: Animated.Value, offsetY = 28) {
  return {
    opacity: anim,
    transform: [
      {
        translateY: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [offsetY, 0],
        }),
      },
    ],
  };
}

// ─── Component ───────────────────────────────────────────────────────────────
export default function LandingPage() {
  const { navigate } = useNavigation();
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const styles = useMemo(() => makeStyles(theme, isDark), [isDark]);
  const features = useMemo(() => getFeatures(theme), [isDark]);
  const year = new Date().getFullYear();

  const [
    navAnim,
    badgeAnim,
    heroTitleAnim,
    heroSubAnim,
    heroCtaAnim,
    heroCardAnim,
    statsAnim,
    contentAnim,
  ] = useStaggerAnims(8, 65);

  // Pulsing glow orb
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.18, duration: 2400, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 2400, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: theme.bg },
      ]}
    >
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={theme.bg}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 }]}
        showsVerticalScrollIndicator={false}
        bounces
      >
        {/* Ambient glows */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Animated.View
            style={[
              styles.orbBase,
              {
                top: -100, left: -80,
                width: 360, height: 360,
                backgroundColor: theme.primaryGlow,
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />
          <View
            style={[
              styles.orbBase,
              {
                top: 340, right: -80,
                width: 280, height: 280,
                backgroundColor: theme.purpleGlow,
              },
            ]}
          />
          <View
            style={[
              styles.orbBase,
              {
                top: 800, left: -60,
                width: 240, height: 240,
                backgroundColor: isDark ? "rgba(43,135,237,0.12)" : "rgba(19,97,189,0.08)",
              },
            ]}
          />
        </View>

        {/* ── Navbar ── */}
        <Animated.View style={[styles.navbar, animStyle(navAnim, -10)]}>
          <View style={styles.logoRow}>
            <View
              style={[
                styles.logoIconBg,
                { backgroundColor: theme.glassBgStrong, borderColor: theme.glassBorderStrong },
              ]}
            >
              <Ionicons name="layers" size={17} color={isDark ? "#FFFFFF" : theme.primary} />
            </View>
            <Text style={[styles.logoText, { color: theme.textPrimary }]}>Credora</Text>
          </View>
          <TouchableOpacity
            style={[styles.navBtn, { backgroundColor: theme.glassBgMed, borderColor: theme.glassBorderStrong }]}
            onPress={() => navigate("login")}
            activeOpacity={0.75}
          >
            <Text style={[styles.navBtnText, { color: theme.textPrimary }]}>Sign In</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* ── Hero ── */}
        <View style={styles.hero}>
          <Animated.View style={animStyle(badgeAnim)}>
            <View style={[styles.badge, { backgroundColor: theme.glassBgMed, borderColor: theme.glassBorderStrong }]}>
              <View style={[styles.badgeDot, { backgroundColor: theme.accentGreen }]} />
              <Text style={[styles.badgeText, { color: theme.textSecondary }]}>
                Built for Rwanda · Free Early Access
              </Text>
            </View>
          </Animated.View>

          <Animated.Text
            style={[styles.heroTitle, { color: theme.textPrimary }, animStyle(heroTitleAnim, 36)]}
          >
            The Smarter{"\n"}Way to Lend
          </Animated.Text>

          <Animated.Text
            style={[styles.heroSub, { color: theme.textSecondary }, animStyle(heroSubAnim)]}
          >
            Track loans, manage borrowers, and collect MoMo payments — all in one place.
          </Animated.Text>

          <Animated.View style={[styles.heroCtaRow, animStyle(heroCtaAnim)]}>
            <TouchableOpacity
              style={[styles.ctaPrimary, { backgroundColor: theme.primary, shadowColor: theme.primary }]}
              onPress={() => navigate("signup")}
              activeOpacity={0.85}
            >
              <Text style={styles.ctaPrimaryText}>Get Started</Text>
              <Ionicons name="arrow-forward" size={15} color="#FFFFFF" style={{ marginLeft: 6 }} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.ctaGlass, { backgroundColor: theme.glassBgMed, borderColor: theme.glassBorderStrong }]}
              onPress={() => navigate("login")}
              activeOpacity={0.8}
            >
              <Text style={[styles.ctaGlassText, { color: theme.textPrimary }]}>Sign In</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Portfolio Card */}
          <Animated.View style={animStyle(heroCardAnim, 40)}>
            <View style={[styles.portfolioCard, { backgroundColor: theme.glassBgMed, borderColor: theme.glassBorderStrong }]}>
              <View style={[styles.cardGlowAccent, { backgroundColor: theme.primaryGlow }]} />

              <View style={styles.cardHeader}>
                <Text style={[styles.cardLabel, { color: theme.textMuted }]}>PORTFOLIO VALUE</Text>
                <View style={[styles.livePill, { backgroundColor: theme.successGlass, borderColor: "rgba(52,211,153,0.3)" }]}>
                  <View style={[styles.liveDot, { backgroundColor: theme.success }]} />
                  <Text style={[styles.liveText, { color: theme.success }]}>Live</Text>
                </View>
              </View>

              <Text style={[styles.cardAmount, { color: theme.textPrimary }]}>RWF 1,240,000</Text>

              <View style={styles.cardTrendRow}>
                <View style={[styles.trendBadge, { backgroundColor: theme.successGlass }]}>
                  <Ionicons name="trending-up" size={12} color={theme.success} />
                  <Text style={[styles.trendText, { color: theme.success }]}>+18% this quarter</Text>
                </View>
              </View>

              <View style={styles.sparkline}>
                {SPARKLINE.map((h, i) => (
                  <View
                    key={i}
                    style={[
                      styles.sparkBar,
                      { height: Math.round(h * 0.3), backgroundColor: h > 70 ? theme.accentBlue : theme.glassBgStrong },
                    ]}
                  />
                ))}
              </View>

              <View style={[styles.borrowerRow, { borderTopColor: theme.glassBorder }]}>
                {BORROWER_INITIALS.map((l, i) => (
                  <View
                    key={i}
                    style={[
                      styles.avatar,
                      { marginLeft: i === 0 ? 0 : -8, backgroundColor: theme.glassBgStrong, borderColor: theme.bg2 },
                    ]}
                  >
                    <Text style={[styles.avatarText, { color: theme.textSecondary }]}>{l}</Text>
                  </View>
                ))}
                <Text style={[styles.borrowerCount, { color: theme.textMuted }]}>+46 borrowers</Text>
              </View>
            </View>
          </Animated.View>
        </View>

        {/* ── Stats ── */}
        <Animated.View style={animStyle(statsAnim)}>
          <View style={[styles.statsRow, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
            {STATS.map((s, i) => (
              <React.Fragment key={s.val}>
                <View style={styles.statItem}>
                  <Text style={[styles.statVal, { color: theme.textPrimary }]}>{s.val}</Text>
                  <Text style={[styles.statLbl, { color: theme.textMuted }]}>{s.lbl}</Text>
                </View>
                {i < STATS.length - 1 && (
                  <View style={[styles.statSep, { backgroundColor: theme.glassBorderStrong }]} />
                )}
              </React.Fragment>
            ))}
          </View>
        </Animated.View>

        {/* ── Features + Steps + CTA + Footer ── */}
        <Animated.View style={animStyle(contentAnim, 20)}>

          {/* Features */}
          <View style={styles.section}>
            <Text style={[styles.sectionEyebrow, { color: theme.accentBlue }]}>Features</Text>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Everything you need{"\n"}to lend smarter
            </Text>
            <View style={styles.featureGrid}>
              {features.map((f) => (
                <View key={f.title} style={[styles.featureCard, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                  <View style={[styles.featureGlow, { backgroundColor: f.glow }]} />
                  <View style={[styles.featureIconBg, { backgroundColor: f.glow }]}>
                    <Ionicons name={f.icon} size={20} color={f.accent} />
                  </View>
                  <Text style={[styles.featureTitle, { color: theme.textPrimary }]}>{f.title}</Text>
                  <Text style={[styles.featureDesc, { color: theme.textMuted }]}>{f.desc}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* How It Works */}
          <View style={styles.section}>
            <Text style={[styles.sectionEyebrow, { color: theme.accentBlue }]}>How It Works</Text>
            <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
              Up and running{"\n"}in minutes
            </Text>
            <View style={styles.stepsList}>
              {STEPS.map((step, i) => (
                <View key={step.n} style={styles.stepRow}>
                  <View style={styles.stepLeft}>
                    <View style={[styles.stepCircle, { backgroundColor: theme.glassBgStrong, borderColor: theme.primaryBright }]}>
                      <Text style={[styles.stepNumber, { color: theme.accentBlue }]}>{step.n}</Text>
                    </View>
                    {i < STEPS.length - 1 && (
                      <View style={[styles.stepLine, { backgroundColor: theme.glassBorderStrong }]} />
                    )}
                  </View>
                  <View style={styles.stepRight}>
                    <Text style={[styles.stepTitle, { color: theme.textPrimary }]}>{step.title}</Text>
                    <Text style={[styles.stepBody, { color: theme.textMuted }]}>{step.body}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* CTA Card */}
          <View style={styles.ctaSection}>
            <View style={[styles.ctaCard, { backgroundColor: theme.glassBgMed, borderColor: theme.glassBorderStrong }]}>
              <View style={[styles.ctaCardGlow, { backgroundColor: theme.primaryGlow }]} />
              <View style={styles.ctaStarRow}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Ionicons key={i} name="star" size={12} color={theme.accentAmber} />
                ))}
              </View>
              <Text style={[styles.ctaTitle, { color: theme.textPrimary }]}>
                Ready to transform{"\n"}your lending?
              </Text>
              <Text style={[styles.ctaSub, { color: theme.textMuted }]}>
                Join early users getting free access and direct input into what we build next.
              </Text>
              <TouchableOpacity
                style={[styles.ctaBtn, { backgroundColor: isDark ? "#FFFFFF" : theme.primary }]}
                onPress={() => navigate("signup")}
                activeOpacity={0.85}
              >
                <Text style={[styles.ctaBtnText, { color: isDark ? theme.primary : "#FFFFFF" }]}>
                  Create Free Account
                </Text>
                <View style={[styles.ctaBtnArrow, { backgroundColor: isDark ? "rgba(19,97,189,0.12)" : "rgba(255,255,255,0.22)" }]}>
                  <Ionicons name="arrow-forward" size={14} color={isDark ? theme.primary : "#FFFFFF"} />
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: theme.glassBorder }]}>
            <View style={styles.logoRow}>
              <View style={[styles.logoIconBg, { backgroundColor: theme.glassBg, borderColor: theme.glassBorder }]}>
                <Ionicons name="layers" size={15} color={theme.accentBlue} />
              </View>
              <Text style={[styles.footerLogo, { color: theme.textSecondary }]}>Credora</Text>
            </View>
            <Text style={[styles.footerCopy, { color: theme.textMuted }]}>
              © {year} Credora · Built for Rwanda's lending community
            </Text>
            <View style={styles.footerLinks}>
              <Text style={[styles.footerLink, { color: theme.textMuted }]}>Privacy</Text>
              <Text style={[styles.footerDot, { color: theme.textMuted }]}>·</Text>
              <Text style={[styles.footerLink, { color: theme.textMuted }]}>Terms</Text>
            </View>
          </View>

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}
