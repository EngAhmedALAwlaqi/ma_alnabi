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
  warning: COLORS.fire,
  danger: COLORS.danger,
};

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // حساب قوة كلمة المرور تفاعلياً
  const getPasswordStrength = () => {
    if (!password) return { level: 0, text: "", color: P.border };
    if (password.length < 6) return { level: 1, text: "ضعيفة (اقل من ٦ خانات)", color: P.danger };
    if (password.length < 10) return { level: 2, text: "جيدة ومناسبة", color: P.warning };
    return { level: 3, text: "قوية وممتازة", color: P.success };
  };

  const strength = getPasswordStrength();
  const passwordsMatch = password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;

  const handleRegister = () => {
    if (!fullName.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      Alert.alert("تنبيه", "يرجى إدخال اسمك أو اللقب المبارك.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      Alert.alert("تنبيه", "يرجى كتابة بريد إلكتروني صالح.");
      return;
    }
    if (password.length < 6) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      Alert.alert("تنبيه", "يجب أن تكون كلمة المرور ٦ خانات على الأقل.");
      return;
    }
    if (password !== confirmPassword) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      Alert.alert("تنبيه", "كلمتا المرور غير متطابقتين.");
      return;
    }
    if (!agreeTerms) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      Alert.alert("تنبيه", "يرجى الموافقة على شروط الاستخدام.");
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      Alert.alert(
        "أهلاً بك في ركب المحبين!",
        `بارك الله فيك يا ${fullName}. تم إنشاء حسابك بنجاح وحفظ كافة نقاطك في سيرة النبي ﷺ.`,
        [{ text: "الدخول لحسابي", onPress: () => router.replace("/profile") }]
      );
    }, 700);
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
              <Ionicons name="person-add" size={26} color={P.gold} />
            </View>

            <Text style={styles.heroTitle}>إنشاء حساب جديد</Text>
            <Text style={styles.heroSubtitle}>
              انضم إلى ركب المحبين لسيرة النبي ﷺ وابدأ بحفظ نقاطك وتوثيق إنجازاتك اليومية المباركة
            </Text>
          </View>

          {/* استمارة إنشاء الحساب */}
          <View style={styles.formCard}>
            {/* حقل الاسم */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>الاسم أو اللقب المبارك</Text>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="person-outline"
                  size={19}
                  color={fullName ? P.gold : P.textLight}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="مثال: عبد الله، سارة..."
                  placeholderTextColor={P.textLight}
                  value={fullName}
                  onChangeText={setFullName}
                  textAlign="right"
                />
                {fullName.length > 0 && (
                  <Pressable accessibilityRole="button"
                    onPress={() => setFullName("")}
                    hitSlop={8}
                    style={styles.clearBtn}
                  >
                    <Ionicons name="close-circle" size={16} color={P.textLight} />
                  </Pressable>
                )}
              </View>
            </View>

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
              <Text style={styles.inputLabel}>كلمة المرور</Text>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={password ? P.gold : P.textLight}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="٦ خانات على الأقل"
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

              {/* مؤشر قوة كلمة المرور التفاعلي */}
              {password.length > 0 && (
                <View style={styles.strengthRow}>
                  <View style={styles.strengthTrack}>
                    <View
                      style={[
                        styles.strengthBar,
                        {
                          width: `${(strength.level / 3) * 100}%`,
                          backgroundColor: strength.color,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.strengthText, { color: strength.color }]}>
                    {strength.text}
                  </Text>
                </View>
              )}
            </View>

            {/* حقل تأكيد كلمة المرور */}
            <View style={styles.inputGroup}>
              <View style={styles.labelWithBadgeRow}>
                {passwordsMatch && (
                  <View style={styles.matchPill}>
                    <Ionicons name="checkmark-circle" size={13} color={P.success} />
                    <Text style={styles.matchPillText}>متطابقة</Text>
                  </View>
                )}
                <Text style={styles.inputLabel}>تأكيد كلمة المرور</Text>
              </View>
              <View
                style={[
                  styles.inputWrapper,
                  confirmPassword.length > 0 &&
                    (passwordsMatch
                      ? { borderColor: P.success }
                      : { borderColor: P.danger }),
                ]}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  size={19}
                  color={confirmPassword ? (passwordsMatch ? P.success : P.danger) : P.textLight}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.textInput}
                  placeholder="أعد إدخال كلمة المرور"
                  placeholderTextColor={P.textLight}
                  secureTextEntry={!showConfirmPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  textAlign="right"
                />
                <Pressable accessibilityRole="button"
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setShowConfirmPassword((prev) => !prev);
                  }}
                  hitSlop={8}
                  style={styles.eyeBtn}
                >
                  <Ionicons
                    name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                    size={19}
                    color={showConfirmPassword ? P.gold : P.textLight}
                  />
                </Pressable>
              </View>
            </View>

            {/* الموافقة على الشروط */}
            <Pressable accessibilityRole="button"
              style={styles.rememberRow}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setAgreeTerms((prev) => !prev);
              }}
            >
              <View
                style={[
                  styles.checkbox,
                  agreeTerms && styles.checkboxActive,
                ]}
              >
                {agreeTerms && (
                  <Ionicons name="checkmark" size={14} color={COLORS.surface} />
                )}
              </View>
              <Text style={styles.rememberText}>
                أوافق على <Text style={styles.termsHighlight}>شروط الاستخدام</Text> و <Text style={styles.termsHighlight}>سياسة الخصوصية</Text>
              </Text>
            </Pressable>

            {/* زر إنشاء الحساب */}
            <Pressable accessibilityRole="button"
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
              onPress={handleRegister}
              disabled={isSubmitting}
            >
              <Ionicons
                name="sparkles"
                size={18}
                color={P.goldWarm}
                style={{ marginLeft: 6 }}
              />
              <Text style={styles.submitButtonText}>
                {isSubmitting ? "جاري إنشاء الحساب..." : "إنشاء الحساب المبارك"}
              </Text>
            </Pressable>

            {/* خط فاصل */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>أو يمكنك التسجيل عبر</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* أزرار التسجيل السريع */}
            <View style={styles.socialButtonsRow}>
              <Pressable accessibilityRole="button"
                style={styles.socialButton}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  router.replace(HOME_ROUTE);
                }}
              >
                <Ionicons name="person-outline" size={18} color={P.brown} />
                <Text style={styles.socialButtonText}>متابعة كضيف</Text>
              </Pressable>

              <Pressable accessibilityRole="button"
                style={styles.socialButton}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  Alert.alert("تسجيل سريع", "ميزة حساب Apple ستتوفر قريباً بإذن الله.");
                }}
              >
                <Ionicons name="logo-apple" size={18} color={P.brown} />
                <Text style={styles.socialButtonText}>حساب Apple</Text>
              </Pressable>
            </View>
          </View>

          {/* رابط الانتقال إلى تسجيل الدخول */}
          <View style={styles.bottomSwitchRow}>
            <Text style={styles.bottomSwitchPrompt}>لديك حساب بالفعل؟</Text>
            <Pressable accessibilityRole="button"
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                router.push("/login");
              }}
              hitSlop={8}
            >
              <Text style={styles.bottomSwitchLink}>تسجيل الدخول</Text>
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
    paddingVertical: 26,
    paddingHorizontal: 20,
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.brandMid,
    marginBottom: 20,
  },
  emblemBadge: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "rgba(197, 148, 40, 0.15)",
    borderWidth: 1.5,
    borderColor: P.gold,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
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
    marginBottom: 15,
  },
  labelWithBadgeRow: {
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
  matchPill: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.successTint,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  matchPillText: {
    fontFamily: FONTS.arabicMedium,
    fontSize: 11.5,
    color: P.success,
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

  // ── Password Strength Bar ──
  strengthRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
    paddingHorizontal: 2,
  },
  strengthTrack: {
    width: 100,
    height: 5,
    backgroundColor: COLORS.borderSoft,
    borderRadius: 3,
    overflow: "hidden",
  },
  strengthBar: {
    height: "100%",
    borderRadius: 3,
  },
  strengthText: {
    fontFamily: FONTS.arabicMedium,
    fontSize: 11.5,
  },

  // ── Agreement Checkbox ──
  rememberRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
    marginTop: 6,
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
    fontSize: 12.5,
    color: P.textMid,
    flex: 1,
    textAlign: "right",
    lineHeight: 18,
  },
  termsHighlight: {
    color: P.gold,
    fontFamily: FONTS.arabicBold,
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
    marginVertical: 18,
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
