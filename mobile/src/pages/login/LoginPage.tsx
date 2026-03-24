import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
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
import { Button } from "../../components/ui/Button";
import { TRUST_BADGES } from "./LoginPage.data";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { requestLoginOTP, loginWithOTP } from "../../store/actions/authActions";
import { clearError } from "../../store/slices/authSlice";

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
  const { navigate, setLoggedIn } = useNavigation();
  const { isDark } = useTheme();
  const theme = isDark ? DarkTheme : LightTheme;
  const styles = useMemo(() => makeStyles(theme, isDark), [isDark]);

  const dispatch = useAppDispatch();
  const { isLoading, otpLoading, error: apiError } = useAppSelector((s) => s.auth);

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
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
    dispatch(clearError());
    const result = await dispatch(requestLoginOTP({ email, password }));
    if (requestLoginOTP.fulfilled.match(result)) {
      setStep("otp");
    }
  };

  const handleSignIn = async (code = otp) => {
    if (code.length < 6) return;
    dispatch(clearError());
    const result = await dispatch(loginWithOTP({ email, otp: code }));
    if (loginWithOTP.fulfilled.match(result)) {
      setLoggedIn(true);
      navigate("dashboard");
    }
  };

  // Auto-submit when all 6 digits are filled
  useEffect(() => {
    if (otp.length === 6 && step === "otp") {
      handleSignIn(otp);
    }
  }, [otp]);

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
          <ScrollView
            scrollEnabled={false}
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

            <View style={styles.formArea}>

              {step === "credentials" ? (
                <>
                  <Text style={styles.cardTitle}>Login</Text>
                  <Text style={styles.cardSub}>Sign in to your account</Text>

                  {apiError ? (
                    <View style={styles.errorBox}>
                      <Ionicons name="alert-circle-outline" size={15} color={theme.error} />
                      <Text style={styles.errorText}>{apiError}</Text>
                    </View>
                  ) : null}

                  <View style={styles.fields}>
                    <FormField
                      label="Email"
                      value={email}
                      onChangeText={(v) => { setEmail(v); if (errors.email) setErrors((e) => ({ ...e, email: undefined })); }}
                      placeholder="Email address"
                      error={errors.email}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      required
                    />
                    <View style={styles.fieldGap} />
                    <FormField
                      label="Password"
                      value={password}
                      onChangeText={(v) => { setPassword(v); if (errors.password) setErrors((e) => ({ ...e, password: undefined })); }}
                      placeholder="Password"
                      error={errors.password}
                      secureTextEntry
                      required
                    />
                  </View>

                  <Button
                    title="Let me in"
                    onPress={handleContinue}
                    loading={otpLoading}
                    fullWidth
                    size="lg"
                    style={styles.submitBtn}
                  />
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
                    <OTPInput value={otp} onChange={setOtp} />
                  </View>

                  {isLoading && (
                    <Button
                      title="Signing in…"
                      loading
                      fullWidth
                      size="lg"
                      style={styles.submitBtn}
                    />
                  )}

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
                    onPress={() => { setStep("credentials"); setOtp(""); dispatch(clearError()); }}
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
