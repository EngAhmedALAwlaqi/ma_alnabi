import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { TabBarSafeArea } from "../../components/TabBarSafeArea";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import {
  TopHeader,
  GreetingSection,
  SalawatCard,
  QuickActionsRow,
  DailyTasbihModal,
  HadithCard,
  DailyQuizCard,
  DailyVerseCard,
  NameOfAllahCard,
  SunnahCard,
} from "../../components";
import { FONTS } from "../../constants/fonts";
import { RIYADH_LAST, getHijriDate, useUser } from "../../store/UserStore";
import { getTodayContent } from "../../data/dailyContent";
import { getTodayQuiz } from "../../data/dailyQuiz";
import { RIYADH_SOURCE, getRiyadhHadith, riyadhSaveKey } from "../../data/riyadh";
import { toArabicNumerals } from "../../utils/arabicNumerals";
import { FridayCard, FridayCurtain, useFridaySunnah } from "../../components/FridaySunnah";
import { COLORS } from "../../constants/theme";
import { shareCard } from "../../components/ShareCard";

export default function HomeScreen() {
  const [tasbihModalVisible, setTasbihModalVisible] = useState(false);
  const {
    state,
    incrementSalawat,
    toggleSunnah,
    answerQuiz,
    markRead,
    addTasbih,
    toggleSavedHadith,
    isHadithSaved,
    toggleHadithRead,
  } = useUser();
  const points = state.points;
  const today = useMemo(() => getTodayContent(), []);
  const quiz = useMemo(() => getTodayQuiz(), []);
  const hijri = useMemo(() => getHijriDate(), []);
  // سنن الجمعة: الستارة تنزل تلقائياً أول فتح يوم الجمعة، والبطاقة تعيد فتحها
  const friday = useFridaySunnah();

  /* حديث اليوم = الحديث التالي في رحلة ختم رياض الصالحين (ثابت طوال اليوم) */
  const hadithN = state.daily.hadithN || 1;
  const daily = useMemo(() => getRiyadhHadith(hadithN), [hadithN]);
  const readInBook = daily ? (state.riyadh.read[String(daily.book.id)] ?? []).includes(hadithN) : false;
  // المرجع هو الكتاب نفسه: البطاقة مقروءة فقط إذا الحديث مسجّل في رياض الصالحين،
  // حتى لا تظهر «مقروء» هنا وغير مقروءة داخل الكتاب
  const hadithRead = readInBook;
  const totalRead = Object.values(state.riyadh.read).reduce((n, l) => n + l.length, 0);
  const hadithSource = daily
    ? `${daily.book.title}${daily.chapter ? `، ${daily.chapter.title}` : ""}`
    : "";

  /** قراءة حديث اليوم تُسجَّل في الرئيسية وفي رحلة الكتاب معاً */
  const handleReadHadith = () => {
    markRead("hadith");
    if (daily && !readInBook) toggleHadithRead(daily.book.id, hadithN);
  };


  const handleShareHadith = () => {
    if (!daily) return;
    shareCard({
      kind: "حديث اليوم",
      icon: "book-outline",
      text: daily.hadith.t,
      source: `رياض الصالحين للإمام النووي، حديث رقم ${toArabicNumerals(hadithN)}`,
      note: daily.hadith.s ? `(${daily.hadith.s})` : undefined,
      message: `من كتاب رياض الصالحين للإمام النووي
${hadithSource}، حديث رقم ${toArabicNumerals(hadithN)}

${daily.hadith.t}${daily.hadith.s ? `

(${daily.hadith.s})` : ""}

المصدر: ${RIYADH_SOURCE}
— تطبيق مع النبي ﷺ`,
    });
  };

  const handleBookmark = () => {
    if (!daily) return;
    // نفس مفتاح الحفظ داخل رياض الصالحين
    toggleSavedHadith({
      id: riyadhSaveKey(hadithN),
      text: daily.hadith.t,
      narrator: `رياض الصالحين، ${daily.book.title}، حديث ${toArabicNumerals(hadithN)}`,
      source: daily.hadith.s,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="auto" />
      <TabBarSafeArea>

      {/* 1. الشريط العلوي: ثابت فوق، والمحتوى يتمرر تحته (مثل «عن النبي ﷺ») */}
      <TopHeader
        onPressSettings={() => router.push("/settings")}
        onPressPoints={() =>
          Alert.alert(
            "النقاط المباركة",
            `رصيدك الحالي هو ${points} نقطة مباركة.\n\nتحصل على نقطة مع كل ٥ صلوات على النبي ﷺ، وإجابات صحيحة في سؤال اليوم.`
          )
        }
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >

        {/* يوم الجمعة فقط: بطاقة سنن الجمعة */}
        {friday.friday && friday.loaded ? (
          <FridayCard done={friday.done.length} onOpen={() => friday.setOpen(true)} />
        ) : null}

        {/* 2. التاريخ الهجري (يسار) + سنن اليوم بدوائر مكبرة */}
        <GreetingSection
          dateHijri={hijri}
          streakDays={state.streak.count}
          completedSunnah={state.daily.sunnah}
          onToggleSunnah={toggleSunnah}
        />

        {/* 3. بطاقة تذكير الصلاة على النبي ﷺ التفاعلية */}
        <SalawatCard
          initialCount={state.daily.salawat}
          goal={state.salawatGoal}
          onIncrement={incrementSalawat}
        />

        {/* 4. صف "أذكار الصباح/المساء" + "السُّبْحَة النبوية" */}
        <QuickActionsRow
          onPressAdhkar={() => router.push("/adhkar")}
          onPressSubha={() => setTasbihModalVisible(true)}
        />

        {/* 5. بطاقة "حديث اليوم" — التخريج تحت الحديث في اليسار */}
        {daily ? (
          <HadithCard
            hadithText={daily.hadith.t}
            sourceText={hadithSource}
            authenticity={daily.hadith.s}
            commentary={daily.hadith.c}
            weakNote={daily.hadith.w}
            themeLabel=""
            intro={null}
            progressLabel={`حديث ${toArabicNumerals(hadithN)} من ${toArabicNumerals(RIYADH_LAST)} في رحلة الختم`}
            progress={totalRead / RIYADH_LAST}
            onOpenBook={() =>
              router.navigate({ pathname: "/riyadh", params: { hadith: String(hadithN), at: String(Date.now()) } })
            }
            onPressShare={handleShareHadith}
            onPressBookmark={handleBookmark}
            isBookmarked={isHadithSaved(riyadhSaveKey(hadithN))}
            isRead={hadithRead}
            onMarkRead={handleReadHadith}
          />
        ) : null}

        {/* 7. بطاقة "سؤال اليوم" بالتصميم الفاخر المطور */}
        <DailyQuizCard
          item={quiz}
          answered={state.daily.quizAnswered}
          correct={state.daily.quizCorrect}
          pointsReward={10}
          onAnswer={(ok) => answerQuiz(ok, 10)}
        />

        {/* 7. بطاقة "آية اليوم" مع التفسير الميسر */}
        <DailyVerseCard
          surahAndAyah={today.verse.ref}
          verseText={today.verse.text}
          tafsirText={today.verse.tafsir}
          isRead={state.daily.read.includes("verse")}
          onMarkRead={() => markRead("verse")}
        />

        {/* 8. بطاقة "من أسماء الله الحسنى" — قابلة للضغط */}
        <NameOfAllahCard
          name={today.name.name}
          meaning={today.name.meaning}
          source={today.name.source}
          isRead={state.daily.read.includes("name")}
          onMarkRead={() => markRead("name")}
        />

        {/* 9. بطاقة "سنة مهجورة" */}
        <SunnahCard
          title={today.sunnah.title}
          hadithText={today.sunnah.hadith}
          source={today.sunnah.source}
          isRead={state.daily.read.includes("sunnah")}
          onMarkRead={() => markRead("sunnah")}
        />

        {/* 10. الكلام الختامي: أكثر دعاء النبي ﷺ، نصه من رياض الصالحين (١٤٦٧) */}
        <View style={styles.closingSection}>
          <Text style={styles.closingDecor}>✦</Text>
          <Text style={styles.closingText}>
            «اللّهم آتنَا في الدُّنيا حسنةً، وفي الآخرة حسَنَةً، وقِنَا عذابَ النَّار»
          </Text>
          <Text style={styles.closingSource}>كان أكثر دعاء النبي ﷺ، متفق عليه</Text>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>


      {/* فورم السبحة النبوية يظهر فقط عند الضغط عليها */}
      <DailyTasbihModal
        visible={tasbihModalVisible}
        onClose={() => setTasbihModalVisible(false)}
        onCount={() => addTasbih(1)}
      />

      {friday.friday ? (
        <FridayCurtain
          visible={friday.open}
          done={friday.done}
          onToggle={friday.toggle}
          onClose={() => friday.setOpen(false)}
        />
      ) : null}
      </TabBarSafeArea>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 8,
  },
  closingSection: {
    marginHorizontal: 24,
    marginTop: 4,
    marginBottom: 4,
    alignItems: "center",
  },
  closingDecor: {
    color: COLORS.goldDeep,
    fontSize: 14,
    marginBottom: 8,
    opacity: 0.7,
  },
  closingText: {
    color: COLORS.textMid,
    fontSize: 13.5,
    fontFamily: FONTS.quranBold,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 4,
  },
  closingSource: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    fontFamily: FONTS.semiBold,
    textAlign: "center",
  },
  bottomSpacer: {
    height: 16,
  },
});
