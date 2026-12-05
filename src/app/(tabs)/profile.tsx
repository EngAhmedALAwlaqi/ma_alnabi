/**
 * حسابي — تصميم فاتح هادئ بألوان التطبيق (كريمي وذهبي):
 * بطاقة عضوية كلاسيكية بإطار ذهبي رفيع، ثم صفوف اليوم والتذكيرات والإنجازات.
 */
import { SEERAH_TOTAL } from "../../data/seerahPath";
import { completedStationKeys, earnedBadges } from "../../components/seerah/parchment";
import React, { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { IslamicWatermark } from "../../components/IslamicWatermark";
import { SafeAreaView } from "react-native-safe-area-context";
import { TabBarSafeArea } from "../../components/TabBarSafeArea";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { FadeInView, PressableScale, ProgressBar } from "../../components/ui";
import { Card, ListRow } from "../../components/ui/Tactile";
import { getHijriMonthYear, getLevelInfo, READ_ITEMS, useUser } from "../../store/UserStore";
import { RIYADH_BOOKS } from "../../data/riyadh";
import { requestPermission } from "../../utils/notifications";
import { COLORS, RADIUS, SHADOW } from "../../constants/theme";
import { FONTS } from "../../constants/fonts";
import { toArabicNumerals as ar } from "../../utils/arabicNumerals";

const SUNNAH_TOTAL = 4;
export default function ProfileScreen() {
  const { state, displayName, toggleSavedHadith, resetAll, updateSettings, updateRiyadh } = useUser();
  const [showAllSaved, setShowAllSaved] = useState(false);

  const { daily, salawatGoal, streak, salawatTotal, savedHadiths, riyadh, seerah, settings } = state;
  const level = getLevelInfo(state.points);
  const memberSince = useMemo(() => getHijriMonthYear(new Date(state.createdAt)), [state.createdAt]);

  const tasksDone = daily.sunnah.length + (daily.quizAnswered ? 1 : 0);
  const goalMet = tasksDone >= 3 || daily.salawat >= salawatGoal;
  const riyadhPct = RIYADH_BOOKS.length ? Math.round((riyadh.completed.length / RIYADH_BOOKS.length) * 100) : 0;
  const saved = showAllSaved ? savedHadiths : savedHadiths.slice(0, 3);

  const profile = state.profile;
  const fullName = [profile.firstName || displayName, profile.lastName].filter(Boolean).join(" ");
  // حرف واحد: حرفان عربيان يتصلان ويصعب قراءتهما
  const initials = (profile.firstName || displayName).charAt(0);
  const toggleReminder = (fn: () => void, enabling: boolean) => {
    Haptics.selectionAsync().catch(() => {});
    if (enabling) requestPermission().catch(() => {});
    fn();
  };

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
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <StatusBar style="dark" />
      <TabBarSafeArea>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* رأس الحساب: بطاقة بنية داكنة بزخرفة خافتة */}
        <FadeInView style={styles.hero}>
          <View style={styles.heroWatermark} pointerEvents="none">
            <IslamicWatermark opacity={0.1} size={260} />
          </View>
          <View style={styles.heroBar}>
            <Text style={styles.heroKicker}>حسابي</Text>
            <PressableScale style={styles.heroIconBtn} onPress={() => router.push("/settings")} accessibilityLabel="الإعدادات">
              <Ionicons name="settings-outline" size={19} color={COLORS.goldGlow} />
            </PressableScale>
          </View>

          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>
          <Text style={styles.heroName} numberOfLines={1}>
            {fullName}
          </Text>
          <View style={styles.rankPill}>
            <Ionicons name="shield-checkmark" size={13} color={COLORS.brand} />
            <Text style={styles.rankText}>
              {level.rank} · المستوى {ar(level.level)}
            </Text>
          </View>
          <View style={styles.contactRow}>
            {profile.email ? (
              <View style={styles.contactItem}>
                <Ionicons name="mail-outline" size={13} color={COLORS.textOnDarkMuted} />
                <Text style={styles.contactText} numberOfLines={1}>
                  {profile.email}
                </Text>
              </View>
            ) : null}
            {profile.phone ? (
              <View style={styles.contactItem}>
                <Ionicons name="call-outline" size={13} color={COLORS.textOnDarkMuted} />
                <Text style={styles.contactText}>{profile.phone}</Text>
              </View>
            ) : null}
            {!profile.email && !profile.phone ? <Text style={styles.contactText}>عضو منذ {memberSince}</Text> : null}
          </View>

          <PressableScale style={styles.editAccount} onPress={() => router.push("/account")} accessibilityLabel="تعديل معلومات الحساب">
            <Ionicons name="create-outline" size={16} color={COLORS.goldGlow} />
            <Text style={styles.editAccountText}>تعديل معلومات الحساب</Text>
          </PressableScale>

          <View style={styles.levelBox}>
            <ProgressBar value={level.progress} height={5} color={COLORS.goldLight} track="rgba(253,248,238,0.14)" />
            <Text style={styles.levelHint}>
              {ar(level.remaining)} نقطة للمستوى {ar(level.level + 1)}
            </Text>
          </View>
        </FadeInView>

        {/* الأرقام: ثلاث بطاقات تتداخل مع أسفل الرأس */}
        <View style={styles.statsRow}>
          {[
            { v: ar(state.points), l: "نقطة", icon: "star" as const, color: COLORS.goldInk },
            { v: ar(streak.count), l: "أيام متتالية", icon: "flame" as const, color: COLORS.fire },
            { v: ar(salawatTotal), l: "صلاة على النبي ﷺ", icon: "heart" as const, color: COLORS.rose },
          ].map((st, i) => (
            <FadeInView key={st.l} delay={80 + i * 50} style={styles.statTile}>
              <Ionicons name={st.icon} size={18} color={st.color} />
              <Text style={styles.statValue}>{st.v}</Text>
              <Text style={styles.statLabel} numberOfLines={1}>
                {st.l}
              </Text>
            </FadeInView>
          ))}
        </View>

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

        {/* المحفوظات */}
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>أحاديث محفوظة</Text>
          {savedHadiths.length > 3 ? (
            <Pressable accessibilityRole="button" onPress={() => setShowAllSaved((v) => !v)} hitSlop={8}>
              <Text style={styles.link}>{showAllSaved ? "عرض أقل" : `الكل (${ar(savedHadiths.length)})`}</Text>
            </Pressable>
          ) : null}
        </View>
        <Card>
          {savedHadiths.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="bookmark-outline" size={26} color={COLORS.textMuted} />
              <Text style={styles.emptyText}>احفظ أي حديث من علامة الحفظ بجانبه، وستجده هنا.</Text>
            </View>
          ) : (
            saved.map((h, i) => (
              <View key={h.id} style={[styles.savedRow, i > 0 && styles.rowBorder]}>
                <Text style={styles.savedText} numberOfLines={3}>
                  {h.text}
                </Text>
                <View style={styles.savedFoot}>
                  <Text style={styles.savedSource} numberOfLines={1}>
                    {[h.narrator, h.source].filter(Boolean).join("، ")}
                  </Text>
                  <PressableScale
                    style={styles.miniBtn}
                    accessibilityLabel="مشاركة الحديث"
                    onPress={() => Share.share({ message: `قال رسول الله ﷺ: ${h.text}\n${h.source ?? ""}` }).catch(() => {})}
                  >
                    <Ionicons name="share-outline" size={16} color={COLORS.textMid} />
                  </PressableScale>
                  <PressableScale style={styles.miniBtn} accessibilityLabel="إزالة من المحفوظات" onPress={() => toggleSavedHadith(h)}>
                    <Ionicons name="bookmark" size={16} color={COLORS.goldInk} />
                  </PressableScale>
                </View>
              </View>
            ))
          )}
        </Card>

        {/* عام */}
        <Text style={styles.sectionTitle}>عام</Text>
        <Card>
          <ListRow
            first
            icon="share-social"
            tone="gold"
            title="شارك التطبيق ونل الأجر"
            onPress={() => Share.share({ message: "حمّل تطبيق «مع النبي ﷺ» رفيقك اليومي في هدي الحبيب ﷺ" }).catch(() => {})}
          />
          <ListRow icon="refresh" title="تصفير التقدم" danger onPress={confirmReset} />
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
  /* رأس الحساب */
  hero: {
    marginTop: 8,
    backgroundColor: COLORS.brand,
    borderRadius: RADIUS.xl,
    paddingTop: 14,
    paddingHorizontal: 20,
    paddingBottom: 44,
    alignItems: "center",
    overflow: "hidden",
    ...SHADOW.strong,
  },
  heroWatermark: { position: "absolute", top: -60, left: -70 },
  heroBar: { alignSelf: "stretch", flexDirection: "row-reverse", alignItems: "center", justifyContent: "space-between" },
  heroKicker: { fontSize: 15, color: COLORS.goldGlow, fontFamily: FONTS.bold, fontWeight: "700" },
  heroIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(253,248,238,0.08)",
    borderWidth: 1,
    borderColor: "rgba(243,212,138,0.28)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarRing: { marginTop: 4, padding: 4, borderRadius: 60, borderWidth: 1.5, borderColor: COLORS.goldLight },
  avatar: { width: 86, height: 86, borderRadius: 43, backgroundColor: COLORS.goldTint, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 32, color: COLORS.goldDeep, fontFamily: FONTS.quranBold, fontWeight: "700" },
  heroName: { marginTop: 12, fontSize: 23, color: COLORS.textOnDark, fontFamily: FONTS.bold, fontWeight: "800", textAlign: "center" },
  rankPill: {
    marginTop: 8,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.goldGlow,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  rankText: { fontSize: 12.5, color: COLORS.brand, fontFamily: FONTS.bold, fontWeight: "700" },
  contactRow: { marginTop: 10, flexDirection: "row-reverse", flexWrap: "wrap", justifyContent: "center", gap: 14 },
  contactItem: { flexDirection: "row-reverse", alignItems: "center", gap: 5, maxWidth: "100%" },
  contactText: { fontSize: 12.5, color: COLORS.textOnDarkMuted, fontFamily: FONTS.regular },
  editAccount: {
    marginTop: 14,
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(243,212,138,0.45)",
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  editAccountText: { fontSize: 13.5, color: COLORS.goldGlow, fontFamily: FONTS.semiBold, fontWeight: "600" },
  levelBox: { alignSelf: "stretch", marginTop: 18, gap: 6 },
  levelHint: { fontSize: 11.5, color: COLORS.textOnDarkMuted, fontFamily: FONTS.regular, textAlign: "center" },
  statsRow: { flexDirection: "row-reverse", gap: 10, marginTop: -28, paddingHorizontal: 10 },
  statTile: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    paddingHorizontal: 4,
    ...SHADOW.card,
  },
  statValue: { fontSize: 19, color: COLORS.textPrimary, fontFamily: FONTS.bold, fontWeight: "800", fontVariant: ["tabular-nums"] },
  statLabel: { fontSize: 11, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },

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
  savedRow: { paddingVertical: 14 },
  rowBorder: { borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  savedText: { fontSize: 16, lineHeight: 28, color: COLORS.textPrimary, fontFamily: FONTS.quranBold, textAlign: "right" },
  savedFoot: { marginTop: 8, flexDirection: "row-reverse", alignItems: "center", gap: 8 },
  savedSource: { flex: 1, fontSize: 12.5, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "right" },
  miniBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.beige, alignItems: "center", justifyContent: "center" },
  footer: { marginTop: 26, fontSize: 12.5, lineHeight: 20, color: COLORS.textMuted, fontFamily: FONTS.regular, textAlign: "center" },
});
