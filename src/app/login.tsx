import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { IslamicWatermark } from "../components/IslamicWatermark";
import { FONTS } from "../constants/fonts";
import { COLORS } from "../constants/theme";
import { HOME_ROUTE } from "../constants/routes";

const P = {
  bg: COLORS.background,
  brownDark: COLORS.brandDeep,
  brown: COLORS.brand,
  brownMid: COLORS.brandSoft,
  brownLight: COLORS.textMid,
  gold: COLORS.gold,
  goldWarm: COLORS.goldLight,
  goldPale: COLORS.goldTint,
  goldBorder: COLORS.border,
  cream: COLORS.surface,
  border: COLORS.border,
  textDark: COLORS.brandDeep,
  textMid: COLORS.textMid,
  textLight: COLORS.textMuted,
  success: COLORS.success,
};

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      Alert.alert("تنبيه", "يرجى إدخال البريد الإلكتروني وكلمة المرور للمتابعة.");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      Alert.alert(
        "مرحباً بك مجدداً!",
        "تم تسجيل دخولك بنجاح، ومزامنة نقاطك وإنجازاتك في سيرة النبي ﷺ.",
        [{ text: "متابعة", onPress: () => router.replace("/profile") }]
      );
    }, 700);
  };

  const handleForgotPassword = () => {
    Haptics.selectionAsync().catch(() => {});
    Alert.alert(
      "استعادة كلمة المرور",
      "أدخل بريدك الإلكتروني وسنرسل لك رابطاً لاستعادة كلمة المرور الخاصة بحسابك.",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "إرسال الرابط",
          onPress: () => {
            Alert.alert("تم الإرسال", "تم إرسال تعليمات استعادة كلمة المرور إلى بريدك.");
          },
        },
      ]
    );
  };

  const handleGuestLogin = () => {
    Haptics.selectionAsync().catch(() => {});
    router.replace(HOME_ROUTE);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* شريط الرجوع العلوي (اليمين في RTL) */}
          <View style={styles.topNavRow}>
            <Pressable
              style={styles.backButton}
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="رجوع"
            >
              <Ionicons name="chevron-forward" size={20} color={P.brown} />
            </Pressable>

            <View style={styles.appPill}>
              <Ionicons name="sparkles" size={13} color={P.gold} />
              <Text style={styles.appPillText}>مع النبي ﷺ</Text>
            </View>
          </View>

          {/* بطاقة الواجهة العلوية الفاخرة */}
          <View style={styles.heroContainer}>
            <IslamicWatermark opacity={0.06} size={220} />

            <View style={styles.emblemBadge}>
              <Ionicons name="shield-checkmark" size={28} color={P.gold} />
            </View>

            <Text style={styles.heroTitle}>مرحباً بك مجدداً</Text>
            <Text style={styles.heroSubtitle}>
              سجّل دخولك لمتابعة حفظ تقدمك ونقاطك وإنجازاتك في سيرة الحبيب المصطفى ﷺ
            </Text>
          </View>

          {/* استمارة تسجيل الدخول */}
          <View style={styles.formCard}>
            {/* حقل البريد الإلكتروني */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>البريد الإلكتروني</Text>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color={email ? P.gold : P.textLight}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="name@example.com"
                  placeholderTextColor={P.textLight}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={setEmail}
                  textAlign="right"
                />
                {email.length > 0 && (
                  <Pressable accessibilityRole="button"
                    onPress={() => setEmail("")}
                    hitSlop={8}
                    style={styles.clearBtn}
                  >
                    <Ionicons name="close-circle" size={16} color={P.textLight} />
                  </Pressable>
                )}
              </View>
            </View>

            {/* حقل كلمة المرور */}
            <View style={styles.inputGroup}>
              <View style={styles.labelWithLinkRow}>
                <Pressable accessibilityRole="button" onPress={handleForgotPassword} hitSlop={6}>
                  <Text style={styles.forgotPasswordLink}>نسيت كلمة المرور؟</Text>
                </Pressable>
                <Text style={styles.inputLabel}>كلمة المرور</Text>
              </View>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={password ? P.gold : P.textLight}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="••••••••"
                  placeholderTextColor={P.textLight}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  textAlign="right"
                />
                <Pressable accessibilityRole="button"
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setShowPassword((prev) => !prev);
                  }}
                  hitSlop={8}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={19}
                    color={showPassword ? P.gold : P.textLight}
                  />
                </Pressable>
              </View>
            </View>

            {/* خيار تذكرني */}
            <Pressable accessibilityRole="button"
              style={styles.rememberRow}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setRememberMe((prev) => !prev);
              }}
            >
              <View
                style={[
                  styles.checkbox,
                  rememberMe && styles.checkboxActive,
                ]}
              >
                {rememberMe && (
                  <Ionicons name="checkmark" size={14} color={COLORS.surface} />
                )}
              </View>
              <Text style={styles.rememberText}>تذكّر تسجيل دخولي على هذا الجهاز</Text>
            </Pressable>

            {/* زر تسجيل الدخول الرئيسي */}
            <Pressable accessibilityRole="button"
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={isSubmitting}
            >
              <Ionicons
                name="log-in-outline"
                size={20}
                color={COLORS.surface}
                style={{ marginLeft: 6 }}
              />
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "جاري الدخول..." : "تسجيل الدخول"}
              </Text>
            </Pressable>

            {/* خط فاصل */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>أو يمكنك المتابعة عبر</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* أزرار الدخول السريع */}
            <View style={styles.socialButtonsRow}>
              {/* الدخول كضيف */}
              <Pressable accessibilityRole="button"
                style={styles.socialButton}
                onPress={handleGuestLogin}
              >
                <Ionicons name="person-outline" size={18} color={P.brown} />
                <Text style={styles.socialButtonText}>المتابعة كضيف</Text>
              </Pressable>

              {/* حساب آبل أو جوجل */}
              <Pressable accessibilityRole="button"
                style={styles.socialButton}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  Alert.alert("تسجيل سريع", "ميزة الربط السريع ستتوفر في التحديث القادم بإذن الله.");
                }}
              >
                <Ionicons name="logo-apple" size={18} color={P.brown} />
                <Text style={styles.socialButtonText}>حساب Apple</Text>
              </Pressable>
            </View>
          </View>

          {/* رابط الانتقال إلى إنشاء حساب */}
          <View style={styles.bottomSwitchRow}>
            <Text style={styles.bottomSwitchPrompt}>ليس لديك حساب بعد؟</Text>
            <Pressable accessibilityRole="button"
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                router.push("/register");
              }}
              hitSlop={8}
            >
              <Text style={styles.bottomSwitchLink}>إنشاء حساب جديد</Text>
            </Pressable>
          </View>

          <View style={{ height: 24 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: P.bg,
  },
  keyboardView: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },

  // ── Top Navigation Row ──
  topNavRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: P.cream,
    borderWidth: 1,
    borderColor: P.border,
    alignItems: "center",
    justifyContent: "center",
  },
  appPill: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: P.goldPale,
    borderWidth: 1,
    borderColor: P.goldBorder,
  },
  appPillText: {
    fontFamily: FONTS.arabicMedium,
    fontSize: 13,
    color: P.brown,
  },

  // ── Hero Section ──
  heroContainer: {
    backgroundColor: P.brownDark,
    borderRadius: 22,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.brandMid,
    marginBottom: 20,
  },
  emblemBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(197, 148, 40, 0.15)",
    borderWidth: 1.5,
    borderColor: P.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  heroTitle: {
    fontFamily: FONTS.arabicBold,
    fontSize: 22,
    color: COLORS.surface,
    marginBottom: 8,
    textAlign: "center",
  },
  heroSubtitle: {
    fontFamily: FONTS.arabicRegular,
    fontSize: 13.5,
    color: COLORS.textOnDarkMuted,
    textAlign: "center",
    lineHeight: 22,
    maxWidth: 290,
  },

  // ── Form Card ──
  formCard: {
    backgroundColor: P.cream,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: P.border,
    padding: 20,
    shadowColor: COLORS.brandDeep,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 18,
  },
  inputGroup: {
    marginBottom: 16,
  },
  labelWithLinkRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  inputLabel: {
    fontFamily: FONTS.arabicBold,
    fontSize: 13.5,
    color: P.textDark,
    textAlign: "right",
    marginBottom: 6,
  },
  forgotPasswordLink: {
    fontFamily: FONTS.arabicMedium,
    fontSize: 12.5,
    color: P.gold,
  },
  inputWrapper: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1.2,
    borderColor: P.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 50,
  },
  inputIcon: {
    marginRight: 2,
  },
  textInput: {
    flex: 1,
    fontFamily: FONTS.arabicRegular,
    fontSize: 14,
    color: P.textDark,
    paddingHorizontal: 10,
    height: "100%",
  },
  clearBtn: {
    padding: 4,
  },
  eyeBtn: {
    padding: 4,
  },

  // ── Remember Me ──
  rememberRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
    marginTop: 4,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: P.border,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxActive: {
    backgroundColor: P.gold,
    borderColor: P.gold,
  },
  rememberText: {
    fontFamily: FONTS.arabicRegular,
    fontSize: 13,
    color: P.textMid,
  },

  // ── Submit Button ──
  submitButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: P.brownDark,
    borderRadius: 14,
    height: 52,
    borderWidth: 1,
    borderColor: P.gold,
    shadowColor: P.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    fontFamily: FONTS.arabicBold,
    fontSize: 16,
    color: COLORS.surface,
  },

  // ── Divider ──
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: P.border,
  },
  dividerText: {
    fontFamily: FONTS.arabicRegular,
    fontSize: 12,
    color: P.textLight,
    paddingHorizontal: 12,
  },

  // ── Social Buttons ──
  socialButtonsRow: {
    flexDirection: "row-reverse",
    gap: 12,
  },
  socialButton: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.surfaceWarm,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    height: 44,
  },
  socialButtonText: {
    fontFamily: FONTS.arabicMedium,
    fontSize: 13,
    color: P.textDark,
  },

  // ── Bottom Switch Link ──
  bottomSwitchRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
  },
  bottomSwitchPrompt: {
    fontFamily: FONTS.arabicRegular,
    fontSize: 13.5,
    color: P.textMid,
  },
  bottomSwitchLink: {
    fontFamily: FONTS.arabicBold,
    fontSize: 13.5,
    color: P.gold,
    textDecorationLine: "underline",
  },
});
