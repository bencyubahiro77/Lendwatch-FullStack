import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StatusBar,
  TextInput,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "../../context/NavigationContext";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme, ThemeColors } from "../../utils/colors";
import { makeStyles } from "./SignupPage.styles";
import { FormField } from "../../components/shared/FormField";

// ─── Constants ───────────────────────────────────────────────────────────────
const PHONE_PREFIXES = ["078", "079", "072", "073"];

function getStrength(pw: string): number {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}
const STRENGTH_LABELS = ["", "Weak", "Fair", "Good", "Strong"];

function getStrengthColor(strength: number, theme: ThemeColors) {
  return [theme.error, theme.error, theme.warning, theme.accentBlue, theme.success][strength] ?? theme.error;
}

interface Errors {
  full_name?: string;
  email?: string;
  phone_number?: string;
  password?: string;
  confirm_password?: string;
}

// ─── Success Screen ───────────────────────────────────────────────────────────
function SuccessScreen({ theme, isDark }: { theme: ThemeColors; isDark: boolean }) {
  const scale = useRef(new Animated.Value(0.7)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
    Animated.timing(progress, { toValue: 1, duration: 2000, useNativeDriver: false }).start();
  }, []);

  const progressWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <View style={[successStyles.root, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.bg} />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={[successStyles.glow, { backgroundColor: theme.successGlass }]} />
      </View>
      <Animated.View style={[successStyles.content, { opacity, transform: [{ scale }] }]}>
        <View style={[
          successStyles.iconBg,
          { backgroundColor: theme.successGlass, borderColor: "rgba(52,211,153,0.3)", shadowColor: theme.success },
        ]}>
          <View style={[successStyles.iconInner, { backgroundColor: theme.success }]}>
            <Ionicons name="checkmark" size={36} color="#FFFFFF" />
          </View>
        </View>
        <Text style={[successStyles.title, { color: theme.textPrimary }]}>Account Created!</Text>
        <Text style={[successStyles.sub, { color: theme.textMuted }]}>
          Welcome to Credora.{"\n"}Taking you to sign in…
        </Text>
        <View style={[successStyles.progressTrack, { backgroundColor: theme.glassBorderStrong }]}>
          <Animated.View style={[successStyles.progressFill, { width: progressWidth, backgroundColor: theme.success }]} />
        </View>
      </Animated.View>
    </View>
  );
}

const successStyles = StyleSheet.create({
  root: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40 },
  glow: {
    position: "absolute",
    top: "20%", left: "10%",
    width: 300, height: 300, borderRadius: 150,
  },
  content: { alignItems: "center", width: "100%" },
  iconBg: {
    width: 100, height: 100, borderRadius: 30,
    borderWidth: 1,
    alignItems: "center", justifyContent: "center",
    marginBottom: 24,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4, shadowRadius: 20, elevation: 10,
  },
  iconInner: { width: 72, height: 72, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -0.6, marginBottom: 10, textAlign: "center" },
  sub: { fontSize: 14, textAlign: "center", lineHeight: 22, marginBottom: 32 },
  progressTrack: { width: "100%", height: 3, borderRadius: 2, overflow: "hidden" },
  progressFill: { height: 3, borderRadius: 2 },
});

// ─── Main Component ───────────────────────────────────────────────────────────
export default function SignupPage() {
  const { navigate } = useNavigation();
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const styles = useMemo(() => makeStyles(theme, isDark), [isDark]);

  const [form, setForm] = useState({
    full_name: "", email: "", phone_prefix: "078", phone_number: "", password: "", confirm_password: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState(false);
  const [prefixOpen, setPrefixOpen] = useState(false);

  const update = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof Errors]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const e: Errors = {};
    if (!form.full_name.trim()) e.full_name = "Full name is required";
    else if (form.full_name.trim().length < 2) e.full_name = "Name must be at least 2 characters";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.phone_number) e.phone_number = "Phone number is required";
    else if (!/^\d{7}$/.test(form.phone_number)) e.phone_number = "Enter exactly 7 digits";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 8) e.password = "Password must be at least 8 characters";
    if (!form.confirm_password) e.confirm_password = "Confirm your password";
    else if (form.confirm_password !== form.password) e.confirm_password = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsLoading(true);
    setApiError("");
    try {
      await new Promise((r) => setTimeout(r, 1200));
      setSuccess(true);
      setTimeout(() => navigate("login"), 2300);
    } catch {
      setApiError("Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (success) return <SuccessScreen theme={theme} isDark={isDark} />;

  const pwStrength = getStrength(form.password);
  const strengthColor = getStrengthColor(pwStrength, theme);

  return (
    <View style={styles.root}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.bg} />

      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.bgGlow1} />
        <View style={styles.bgGlow2} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <SafeAreaView
          style={[
            styles.safeArea,
          ]}
        >
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigate("landing")} activeOpacity={0.7}>
              <Ionicons name="arrow-back" size={18} color={theme.textSecondary} />
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigate("login")}>
              <Text style={styles.signInLink}>Sign In</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo */}
            <View style={styles.logoSection}>
              <View style={styles.logoIconOuter}>
                <View style={styles.logoIconInner}>
                  <Ionicons name="layers" size={22} color="#FFFFFF" />
                </View>
              </View>
              <Text style={styles.logoText}>Credora</Text>
              <Text style={styles.logoSub}>Create your free account</Text>
            </View>

            {/* Card */}
            <View style={styles.card}>
              <View style={styles.cardGlow} />

              {apiError ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle-outline" size={15} color={theme.error} />
                  <Text style={styles.errorText}>{apiError}</Text>
                </View>
              ) : null}

              <FormField label="Full Name" value={form.full_name} onChangeText={(v) => update("full_name", v)}
                placeholder="Jane Doe" error={errors.full_name} autoCapitalize="words" required dark={isDark} />
              <View style={styles.gap} />

              <FormField label="Email address" value={form.email} onChangeText={(v) => update("email", v)}
                placeholder="you@example.com" error={errors.email} keyboardType="email-address" required dark={isDark} />
              <View style={styles.gap} />

              {/* Phone */}
              <View>
                <Text style={styles.fieldLabel}>Phone Number <Text style={styles.required}>*</Text></Text>
                <View style={styles.phoneRow}>
                  <TouchableOpacity
                    style={[styles.prefixBtn, prefixOpen && styles.prefixBtnOpen]}
                    onPress={() => setPrefixOpen((o) => !o)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.prefixBtnText}>{form.phone_prefix}</Text>
                    <Ionicons name={prefixOpen ? "chevron-up" : "chevron-down"} size={12} color={theme.textMuted} />
                  </TouchableOpacity>
                  <TextInput
                    style={[styles.phoneInput, errors.phone_number ? styles.inputErr : styles.inputNormal]}
                    value={form.phone_number}
                    onChangeText={(v) => { if (/^\d*$/.test(v) && v.length <= 7) update("phone_number", v); }}
                    placeholder="1234567"
                    placeholderTextColor={theme.textMuted}
                    keyboardType="numeric"
                    maxLength={7}
                    autoCorrect={false}
                  />
                </View>
                {prefixOpen && (
                  <View style={styles.prefixDropdown}>
                    {PHONE_PREFIXES.map((p) => (
                      <TouchableOpacity
                        key={p}
                        style={[styles.prefixOption, form.phone_prefix === p && styles.prefixOptionActive]}
                        onPress={() => { update("phone_prefix", p); setPrefixOpen(false); }}
                      >
                        <Text style={[styles.prefixOptionText, form.phone_prefix === p && styles.prefixOptionTextActive]}>{p}</Text>
                        {form.phone_prefix === p && <Ionicons name="checkmark" size={13} color={theme.accentBlue} />}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
                {errors.phone_number ? <Text style={styles.fieldError}>{errors.phone_number}</Text> : null}
              </View>
              <View style={styles.gap} />

              <FormField label="Password" value={form.password} onChangeText={(v) => update("password", v)}
                placeholder="Create a strong password" error={errors.password} secureTextEntry required dark={isDark} />
              {form.password.length > 0 && (
                <View style={styles.strengthRow}>
                  <View style={styles.strengthBars}>
                    {[1, 2, 3, 4].map((lvl) => (
                      <View key={lvl} style={[styles.strengthBar, { backgroundColor: pwStrength >= lvl ? strengthColor : theme.glassBorderStrong }]} />
                    ))}
                  </View>
                  <Text style={[styles.strengthLabel, { color: strengthColor }]}>{STRENGTH_LABELS[pwStrength]}</Text>
                </View>
              )}
              <View style={styles.gap} />

              <FormField label="Confirm Password" value={form.confirm_password} onChangeText={(v) => update("confirm_password", v)}
                placeholder="Re-enter your password" error={errors.confirm_password} secureTextEntry required dark={isDark} />
              <View style={{ height: 24 }} />

              <TouchableOpacity
                style={[styles.submitBtn, isLoading && styles.submitDisabled]}
                onPress={handleSubmit}
                disabled={isLoading}
                activeOpacity={0.85}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.submitBtnText}>Create Account</Text>
                )}
              </TouchableOpacity>

              <View style={styles.cardDivider} />

              <View style={styles.footerRow}>
                <Text style={styles.footerText}>Already have an account? </Text>
                <TouchableOpacity onPress={() => navigate("login")}>
                  <Text style={styles.footerAction}>Sign in</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.terms}>
              By creating an account, you agree to our{" "}
              <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
              <Text style={styles.termsLink}>Privacy Policy</Text>.
            </Text>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
