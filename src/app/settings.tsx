import React, { useCallback, useEffect, useState } from "react";
import { Alert, AppState, Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { FadeInView, ScreenHeader, SectionTitle } from "../components/ui";
import { useUser } from "../store/UserStore";
import { COLORS, RADIUS, SHADOW } from "../constants/theme";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import {
  PermissionStatus,
  formatHour,
  getPermission,
  openSystemSettings,
  requestPermission,
  salawatTimes,
  sendTestNotification,
  syncReminders,
} from "../utils/notifications";

type IconName = keyof typeof Ionicons.glyphMap;

/* صف إعداد مع مفتاح */
const ToggleRow: React.FC<{
  icon: IconName;
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
  first?: boolean;
}> = ({ icon, title, subtitle, value, onChange, first }) => (
  <View style={[styles.row, !first && styles.rowBorder]}>
    <View style={styles.rowIcon}>
      <Ionicons name={icon} size={19} color={COLORS.goldInk} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.rowTitle}>{title}</Text>
      <Text style={styles.rowSub}>{subtitle}</Text>
    </View>
    <Switch value={value} onValueChange={onChange} trackColor={{ true: COLORS.gold, false: COLORS.border }} thumbColor={COLORS.surface} />
  </View>
);

/* اختيار من خيارات */
function ChoiceRow<T extends number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.choiceWrap}>
      <Text style={styles.choiceLabel}>{label}</Text>
      <View style={styles.choiceRow}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Pressable accessibilityRole="button"
              key={o.value}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                onChange(o.value);
              }}
              style={[styles.choice, on && styles.choiceOn]}
            >
              <Text style={[styles.choiceText, on && { color: COLORS.textOnDark }]}>{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const formatMinutes = (m: number) => formatHour(Math.floor(m / 60) % 24, m % 60);
const hourOptions = (hours: number[]) => hours.map((h) => ({ value: h, label: formatHour(h) }));

export default function SettingsScreen() {
  const { state, updateSettings, updateRiyadh, resetAll } = useUser();
  const { settings, riyadh } = state;
  const [permission, setPermission] = useState<PermissionStatus>("undetermined");

  const refreshPermission = useCallback(() => {
    getPermission().then(setPermission).catch(() => {});
  }, []);

  // نحدّث حالة الإذن عند العودة من إعدادات الجهاز
  useEffect(() => {
    refreshPermission();
    const sub = AppState.addEventListener("change", (s) => s === "active" && refreshPermission());
    return () => sub.remove();
  }, [refreshPermission]);

  /** عند تفعيل أي تذكير نتأكد من الإذن ثم نعيد الجدولة */
  const ensureAndSync = async (
    settingsPatch: Partial<typeof settings> = {},
    riyadhPatch: Partial<typeof riyadh> = {}
  ) => {
    const status = await requestPermission();
    setPermission(status);
    // نستخدم القيم الجديدة مباشرة (تحديث الحالة لم يصل بعد)
    if (status === "granted")
      await syncReminders({ ...state, settings: { ...settings, ...settingsPatch }, riyadh: { ...riyadh, ...riyadhPatch } });
    return status;
  };

  const toggle = (patch: Partial<typeof settings>, enabling: boolean) => {
    updateSettings(patch);
    if (enabling) ensureAndSync(patch);
  };

  const handleTest = async () => {
    const ok = await sendTestNotification();
    setPermission(ok ? "granted" : await getPermission());
    Alert.alert(
      ok ? "تم الإرسال" : "الإشعارات غير مفعّلة",
      ok ? "سيصلك تذكير تجريبي خلال ٥ ثوانٍ، يمكنك الخروج من التطبيق لرؤيته." : "فعّل الإشعارات لتطبيق «مع النبي ﷺ» من إعدادات الجهاز."
    );
  };

  const anyEnabled =
    settings.salawatReminder ||
    settings.adhkarReminder ||
    settings.fridayReminder ||
    settings.duhaReminder ||
    settings.witrReminder ||
    settings.readingReminder ||
    riyadh.reminderEnabled;
  const count =
    (settings.salawatReminder ? salawatTimes(settings.salawatInterval).length : 0) +
    (settings.adhkarReminder ? 2 : 0) +
    (settings.duhaReminder ? 1 : 0) +
    (settings.witrReminder ? 1 : 0) +
    (settings.readingReminder ? 2 : 0) +
    (riyadh.reminderEnabled ? 1 : 0);

  const confirmReset = () =>
    Alert.alert("تصفير التقدم", "سيتم حذف كل نقاطك وتقدمك المحفوظ على هذا الجهاز. هل أنت متأكد؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "تصفير",
        style: "destructive",
        onPress: () => {
          resetAll();
          router.replace("/welcome");
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="الإعدادات" subtitle="التذكيرات وتفضيلاتك" />

        {/* حالة الإشعارات */}
        {permission !== "granted" && permission !== "unsupported" && (
          <FadeInView style={styles.banner}>
            <Ionicons name="notifications-off-outline" size={22} color={COLORS.goldLight} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>الإشعارات غير مفعّلة</Text>
              <Text style={styles.bannerSub}>فعّلها ليصلك تذكير الصلاة على النبي ﷺ والأذكار وموعد القراءة.</Text>
            </View>
            <Pressable accessibilityRole="button"
              style={styles.bannerBtn}
              onPress={async () => {
                const s = await ensureAndSync();
                if (s === "denied") openSystemSettings();
              }}
            >
              <Text style={styles.bannerBtnText}>{permission === "denied" ? "الإعدادات" : "تفعيل"}</Text>
            </Pressable>
          </FadeInView>
        )}
        {permission === "unsupported" && (
          <View style={[styles.banner, { backgroundColor: COLORS.beige }]}>
            <Ionicons name="information-circle-outline" size={22} color={COLORS.goldDeep} />
            <Text style={[styles.bannerSub, { flex: 1, color: COLORS.textMid }]}>التذكيرات تعمل على الجوال فقط، وليس في نسخة المتصفح.</Text>
          </View>
        )}
        {permission === "granted" && anyEnabled && (
          <View style={styles.okRow}>
            <Ionicons name="checkmark-circle" size={17} color={COLORS.success} />
            <Text style={styles.okText}>التذكيرات مفعّلة، {toArabicNumerals(count)} تذكيراً يومياً</Text>
          </View>
        )}

        {/* الصلاة على النبي ﷺ */}
        <SectionTitle title="الصلاة على النبي ﷺ" />
        <View style={styles.card}>
          <ToggleRow
            first
            icon="heart-outline"
            title="تذكير الصلاة على النبي ﷺ"
            subtitle="تذكيرات خلال اليوم من ٨ص إلى ١٠م"
            value={settings.salawatReminder}
            onChange={(v) => toggle({ salawatReminder: v }, v)}
          />
          {settings.salawatReminder && (
            <ChoiceRow
              label="التكرار"
              value={settings.salawatInterval}
              onChange={(v) => updateSettings({ salawatInterval: v })}
              options={[
                { value: 0.5 as const, label: "كل نص ساعة" },
                { value: 1 as const, label: "كل ساعة" },
                { value: 2 as const, label: "كل ساعتين" },
                { value: 3 as const, label: "كل ٣ ساعات" },
                { value: 4 as const, label: "كل ٤ ساعات" },
              ]}
            />
          )}
        </View>

        {/* الأذكار */}
        <SectionTitle title="الأذكار" />
        <View style={styles.card}>
          <ToggleRow
            first
            icon="sunny-outline"
            title="أذكار الصباح والمساء"
            subtitle={`الصباح ${formatHour(settings.morningHour)}، المساء ${formatHour(settings.eveningHour)}`}
            value={settings.adhkarReminder}
            onChange={(v) => toggle({ adhkarReminder: v }, v)}
          />
          {settings.adhkarReminder && (
            <>
              <ChoiceRow
                label="أذكار الصباح"
                value={settings.morningHour}
                onChange={(v) => updateSettings({ morningHour: v })}
                options={hourOptions([5, 6, 7, 8])}
              />
              <ChoiceRow
                label="أذكار المساء"
                value={settings.eveningHour}
                onChange={(v) => updateSettings({ eveningHour: v })}
                options={hourOptions([16, 17, 18, 19])}
              />
            </>
          )}
          <ToggleRow
            icon="calendar-outline"
            title="تذكير يوم الجمعة"
            subtitle="الإكثار من الصلاة على النبي ﷺ وسورة الكهف (٩ص)"
            value={settings.fridayReminder}
            onChange={(v) => toggle({ fridayReminder: v }, v)}
          />
        </View>

        {/* السنن */}
        <SectionTitle title="السنن" />
        <View style={styles.card}>
          <ToggleRow
            first
            icon="sunny"
            title="صلاة الضحى"
            subtitle={`يومياً الساعة ${formatHour(settings.duhaHour)}`}
            value={settings.duhaReminder}
            onChange={(v) => toggle({ duhaReminder: v }, v)}
          />
          {settings.duhaReminder && (
            <ChoiceRow
              label="وقت التذكير"
              value={settings.duhaHour}
              onChange={(v) => updateSettings({ duhaHour: v })}
              options={hourOptions([8, 9, 10, 11])}
            />
          )}
          <ToggleRow
            icon="moon"
            title="صلاة الوتر"
            subtitle={`يومياً الساعة ${formatMinutes(settings.witrTime)}`}
            value={settings.witrReminder}
            onChange={(v) => toggle({ witrReminder: v }, v)}
          />
          {settings.witrReminder && (
            <ChoiceRow
              label="وقت التذكير"
              value={settings.witrTime}
              onChange={(v) => updateSettings({ witrTime: v })}
              options={[22 * 60, 23 * 60, 0, 60, 90].map((m) => ({ value: m, label: formatMinutes(m) }))}
            />
          )}
        </View>

        {/* ورد المعرفة */}
        <SectionTitle title="ورد المعرفة" />
        <View style={styles.card}>
          <ToggleRow
            first
            icon="library-outline"
            title="تذكير ورد المعرفة"
            subtitle="الساعة ١ ظهراً و٨ مساءً، ويتوقف تلقائياً بعد قراءة حديث اليوم والآية والاسم والسنة"
            value={settings.readingReminder}
            onChange={(v) => toggle({ readingReminder: v }, v)}
          />
        </View>

        {/* القراءة */}
        <SectionTitle title="رياض الصالحين" />
        <View style={styles.card}>
          <ToggleRow
            first
            icon="book-outline"
            title="موعدك مع القراءة"
            subtitle={`يومياً الساعة ${formatHour(riyadh.reminderHour, riyadh.reminderMinute)}`}
            value={riyadh.reminderEnabled}
            onChange={(v) => {
              updateRiyadh({ reminderEnabled: v });
              if (v) ensureAndSync({}, { reminderEnabled: v });
            }}
          />
          {riyadh.reminderEnabled && (
            <ChoiceRow
              label="وقت التذكير"
              value={riyadh.reminderHour}
              onChange={(v) => updateRiyadh({ reminderHour: v, reminderMinute: 0 })}
              options={hourOptions([6, 13, 20, 21, 22])}
            />
          )}
        </View>

        <Pressable accessibilityRole="button" style={styles.testBtn} onPress={handleTest}>
          <Ionicons name="notifications-outline" size={18} color={COLORS.goldDeep} />
          <Text style={styles.testText}>أرسل تذكيراً تجريبياً</Text>
        </Pressable>

        {/* عام */}
        <SectionTitle title="عام" />
        <View style={styles.card}>
          <Pressable accessibilityRole="button"
            style={styles.row}
            onPress={() => Share.share({ message: "حمّل تطبيق «مع النبي ﷺ» رفيقك اليومي في هدي الحبيب ﷺ" }).catch(() => {})}
          >
            <View style={styles.rowIcon}>
              <Ionicons name="share-social-outline" size={19} color={COLORS.goldInk} />
            </View>
            <Text style={[styles.rowTitle, { flex: 1 }]}>شارك التطبيق ونل الأجر</Text>
            <Ionicons name="chevron-back" size={18} color={COLORS.textMuted} />
          </Pressable>
          <Pressable accessibilityRole="button" style={[styles.row, styles.rowBorder]} onPress={confirmReset}>
            <View style={[styles.rowIcon, { backgroundColor: COLORS.dangerTint }]}>
              <Ionicons name="refresh-outline" size={19} color={COLORS.danger} />
            </View>
            <Text style={[styles.rowTitle, { flex: 1, color: COLORS.danger }]}>تصفير التقدم</Text>
          </Pressable>
        </View>

        <Text style={styles.version}>تطبيق مع النبي ﷺ، الإصدار ١٫٠{"\n"}بياناتك محفوظة على جهازك فقط</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  banner: {
    marginHorizontal: 16,
    marginBottom: 4,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.brand,
    borderRadius: RADIUS.lg,
    padding: 14,
    ...SHADOW.strong,
  },
  bannerTitle: { fontSize: 14.5, color: COLORS.textOnDark, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  bannerSub: { marginTop: 3, fontSize: 12, lineHeight: 19, color: COLORS.textOnDarkMuted, fontFamily: FONTS.regular, textAlign: "right" },
  bannerBtn: { backgroundColor: COLORS.goldLight, borderRadius: RADIUS.pill, paddingHorizontal: 14, paddingVertical: 8 },
  bannerBtnText: { fontSize: 13, color: COLORS.brandDeep, fontFamily: FONTS.bold, fontWeight: "800" },
  okRow: { marginHorizontal: 18, flexDirection: "row-reverse", alignItems: "center", gap: 6 },
  okText: { fontSize: 13, color: COLORS.success, fontFamily: FONTS.semiBold },
  card: {
    marginHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    ...SHADOW.card,
  },
  row: { flexDirection: "row-reverse", alignItems: "center", gap: 12, paddingVertical: 14 },
  rowBorder: { borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  rowIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: COLORS.goldTint, alignItems: "center", justifyContent: "center" },
  rowTitle: { fontSize: 15, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "700", textAlign: "right" },
  rowSub: { marginTop: 2, fontSize: 12, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  choiceWrap: { paddingBottom: 14 },
  choiceLabel: { fontSize: 12.5, color: COLORS.textMid, fontFamily: FONTS.semiBold, textAlign: "right", marginBottom: 8 },
  choiceRow: { flexDirection: "row-reverse", flexWrap: "wrap", gap: 8 },
  choice: {
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surfaceWarm,
    alignItems: "center",
    justifyContent: "center",
  },
  choiceOn: { backgroundColor: COLORS.brand, borderColor: COLORS.brand },
  choiceText: { fontSize: 13, color: COLORS.brandMid, fontFamily: FONTS.semiBold, fontWeight: "600" },
  testBtn: {
    marginHorizontal: 16,
    marginTop: 14,
    height: 48,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.gold,
    backgroundColor: COLORS.goldTint,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  testText: { fontSize: 14, color: COLORS.goldDeep, fontFamily: FONTS.bold, fontWeight: "700" },
  version: { marginTop: 24, textAlign: "center", fontSize: 12, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular },
});
