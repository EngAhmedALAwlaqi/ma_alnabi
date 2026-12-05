/**
 * معلومات الحساب: الاسم الأول، اسم العائلة، البريد، الجوال (محفوظة على الجهاز).
 * كلمة المرور تظهر «قريباً» لأن التطبيق ما زال بلا خادم حسابات، وحفظها على الجهاز لا معنى له.
 */
import React, { useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { KeyboardTypeOptions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { FadeInView, PressableScale, ScreenHeader } from "../components/ui";
import { useUser } from "../store/UserStore";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";

type IconName = keyof typeof Ionicons.glyphMap;

const toLatinDigits = (v: string) => v.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** جوال سعودي: 05XXXXXXXX أو +9665XXXXXXXX أو 9665XXXXXXXX، أو أي رقم دولي يبدأ بـ + (٨–١٥ رقماً) */
const isPhone = (v: string) => {
  const d = toLatinDigits(v).replace(/[\s-]/g, "");
  return /^05\d{8}$/.test(d) || /^(\+?966)5\d{8}$/.test(d) || /^\+\d{8,15}$/.test(d);
};

const Field: React.FC<{
  icon: IconName;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  error?: string | null;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "words";
  ltr?: boolean;
  first?: boolean;
  maxLength?: number;
}> = ({ icon, label, value, onChange, placeholder, error, keyboardType, autoCapitalize = "none", ltr, first, maxLength = 40 }) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.field, !first && styles.fieldBorder]}>
      <View style={[styles.fieldIcon, focused && styles.fieldIconOn]}>
        <Ionicons name={icon} size={17} color={focused ? COLORS.surface : COLORS.goldInk} />
      </View>
      <View style={styles.flex}>
        <Text style={[styles.fieldLabel, !!error && styles.fieldLabelErr]}>{label}</Text>
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textMuted}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          maxLength={maxLength}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, ltr && styles.inputLtr]}
          textAlign={ltr && value ? "left" : "right"}
          accessibilityLabel={label}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </View>
  );
};

/** النموذج يأخذ قيمه الأولى من الحالة المحفوظة، فلا نرسمه قبل تحميلها من الجهاز */
export default function AccountScreen() {
  const { hydrated } = useUser();
  if (!hydrated) return <SafeAreaView style={styles.safe} />;
  return <AccountForm />;
}

function AccountForm() {
  const { state, updateProfile } = useUser();
  const initial = state.profile;
  const [firstName, setFirstName] = useState(initial.firstName || state.name);
  const [lastName, setLastName] = useState(initial.lastName);
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone);
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);

  const errors = useMemo(
    () => ({
      firstName: !firstName.trim() ? "الاسم الأول مطلوب" : null,
      email: email.trim() && !EMAIL_RE.test(email.trim()) ? "صيغة البريد غير صحيحة، مثال: name@mail.com" : null,
      phone: phone.trim() && !isPhone(phone) ? "اكتب رقماً صحيحاً، مثال: 05XXXXXXXX" : null,
    }),
    [firstName, email, phone]
  );
  const valid = !errors.firstName && !errors.email && !errors.phone;
  const dirty =
    firstName.trim() !== (initial.firstName || state.name) ||
    lastName.trim() !== initial.lastName ||
    email.trim() !== initial.email ||
    toLatinDigits(phone.trim()) !== initial.phone;

  const save = () => {
    setTried(true);
    if (!valid) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      return;
    }
    updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      phone: toLatinDigits(phone.trim()).replace(/[\s-]/g, ""),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  const initials = firstName.trim().charAt(0) || "؟";
  const show = (e: string | null) => (tried ? e : null);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScreenHeader title="معلومات الحساب" subtitle="اسمك وطرق التواصل معك" />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <FadeInView style={styles.avatarWrap}>
            <View style={styles.avatarRing}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            </View>
            <Text style={styles.preview} numberOfLines={1}>
              {[firstName.trim(), lastName.trim()].filter(Boolean).join(" ") || "اسمك هنا"}
            </Text>
          </FadeInView>

          <Text style={styles.group}>الاسم</Text>
          <View style={styles.card}>
            <Field first icon="person-outline" label="الاسم الأول" value={firstName} onChange={setFirstName} placeholder="مثال: عبدالله" error={show(errors.firstName)} autoCapitalize="words" maxLength={24} />
            <Field icon="people-outline" label="اسم العائلة (اللقب)" value={lastName} onChange={setLastName} placeholder="مثال: القحطاني" autoCapitalize="words" maxLength={30} />
          </View>

          <Text style={styles.group}>التواصل</Text>
          <View style={styles.card}>
            <Field first icon="mail-outline" label="البريد الإلكتروني" value={email} onChange={setEmail} placeholder="name@mail.com" error={show(errors.email)} keyboardType="email-address" ltr maxLength={60} />
            <Field icon="call-outline" label="رقم الجوال" value={phone} onChange={setPhone} placeholder="05XXXXXXXX" error={show(errors.phone)} keyboardType="phone-pad" ltr maxLength={16} />
          </View>

          <Text style={styles.group}>الأمان</Text>
          <View style={styles.card}>
            <View style={styles.field} accessible accessibilityLabel="كلمة المرور، قريباً عند ربط الحساب">
              <View style={styles.fieldIcon}>
                <Ionicons name="lock-closed-outline" size={17} color={COLORS.goldInk} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.fieldLabel}>كلمة المرور</Text>
                <Text style={styles.muted}>تتوفر عند ربط حسابك بالخادم</Text>
              </View>
              <View style={styles.soon}>
                <Text style={styles.soonText}>قريباً</Text>
              </View>
            </View>
          </View>

          <View style={styles.note}>
            <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.success} />
            <Text style={styles.noteText}>بياناتك محفوظة على جهازك فقط، ولا تُرسل لأي جهة.</Text>
          </View>
        </ScrollView>

        <View style={styles.bottom}>
          <PressableScale
            onPress={save}
            disabled={!dirty && !saved}
            style={[styles.saveBtn, !dirty && !saved && styles.saveBtnOff, saved && styles.saveBtnDone]}
            accessibilityLabel="حفظ التغييرات"
          >
            <Ionicons name={saved ? "checkmark-circle" : "save-outline"} size={18} color={COLORS.surface} />
            <Text style={styles.saveText}>{saved ? "تم الحفظ" : "حفظ التغييرات"}</Text>
          </PressableScale>
          {saved ? (
            <PressableScale haptic={false} onPress={() => router.back()} style={styles.backLink} accessibilityLabel="رجوع إلى حسابي">
              <Text style={styles.backLinkText}>رجوع إلى حسابي</Text>
            </PressableScale>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 30 },

  avatarWrap: { alignItems: "center", marginTop: 6, marginBottom: 4 },
  avatarRing: { padding: 4, borderRadius: 60, borderWidth: 1.5, borderColor: COLORS.goldLight },
  avatar: { width: 88, height: 88, borderRadius: 44, backgroundColor: COLORS.brand, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 32, color: COLORS.goldGlow, fontFamily: FONTS.quranBold, fontWeight: "700" },
  preview: { marginTop: 10, fontSize: 18, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800" },

  group: { marginTop: 22, marginBottom: 8, marginRight: 6, fontSize: 13, color: COLORS.textMuted, fontFamily: FONTS.semiBold, fontWeight: "600", textAlign: "right" },
  card: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, ...SHADOW.card },
  field: { flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingVertical: 12 },
  fieldBorder: { borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  fieldIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.goldTint, alignItems: "center", justifyContent: "center" },
  fieldIconOn: { backgroundColor: COLORS.gold },
  fieldLabel: { fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.semiBold, fontWeight: "600", textAlign: "right" },
  fieldLabelErr: { color: COLORS.danger },
  input: { marginTop: 2, paddingVertical: 4, fontSize: 16, color: COLORS.textPrimary, fontFamily: FONTS.semiBold },
  inputLtr: { writingDirection: "ltr" },
  error: { marginTop: 2, fontSize: 11.5, color: COLORS.danger, fontFamily: FONTS.regular, textAlign: "right" },
  muted: { marginTop: 3, fontSize: 13, color: COLORS.textMid, fontFamily: FONTS.regular, textAlign: "right" },
  soon: { backgroundColor: COLORS.goldTint, borderWidth: 1, borderColor: COLORS.successBorder, borderRadius: RADIUS.pill, paddingHorizontal: 10, paddingVertical: 3 },
  soonText: { fontSize: 11.5, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },

  note: { marginTop: 18, flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 6 },
  noteText: { fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },

  bottom: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 8, borderTopWidth: 1, borderTopColor: COLORS.borderSoft, backgroundColor: COLORS.background },
  saveBtn: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: COLORS.brand, borderRadius: RADIUS.md, paddingVertical: 15 },
  saveBtnOff: { backgroundColor: COLORS.textMuted, opacity: 0.6 },
  saveBtnDone: { backgroundColor: COLORS.success },
  saveText: { fontSize: 16, color: COLORS.surface, fontFamily: FONTS.bold, fontWeight: "700" },
  backLink: { alignSelf: "center", marginTop: 8, padding: 6 },
  backLinkText: { fontSize: 13.5, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, textDecorationLine: "underline" },
});
