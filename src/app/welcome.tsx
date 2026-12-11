import React, { useEffect, useState } from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { TextLogo } from "../components/TextLogo";
import { useUserActions } from "../store/UserStore";
import { requestPermission } from "../utils/notifications";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { HOME_ROUTE } from "../constants/routes";
import { NAME_MAX, nameError } from "../utils/nameValidation";

/** أول فتح للتطبيق: نسأل عن الاسم فقط، ويقدر يتخطى كضيف. كل شيء يُحفظ على الجهاز. */
export default function WelcomeScreen() {
  const { completeOnboarding } = useUserActions();
  const [name, setName] = useState("");
  const [fade] = useState(() => new Animated.Value(0));
  const [rise] = useState(() => new Animated.Value(24));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 0, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, [fade, rise]);

  const finish = async (value: string) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    // نطلب إذن التذكيرات قبل الدخول (نافذة النظام تظهر مرة واحدة)
    await requestPermission().catch(() => {});
    completeOnboarding(value);
    router.replace(HOME_ROUTE);
  };

  const error = nameError(name, true, "الاسم");
  const ok = !error;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Animated.View style={[styles.content, { opacity: fade, transform: [{ translateY: rise }] }]}>
          <View style={styles.logoWrap}>
            <TextLogo size={260} />
          </View>

          <Text style={styles.title}>أهلاً بك في رحاب السنة</Text>
          <Text style={styles.subtitle}>
            رفيقك اليومي للصلاة على النبي ﷺ، والسنن، والأذكار، وقراءة رياض الصالحين.
          </Text>

          <View style={styles.card}>
            <Text style={styles.label}>بماذا نناديك؟</Text>
            <View style={styles.inputRow}>
              <Ionicons name="person-outline" size={20} color={COLORS.textMuted} />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="اكتب اسمك"
                placeholderTextColor={COLORS.textMuted}
                style={styles.input}
                maxLength={NAME_MAX}
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={() => ok && finish(name)}
                textAlign="right"
              />
            </View>
            {!!name && !!error && <Text style={styles.error}>{error}</Text>}
            <View style={styles.noteRow}>
              <Ionicons name="lock-closed-outline" size={13} color={COLORS.textMuted} />
              <Text style={styles.note}>بياناتك محفوظة على جهازك فقط</Text>
            </View>
          </View>

          <Pressable accessibilityRole="button"
            style={({ pressed }) => [styles.primary, !ok && styles.primaryDisabled, pressed && { opacity: 0.9 }]}
            disabled={!ok}
            onPress={() => finish(name)}
          >
            <Text style={styles.primaryText}>ابدأ الرحلة</Text>
            <Ionicons name="arrow-back" size={18} color={COLORS.textOnDark} />
          </Pressable>

          <Pressable accessibilityRole="button" style={styles.skip} onPress={() => finish("")}>
            <Text style={styles.skipText}>المتابعة كضيف</Text>
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1, paddingHorizontal: 24, justifyContent: "center" },
  logoWrap: { alignItems: "center", marginBottom: 24 },
  title: {
    fontSize: 26,
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    marginTop: 10,
    fontSize: 14.5,
    lineHeight: 24,
    color: COLORS.textMid,
    fontFamily: FONTS.regular,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  card: {
    marginTop: 28,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    ...SHADOW.card,
  },
  label: { fontSize: 15, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  inputRow: {
    marginTop: 12,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.goldTint,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 52,
  },
  input: { flex: 1, fontSize: 16, color: COLORS.textPrimary, fontFamily: FONTS.semiBold, writingDirection: "rtl" },
  noteRow: { marginTop: 10, flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  error: { marginTop: 8, fontSize: 12, color: COLORS.danger, fontFamily: FONTS.semiBold, textAlign: "right" },
  note: { fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular },
  primary: {
    marginTop: 22,
    height: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.brandFill,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    ...SHADOW.strong,
  },
  primaryDisabled: { opacity: 0.45 },
  primaryText: { color: COLORS.textOnDark, fontSize: 16, fontFamily: FONTS.bold, fontWeight: "700" },
  skip: { marginTop: 14, alignSelf: "center", padding: 10 },
  skipText: { color: COLORS.goldDeep, fontSize: 14, fontFamily: FONTS.semiBold, textDecorationLine: "underline" },
});
