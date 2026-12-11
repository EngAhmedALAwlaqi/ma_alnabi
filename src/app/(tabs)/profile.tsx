/**
 * رحلتي — تصميم فاتح هادئ بألوان التطبيق (كريمي وذهبي):
 * شريط علوي فيه الإعدادات، ثم بطاقة فاتحة (الاسم وختم المستوى والأرقام) ومعلومات التواصل، ثم اليوم والتذكيرات والإنجازات.
 */
import { SEERAH_TOTAL } from "../../data/seerahPath";
import { completedStationKeys, earnedBadges } from "../../components/seerah/parchment";
import React, { useMemo } from "react";
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { ProfileHeader } from "../../components/profile/ProfileHeader";
import { SafeAreaView } from "react-native-safe-area-context";
import { TabBarSafeArea } from "../../components/TabBarSafeArea";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { Card, ListRow } from "../../components/ui/Tactile";
import { SavedHadithRow } from "../../components/SavedHadithRow";
import { getHijriMonthYear, READ_ITEMS, useUser } from "../../store/UserStore";
import { RIYADH_BOOKS } from "../../data/riyadh";
import { requestPermission } from "../../utils/notifications";
import { COLORS, RADIUS } from "../../constants/theme";
import { FONTS } from "../../constants/fonts";
import { toArabicNumerals as ar } from "../../utils/arabicNumerals";

const SUNNAH_TOTAL = 4;
export default function ProfileScreen() {
  const { state, displayName, toggleSavedHadith, updateSettings, updateRiyadh } = useUser();

  const { daily, salawatGoal, streak, salawatTotal, savedHadiths, riyadh, seerah, settings } = state;
  const memberSince = useMemo(() => getHijriMonthYear(new Date(state.createdAt)), [state.createdAt]);

  const tasksDone = daily.sunnah.length + (daily.quizAnswered ? 1 : 0);
  const goalMet = tasksDone >= 3 || daily.salawat >= salawatGoal;
  const riyadhPct = RIYADH_BOOKS.length ? Math.round((riyadh.completed.length / RIYADH_BOOKS.length) * 100) : 0;
  // الأحدث أولاً (الحفظ يضيف في أول القائمة)
  const latestSaved = savedHadiths[0];
  const openSaved = () => router.push("/saved-hadiths");

  const profile = state.profile;
  const fullName = [profile.firstName || displayName, profile.lastName].filter(Boolean).join(" ");
  const toggleReminder = (fn: () => void, enabling: boolean) => {
    Haptics.selectionAsync().catch(() => {});
    if (enabling) requestPermission().catch(() => {});
    fn();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <StatusBar style="auto" />
      <TabBarSafeArea>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <ProfileHeader
          fullName={fullName}
          points={state.points}
          streak={streak.count}
          salawatTotal={salawatTotal}
          memberSince={memberSince}
        />

        {/* اليوم */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>اليوم</Text>
          {goalMet ? (
            <View style={styles.metPill}>
              <Ionicons name="star" size={12} color={COLORS.success} />
              <Text style={styles.metText}>تحقق هدف اليوم</Text>
            </View>
          ) : null}
        </View>
        <Card>
          <ListRow
            first
            icon="heart"
            tone="rose"
            title="الصلاة على النبي ﷺ"
            subtitle="اضغط لإكمال وِردك"
            value={`${ar(daily.salawat)}/${ar(salawatGoal)}`}
            valueTone={daily.salawat >= salawatGoal ? "success" : "default"}
            onPress={() => router.navigate("/")}
          />
          <ListRow
            icon="sunny"
            tone="gold"
            title="سنن اليوم"
            value={`${ar(daily.sunnah.length)}/${ar(SUNNAH_TOTAL)}`}
            valueTone={daily.sunnah.length >= SUNNAH_TOTAL ? "success" : "default"}
            onPress={() => router.navigate("/")}
          />
          <ListRow
            icon="library"
            tone="success"
            title="ورد المعرفة"
            subtitle="حديث اليوم، الآية، الاسم، السنة"
            value={`${ar(daily.read.length)}/${ar(READ_ITEMS.length)}`}
            valueTone={daily.read.length >= READ_ITEMS.length ? "success" : "default"}
            onPress={() => router.navigate("/")}
          />
          <ListRow
            icon="help-circle"
            tone="night"
            title="سؤال اليوم"
            value={daily.quizAnswered ? (daily.quizCorrect ? "صحيحة" : "تمت") : "لم يُجب"}
            valueTone={daily.quizCorrect ? "success" : "default"}
            onPress={() => router.navigate("/")}
          />
        </Card>

        {/* التذكيرات المباشرة */}
        <Text style={styles.sectionTitle}>التذكيرات</Text>
        <Card>
          <ListRow
            first
            icon="notifications"
            tone="rose"
            title="الصلاة على النبي ﷺ"
            subtitle={`${settings.salawatInterval === 0.5 ? "كل نص ساعة" : `كل ${ar(settings.salawatInterval)} ساعة`} بين ٨ص و١٠م`}
            switchValue={settings.salawatReminder}
            onSwitch={(v) => toggleReminder(() => updateSettings({ salawatReminder: v }), v)}
          />
          <ListRow
            icon="moon"
            tone="night"
            title="صلاة الوتر والضحى"
            switchValue={settings.witrReminder && settings.duhaReminder}
            onSwitch={(v) => toggleReminder(() => updateSettings({ witrReminder: v, duhaReminder: v }), v)}
          />
          <ListRow
            icon="library"
            tone="gold"
            title="ورد المعرفة"
            subtitle="مرتان يومياً حتى تقرأ"
            switchValue={settings.readingReminder}
            onSwitch={(v) => toggleReminder(() => updateSettings({ readingReminder: v }), v)}
          />
          <ListRow
            icon="book"
            tone="success"
            title="موعد القراءة"
            subtitle="رياض الصالحين يومياً"
            switchValue={riyadh.reminderEnabled}
            onSwitch={(v) => toggleReminder(() => updateRiyadh({ reminderEnabled: v }), v)}
          />
          <ListRow icon="options" tone="brand" title="كل التذكيرات والأوقات" onPress={() => router.push("/settings")} />
        </Card>

        {/* الإنجازات */}
        <Text style={styles.sectionTitle}>إنجازاتك</Text>
        <Card>
          <ListRow first icon="flame" tone="fire" title="أطول سلسلة" value={`${ar(streak.best)} يوماً`} />
          <ListRow
            icon="library"
            tone="success"
            title="ختم رياض الصالحين"
            subtitle={`${ar(riyadh.completed.length)} من ${ar(RIYADH_BOOKS.length)} كتاباً`}
            value={`${ar(riyadhPct)}٪`}
            onPress={() => router.navigate("/riyadh")}
          />
          <ListRow
            icon="map"
            tone="gold"
            title="درب السيرة"
            subtitle={`${ar(completedStationKeys(seerah.nodes).length)} من ${ar(SEERAH_TOTAL)} محطة`}
            value={`${ar(earnedBadges(seerah.nodes, seerah.perfect).length)} شارات`}
            onPress={() => router.navigate("/challenges")}
          />
        </Card>

        {/* المحفوظات: أحدث حديث فقط، والباقي في صفحة خاصة */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>أحاديث محفوظة</Text>
          {savedHadiths.length > 1 ? (
            <Pressable accessibilityRole="button" onPress={openSaved} hitSlop={8}>
              <Text style={styles.link}>{`الكل (${ar(savedHadiths.length)})`}</Text>
            </Pressable>
          ) : null}
        </View>
        <Card>
          {latestSaved ? (
            <>
              <Pressable onPress={openSaved} accessibilityRole="button" accessibilityHint="يفتح كل الأحاديث المحفوظة">
                <SavedHadithRow hadith={latestSaved} onRemove={toggleSavedHadith} lines={3} />
              </Pressable>
              {savedHadiths.length > 1 ? (
                <ListRow
                  icon="bookmarks"
                  tone="gold"
                  title="كل الأحاديث المحفوظة"
                  value={ar(savedHadiths.length)}
                  onPress={openSaved}
                />
              ) : null}
            </>
          ) : (
            <View style={styles.empty}>
              <Ionicons name="bookmark-outline" size={26} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>احفظ أي حديث من علامة الحفظ بجانبه، وستجده هنا.</Text>
            </View>
          )}
        </Card>

        {/* عن التطبيق (حذف البيانات في الإعدادات) */}
        <Text style={styles.sectionTitle}>عن التطبيق</Text>
        <Card>
          <ListRow
            first
            icon="share-social"
            tone="gold"
            title="شارك التطبيق ونل الأجر"
            onPress={() => Share.share({ message: "حمّل تطبيق «مع النبي ﷺ» رفيقك اليومي في هدي الحبيب ﷺ" }).catch(() => {})}
          />
          <ListRow icon="library" title="المصادر والمنهج" subtitle="من أين نأخذ النصوص وكيف نتحقق منها" onPress={() => router.push("/sources")} />
          <ListRow icon="chatbubbles" title="الدعم والتواصل" subtitle="أسئلة شائعة، وأبلغنا عن خطأ" onPress={() => router.push("/support")} />
          <ListRow icon="lock-closed" title="سياسة الخصوصية" subtitle="بياناتك تبقى على جهازك" onPress={() => router.push("/privacy")} />
          <ListRow icon="document-text" title="شروط الاستخدام" subtitle="ما يحق لك وما نلتزم به" onPress={() => router.push("/terms")} />
        </Card>

        <Text style={styles.footer}>
          بياناتك محفوظة على هذا الجهاز فقط
        </Text>
      </ScrollView>
      </TabBarSafeArea>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 16, paddingBottom: 40 },
  sectionHead: { flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { marginTop: 26, marginBottom: 10, fontSize: 17, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "right" },
  metPill: {
    marginTop: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.successTint,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  metText: { fontSize: 12.5, color: COLORS.success, fontFamily: FONTS.semiBold, fontWeight: "600" },

  link: { marginTop: 16, fontSize: 14, color: COLORS.goldDeep, fontFamily: FONTS.semiBold, fontWeight: "600" },
  empty: { alignItems: "center", gap: 8, paddingVertical: 22 },
  emptyText: { fontSize: 13.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
  footer: { marginTop: 26, fontSize: 12.5, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
