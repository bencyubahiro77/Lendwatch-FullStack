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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "../../context/NavigationContext";
import { useTheme } from "../../context/ThemeContext";
import { DarkTheme, LightTheme } from "../../utils/colors";
import { makeStyles } from "./LoginPage.styles";
import { FormField } from "../../components/shared/FormField";
import { OTPInput } from "../../components/shared/OTPInput";
import { TRUST_BADGES } from "../../components/landing/data";

type Step = "credentials" | "otp";

interface FormErrors {
  email?: string;
  password?: string;
}

function formatTimer(secs: number) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function LoginPage() {
  const { navigate } = useNavigation();
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const styles = useMemo(() => makeStyles(theme, isDark), [isDark]);

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [timer, setTimer] = useState(120);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (step === "otp") {
      setTimer(120);
      timerRef.current = setInterval(() => {
        setTimer((t) => {
          if (t <= 1) { clearInterval(timerRef.current!); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [step]);

  const validate = () => {
    const e: FormErrors = {};
    if (!email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = "Enter a valid email address";
    if (!password) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = async () => {
    if (!validate()) return;
    setIsLoading(true);
    setApiError("");
    try {
      await new Promise((r) => setTimeout(r, 900));
      setStep("otp");
    } catch {
      setApiError("Invalid email or password.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async () => {
    if (otp.length < 6) return;
    setIsLoading(true);
    setApiError("");
    try {
      await new Promise((r) => setTimeout(r, 900));
      // navigate("dashboard")
    } catch {
      setApiError("Invalid or expired code.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={theme.bg} />

      {/* Ambient glows */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <View style={styles.bgGlow1} />
        <View style={styles.bgGlow2} />
        <View style={styles.bgGlow3} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <SafeAreaView
          style={[
            styles.safeArea,
          ]}
        >
          <TouchableOpacity style={styles.backBtn} onPress={() => navigate("landing")} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={18} color={theme.textSecondary} />
            <Text style={styles.backBtnText}>Back</Text>
          </TouchableOpacity>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Logo */}
            <View style={styles.logoSection}>
              <View style={styles.logoIconOuter}>
                <View style={styles.logoIconInner}>
                  <Ionicons name="layers" size={24} color="#FFFFFF" />
                </View>
              </View>
              <Text style={styles.logoText}>Credora</Text>
            </View>

            {/* Card */}
            <View style={styles.card}>
              <View style={styles.cardGlow} />

              {step === "credentials" ? (
                <>
                  <Text style={styles.cardTitle}>Welcome back</Text>
                  <Text style={styles.cardSub}>Sign in to your account to continue</Text>

                  {apiError ? (
                    <View style={styles.errorBox}>
                      <Ionicons name="alert-circle-outline" size={15} color={theme.error} />
                      <Text style={styles.errorText}>{apiError}</Text>
                    </View>
                  ) : null}

                  <View style={styles.fields}>
                    <FormField
                      label="Email address"
                      value={email}
                      onChangeText={(v) => { setEmail(v); if (errors.email) setErrors((e) => ({ ...e, email: undefined })); }}
                      placeholder="you@example.com"
                      error={errors.email}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      required
                      dark={isDark}
                    />
                    <View style={styles.fieldGap} />
                    <FormField
                      label="Password"
                      value={password}
                      onChangeText={(v) => { setPassword(v); if (errors.password) setErrors((e) => ({ ...e, password: undefined })); }}
                      placeholder="Enter your password"
                      error={errors.password}
                      secureTextEntry
                      required
                      dark={isDark}
                    />
                  </View>

                  <TouchableOpacity
                    style={[styles.submitBtn, isLoading && styles.submitDisabled]}
                    onPress={handleContinue}
                    disabled={isLoading}
                    activeOpacity={0.85}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.submitBtnText}>Continue</Text>
                        <Ionicons name="arrow-forward" size={16} color="#FFFFFF" style={{ marginLeft: 8 }} />
                      </>
                    )}
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <View style={styles.otpIconRow}>
                    <View style={styles.otpIconBg}>
                      <Ionicons name="mail" size={26} color={theme.accentBlue} />
                    </View>
                  </View>
                  <Text style={styles.cardTitle}>Check your inbox</Text>
                  <Text style={styles.cardSub}>
                    6-digit code sent to{"\n"}
                    <Text style={styles.emailHighlight}>{email}</Text>
                  </Text>

                  {apiError ? (
                    <View style={styles.errorBox}>
                      <Ionicons name="alert-circle-outline" size={15} color={theme.error} />
                      <Text style={styles.errorText}>{apiError}</Text>
                    </View>
                  ) : null}

                  <View style={styles.otpWrapper}>
                    <OTPInput value={otp} onChange={setOtp} dark={isDark} />
                  </View>

                  <TouchableOpacity
                    style={[styles.submitBtn, (isLoading || otp.length < 6) && styles.submitDisabled]}
                    onPress={handleSignIn}
                    disabled={isLoading || otp.length < 6}
                    activeOpacity={0.85}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.submitBtnText}>Sign In</Text>
                    )}
                  </TouchableOpacity>

                  <View style={styles.resendRow}>
                    {timer > 0 ? (
                      <Text style={styles.timerText}>
                        Resend in <Text style={styles.timerHighlight}>{formatTimer(timer)}</Text>
                      </Text>
                    ) : (
                      <TouchableOpacity
                        style={styles.resendBtn}
                        onPress={() => { setOtp(""); setStep("credentials"); setTimeout(() => setStep("otp"), 50); }}
                      >
                        <Ionicons name="refresh-outline" size={13} color={theme.accentBlue} />
                        <Text style={styles.resendBtnText}>Resend code</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <TouchableOpacity
                    style={styles.changeEmailBtn}
                    onPress={() => { setStep("credentials"); setOtp(""); setApiError(""); }}
                  >
                    <Ionicons name="arrow-back-outline" size={13} color={theme.textMuted} />
                    <Text style={styles.changeEmailText}>Use a different email</Text>
                  </TouchableOpacity>
                </>
              )}

              <View style={styles.cardDivider} />

              <View style={styles.footerRow}>
                <Text style={styles.footerText}>
                  {step === "credentials" ? "Don't have an account? " : "New here? "}
                </Text>
                <TouchableOpacity onPress={() => navigate("signup")}>
                  <Text style={styles.footerAction}>
                    {step === "credentials" ? "Create one" : "Sign up free"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Trust badges */}
            <View style={styles.trustRow}>
              {TRUST_BADGES.map((t) => (
                <View key={t.text} style={styles.trustBadge}>
                  <Ionicons name={t.icon} size={12} color={theme.textMuted} />
                  <Text style={styles.trustText}>{t.text}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
