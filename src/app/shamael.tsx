import React, { useState, useCallback } from "react";
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  Pressable,
  Share,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { FONTS } from "../constants/fonts";
import {
  SHAMAEL_CATEGORIES,
  SHAMAEL_ITEMS,
  UMM_MABAD_DESCRIPTION,
  ShamaelItem,
} from "../data/shamaelData";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { ExpandableText } from "../components/KnowledgeKit";
import { COLORS } from "../constants/theme";

// ─── ألوان الواجهة المتناسقة مع هوية التطبيق ──────────────────────────────────
const C = {
  bg: COLORS.background,
  cardBg: COLORS.surface,
  cardSubtle: COLORS.surfaceWarm,
  brownDark: COLORS.textPrimary,
  brownMid: COLORS.brandMid,
  brownLight: COLORS.textMid,
  gold: COLORS.gold,
  goldLight: COLORS.goldLight,
  goldPale: COLORS.goldTint,
  goldBorder: COLORS.border,
  border: COLORS.border,
  textPrimary: COLORS.brandDeep,
  textSecondary: COLORS.textMid,
  textMuted: COLORS.textMuted,
  success: COLORS.success,
  successPale: COLORS.nightTint,
};

// ─── أسئلة التحدي المعرفي ──────────────────────────────────────────────────────
interface ShamaelQuiz {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const SHAMAEL_QUIZZES: ShamaelQuiz[] = [
  {
    question: "سُئل البراء رضي الله عنه: أكان وجه رسول الله ﷺ مثل السيف؟ فماذا أجاب؟",
    options: [
      "نعم، كالسيف لمعاناً وبريقاً",
      "لا، بل كان مثل القمر",
      "بل مثل الشمس في ضحاها",
      "كان لا يُشبه شيئاً",
    ],
    correctIndex: 1,
    explanation:
      "قال البراء بن عازب رضي الله عنه: «لا، بل كان مثل القمر»، دلالة على الاستدارة والإشراق والنور والسكينة دون حدة.",
  },
  {
    question: "ماذا كانت تصنع أم سليم رضي الله عنها بعَرَق النبي ﷺ الشريف؟",
    options: [
      "تمسح به رأس صبيانها فقط",
      "تجمعه في قارورة وتجعله في طِيبِها",
      "تغسل به أثوابها",
      "تستسقي به المطر",
    ],
    correctIndex: 1,
    explanation:
      "كانت تسلت العرق وتضعه في قارورة، وقالت له ﷺ: «عَرَقُكَ نَجْعَلُهُ في طِيبِنَا، وهو من أطْيَبِ الطِّيبِ».",
  },
  {
    question: "كيف وصف علي بن أبي طالب رضي الله عنه مشية رسول الله ﷺ؟",
    options: [
      "يمشي ببطء وتؤدة مفرطة",
      "يتكفأ كأنما ينحطّ من صَبَب",
      "يخطو خُطى واسعة مستعجلة",
      "يمشي كأنه يختال",
    ],
    correctIndex: 1,
    explanation:
      "«إذا مشى تَكَفَّأَ كأنما يَنْحَطُّ من صَبَبٍ»، أي ينحدر من مرتفع في قوة وعزم وسرعة رصينة بغير تكلف ولا رخاوة.",
  },
];

export default function ShamaelScreen() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeCat, setActiveCat] = useState<string>(SHAMAEL_CATEGORIES[0].id);
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [completedQuiz, setCompletedQuiz] = useState<boolean>(false);

  const toggleFavorite = useCallback((id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleShare = useCallback(async (item: ShamaelItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    try {
      await Share.share({
        title: `الشمائل المحمدية: ${item.title}`,
        message: `من شمائل النبي ﷺ:\n\n«${item.title}»\n\n${item.hadithText}\n\n[المصدر: ${item.source}]\n\nكأنك تراه ﷺ:\n${item.visualization}\n\n- تطبيق مع النبي ﷺ`,
      });
    } catch {
      // User cancelled
    }
  }, []);

  const handleAnswer = useCallback(
    (idx: number) => {
      if (selectedAnswer !== null) return;
      setSelectedAnswer(idx);
      const isCorrect = idx === SHAMAEL_QUIZZES[quizIndex].correctIndex;
      if (isCorrect) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          () => {}
        );
        setQuizScore((prev) => prev + 15);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
          () => {}
        );
      }
    },
    [selectedAnswer, quizIndex]
  );

  const handleNextQuiz = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (quizIndex < SHAMAEL_QUIZZES.length - 1) {
      setQuizIndex((prev) => prev + 1);
      setSelectedAnswer(null);
    } else {
      setCompletedQuiz(true);
    }
  }, [quizIndex]);


  const currentQuiz = SHAMAEL_QUIZZES[quizIndex];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="dark" />

      {/* ─── الشريط العلوي المتناسق (RTL كامل) ────────────────────── */}
      <View style={styles.headerBar}>
        {/* زر الرجوع على اليمين دوماً */}
        <Pressable
          style={styles.backButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            router.back();
          }}
          accessibilityRole="button"
          accessibilityLabel="رجوع"
        >
          <Ionicons name="chevron-forward" size={24} color={C.brownDark} />
        </Pressable>

        {/* عناوين الشاشة في الوسط */}
        <View style={styles.headerTitles}>
          <Text style={styles.screenTitle}>الشمائل المحمدية</Text>
          <Text style={styles.screenSubtitle}>
            صفاته ونعوته الشريفة كأنك تراه ﷺ
          </Text>
        </View>

        {/* شارة النقاط على اليسار */}
        <View style={styles.headerPoints}>
          <Ionicons name="sparkles" size={13} color={C.gold} />
          <Text style={styles.headerPointsText}>
            +{toArabicNumerals(quizScore)} نقطة
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── بطاقة الافتتاحية: شعر حسان بن ثابت ───────────────────── */}
        <View style={styles.heroCard}>
          <View style={styles.heroAura} />
          <View style={styles.heroBadge}>
            <Ionicons name="sparkles" size={13} color={C.goldLight} />
            <Text style={styles.heroBadgeText}>في وصف سيد الخلق ﷺ</Text>
          </View>

          <Text style={styles.poemVerse}>
            «وَأَحْسَنُ مِنْكَ لَمْ تَرَ قَطُّ عَيْنِي
          </Text>
          <Text style={styles.poemVerseSecond}>
            وَأَجْمَلُ مِنْكَ لَمْ تَلِدِ النِّسَاءُ»
          </Text>
          <View style={styles.poemDivider} />
          <Text style={styles.poemVerse}>
            «خُلِقْتَ مُبَرَّأً مِنْ كُلِّ عَيْبٍ
          </Text>
          <Text style={styles.poemVerseSecond}>
            كَأَنَّكَ قَدْ خُلِقْتَ كَمَا تَشَاءُ»
          </Text>

          <Text style={styles.heroPoet}>حسان بن ثابت رضي الله عنه</Text>
        </View>

        {/* ─── بطاقة وثيقة أم معبد الخالدة (معروضة كاملة دون ضغط) ── */}
        <View style={styles.ummMabadCard}>
          <View style={styles.ummMabadHeader}>
            <View style={styles.ummMabadIconWrap}>
              <Ionicons name="bookmark" size={18} color={C.gold} />
            </View>
            <View style={styles.ummMabadTitleWrap}>
              <Text style={styles.ummMabadTitle}>
                {UMM_MABAD_DESCRIPTION.title}
              </Text>
              <Text style={styles.ummMabadContext}>
                {UMM_MABAD_DESCRIPTION.context}
              </Text>
            </View>
          </View>

          <View style={styles.ummMabadBody}>
            <ExpandableText text={UMM_MABAD_DESCRIPTION.quote} lines={5} style={styles.ummMabadQuote} />
            <View style={styles.quoteSourceWrap}>
              <Ionicons name="checkmark-done" size={14} color={C.gold} />
              <Text style={styles.quoteSourceText}>
                {UMM_MABAD_DESCRIPTION.source}
              </Text>
            </View>
          </View>
        </View>

        {/* ─── تبويبات الأقسام: يظهر قسم واحد في كل مرة ─────────────── */}
        <View style={styles.indexBanner}>
          <Text style={styles.indexBannerTitle}>أبواب الشمائل</Text>
          <Text style={styles.indexBannerSubtitle}>اختر باباً لتتأمل صفاته ﷺ</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ transform: [{ scaleX: -1 }], marginBottom: 6 }}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        >
          {SHAMAEL_CATEGORIES.map((cat) => {
            const on = cat.id === activeCat;
            return (
              <Pressable accessibilityRole="button"
                key={cat.id}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setActiveCat(cat.id);
                }}
                style={[styles.catTab, on && styles.catTabOn, { transform: [{ scaleX: -1 }] }]}
              >
                <Ionicons name={cat.icon as any} size={15} color={on ? COLORS.surface : C.gold} />
                <Text style={[styles.catTabText, on && { color: COLORS.surface }]}>{cat.title}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ─── الأقسام السبعة معروضة تباعاً بتنسيق أنيق ────────────── */}
        {SHAMAEL_CATEGORIES.map((cat, catIdx) => {
          if (cat.id !== activeCat) return null;
          const categoryItems = SHAMAEL_ITEMS.filter(
            (item) => item.category === cat.id
          );

          return (
            <View key={cat.id} style={styles.categorySection}>
              {/* رأس القسم: أيقونة + رقم واسم الباب + وصف الباب */}
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionHeaderRight}>
                  <View style={styles.sectionNumberBadge}>
                    <Text style={styles.sectionNumberText}>
                      {toArabicNumerals(catIdx + 1)}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.sectionHeadingTitle}>{cat.title}</Text>
                    <Text style={styles.sectionHeadingSubtitle}>
                      {cat.subtitle}
                    </Text>
                  </View>
                </View>

                <View style={styles.sectionIconBadge}>
                  <Ionicons name={cat.icon as any} size={17} color={C.gold} />
                </View>
              </View>

              {/* بطاقات هذا القسم */}
              {categoryItems.map((item) => {
                const isFav = favorites.includes(item.id);

                return (
                  <View key={item.id} style={styles.shamaelCard}>
                    {/* الرأس: وسم + عنوان على اليمين، أزرار التفاعل على اليسار */}
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.titleWithTag}>
                        <View style={styles.tagBadge}>
                          <Text style={styles.tagText}>{item.tag}</Text>
                        </View>
                        <Text style={styles.cardMainTitle}>{item.title}</Text>
                      </View>

                      <View style={styles.cardActions}>
                        <Pressable accessibilityRole="button"
                          style={styles.actionIconBtn}
                          onPress={() => toggleFavorite(item.id)}
                          hitSlop={8}
                          accessibilityLabel="حفظ في المفضلة"
                        >
                          <Ionicons
                            name={isFav ? "star" : "star-outline"}
                            size={18}
                            color={isFav ? C.gold : C.textMuted}
                          />
                        </Pressable>
                        <Pressable accessibilityRole="button"
                          style={styles.actionIconBtn}
                          onPress={() => handleShare(item)}
                          hitSlop={8}
                          accessibilityLabel="مشاركة الحديث"
                        >
                          <Ionicons
                            name="share-social-outline"
                            size={17}
                            color={C.textMuted}
                          />
                        </Pressable>
                      </View>
                    </View>

                    {/* الراوي الشريف (يمين) */}
                    <View style={styles.narratorRow}>
                      <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={13}
                        color={C.gold}
                      />
                      <Text style={styles.narratorText}>
                        عن {item.narrator}
                      </Text>
                    </View>

                    {/* نص الحديث الشريف */}
                    <View style={styles.hadithBox}>
                      <Text style={styles.hadithText}>{item.hadithText}</Text>
                      <View style={styles.sourceRow}>
                        <Ionicons name="book-outline" size={11} color={C.gold} />
                        <Text style={styles.hadithSource}>{item.source}</Text>
                      </View>
                    </View>

                    {/* كأنك تراه: التصوير والتقريب البصري (شريط ذهبي على اليمين) */}
                    <View style={styles.visualizationBox}>
                      <View style={styles.visHeader}>
                        <Ionicons name="eye-outline" size={15} color={C.gold} />
                        <Text style={styles.visHeaderTitle}>كأنك تراه ﷺ</Text>
                      </View>
                      <Text style={styles.visText}>{item.visualization}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}

        {/* ─── فقرة التحدي التفاعلي في أسفل الصفحة ─────────────────── */}
        <View style={styles.quizSection}>
          <View style={styles.quizHeader}>
            <View style={styles.quizHeaderRight}>
              <View style={styles.quizIconWrap}>
                <Ionicons name="trophy-outline" size={18} color={C.gold} />
              </View>
              <View>
                <Text style={styles.quizHeaderTitle}>تحدي الشمائل المحمدية</Text>
                <Text style={styles.quizHeaderSubtitle}>
                  اختبر رسوخ أوصافه الشريفة في ذهنك
                </Text>
              </View>
            </View>

            <View style={styles.quizPointsReward}>
              <Ionicons name="sparkles" size={12} color={C.gold} />
              <Text style={styles.quizPointsRewardText}>+١٥ نقطة</Text>
            </View>
          </View>

          {!completedQuiz ? (
            <View style={styles.quizCard}>
              <View style={styles.quizProgressRow}>
                <Text style={styles.quizProgressText}>
                  السؤال {toArabicNumerals(quizIndex + 1)} من{" "}
                  {toArabicNumerals(SHAMAEL_QUIZZES.length)}
                </Text>
              </View>

              <Text style={styles.quizQuestion}>{currentQuiz.question}</Text>

              <View style={styles.optionsWrap}>
                {currentQuiz.options.map((opt, oIdx) => {
                  const isSelected = selectedAnswer === oIdx;
                  const isCorrect = oIdx === currentQuiz.correctIndex;
                  const showResult = selectedAnswer !== null;

                  let optStyle = styles.optionBtn;
                  let textStyle = styles.optionText;

                  if (showResult) {
                    if (isCorrect) {
                      optStyle = [styles.optionBtn, styles.optionBtnCorrect] as any;
                      textStyle = [styles.optionText, styles.optionTextCorrect] as any;
                    } else if (isSelected) {
                      optStyle = [styles.optionBtn, styles.optionBtnWrong] as any;
                      textStyle = [styles.optionText, styles.optionTextWrong] as any;
                    }
                  } else if (isSelected) {
                    optStyle = [styles.optionBtn, styles.optionBtnSelected] as any;
                  }

                  return (
                    <Pressable accessibilityRole="button"
                      key={oIdx}
                      style={optStyle}
                      onPress={() => handleAnswer(oIdx)}
                      disabled={selectedAnswer !== null}
                    >
                      {/* الحرف على اليمين */}
                      <View style={styles.optionNumCircle}>
                        <Text style={styles.optionNumText}>
                          {oIdx === 0
                            ? "أ"
                            : oIdx === 1
                            ? "ب"
                            : oIdx === 2
                            ? "ج"
                            : "د"}
                        </Text>
                      </View>

                      {/* نص الخيار في الوسط محاذاة لليمين */}
                      <Text style={textStyle}>{opt}</Text>

                      {/* أيقونة النتيجة على اليسار */}
                      {showResult && isCorrect && (
                        <Ionicons
                          name="checkmark-circle"
                          size={18}
                          color={C.success}
                        />
                      )}
                      {showResult && isSelected && !isCorrect && (
                        <Ionicons
                          name="close-circle"
                          size={18}
                          color={COLORS.danger}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>

              {selectedAnswer !== null && (
                <View style={styles.explanationBox}>
                  <Text style={styles.explanationTitle}>
                    {selectedAnswer === currentQuiz.correctIndex
                      ? "إجابة صحيحة وموفقة!"
                      : "الفائدة النبوية:"}
                  </Text>
                  <Text style={styles.explanationText}>
                    {currentQuiz.explanation}
                  </Text>

                  <Pressable accessibilityRole="button"
                    style={styles.nextQuizBtn}
                    onPress={handleNextQuiz}
                  >
                    <Text style={styles.nextQuizBtnText}>
                      {quizIndex < SHAMAEL_QUIZZES.length - 1
                        ? "السؤال التالي"
                        : "إنهاء التحدي"}
                    </Text>
                    <Ionicons
                      name="arrow-back"
                      size={16}
                      color={C.cardBg}
                    />
                  </Pressable>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.completedCard}>
              <Ionicons name="trophy" size={42} color={C.gold} />
              <Text style={styles.completedTitle}>
                تم إكمال تحدي الشمائل بنجاح!
              </Text>
              <Text style={styles.completedSubtitle}>
                زادك الله حباً واقتداءً بنبيك وحبيبك محمد ﷺ
              </Text>
              <Text style={styles.completedScore}>
                النقاط المكتسبة: +{toArabicNumerals(quizScore)} نقطة
              </Text>
            </View>
          )}
        </View>

        {/* ─── الختام القرآني الكريم ───────────────────────────────── */}
        <View style={styles.quranCard}>
          <Text style={styles.quranAya}>
            ﴿وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍ﴾
          </Text>
          <Text style={styles.quranSurah}>سورة القلم: آية ٤</Text>
          <View style={styles.salawatRow}>
            <Text style={styles.salawatText}>
              اللهم صلِّ وسلِّم وبارك على نبينا وحبيبنا محمد وعلى آله وصحبه
              أجمعين
            </Text>
          </View>
        </View>

        {/* مساحة إضافية أسفل التمرير */}
        <View style={{ height: 48 }} />
      </ScrollView>

    </SafeAreaView>
  );
}

// ─── الأنماط مع التزام تام بالاتجاه العربي RTL ────────────────────────────────
const styles = StyleSheet.create({
  catTab: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  catTabOn: { backgroundColor: COLORS.brand, borderColor: COLORS.brand },
  catTabText: { fontSize: 13, color: COLORS.brandMid, fontFamily: FONTS.bold, fontWeight: "700" },
  safeArea: {
    flex: 1,
    backgroundColor: C.bg,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 28,
  },

  // الشريط العلوي (RTL كامل)
  headerBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
    backgroundColor: C.bg,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: C.goldPale,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.goldBorder,
  },
  headerTitles: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 8,
  },
  screenTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: C.brownDark,
    textAlign: "center",
  },
  screenSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.textMuted,
    marginTop: 2,
    textAlign: "center",
  },
  headerPoints: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.goldPale,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.goldBorder,
  },
  headerPointsText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: C.brownDark,
  },

  // Hero Card
  heroCard: {
    backgroundColor: C.brownDark,
    borderRadius: 18,
    padding: 18,
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: C.gold,
    overflow: "hidden",
    position: "relative",
  },
  heroAura: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(197, 148, 40, 0.12)",
    top: -70,
    right: -60,
  },
  heroBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  heroBadgeText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.goldLight,
  },
  poemVerse: {
    fontFamily: FONTS.quranBold,
    fontSize: 15,
    color: COLORS.surface,
    textAlign: "center",
    lineHeight: 25,
  },
  poemVerseSecond: {
    fontFamily: FONTS.quranBold,
    fontSize: 15,
    color: C.goldLight,
    textAlign: "center",
    lineHeight: 25,
  },
  poemDivider: {
    width: 48,
    height: 1,
    backgroundColor: "rgba(197, 148, 40, 0.4)",
    marginVertical: 8,
  },
  heroPoet: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.6)",
    marginTop: 10,
  },

  // بطاقة أم معبد المعروضة بالكامل
  ummMabadCard: {
    backgroundColor: C.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.goldBorder,
    marginBottom: 16,
    shadowColor: C.brownDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  ummMabadHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    marginBottom: 12,
  },
  ummMabadIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.goldPale,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.goldBorder,
    marginLeft: 10,
  },
  ummMabadTitleWrap: {
    flex: 1,
  },
  ummMabadTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: C.brownDark,
    textAlign: "right",
  },
  ummMabadContext: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.textMuted,
    marginTop: 2,
    textAlign: "right",
  },
  ummMabadBody: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  ummMabadQuote: {
    fontFamily: FONTS.quranRegular,
    fontSize: 13,
    color: C.brownMid,
    lineHeight: 25,
    textAlign: "right",
  },
  quoteSourceWrap: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    marginTop: 10,
    justifyContent: "flex-start",
  },
  quoteSourceText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.gold,
  },

  // الفهرس والفاصل
  indexBanner: {
    backgroundColor: C.goldPale,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: C.goldBorder,
    marginBottom: 16,
    alignItems: "center",
  },
  indexBannerTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: C.brownDark,
    textAlign: "center",
  },
  indexBannerSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.textSecondary,
    textAlign: "center",
    marginTop: 2,
  },

  // أقسام الشمائل
  categorySection: {
    marginBottom: 20,
  },
  sectionHeaderRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: C.cardBg,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 10,
  },
  sectionHeaderRight: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  sectionNumberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.brownDark,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionNumberText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.surface,
  },
  sectionHeadingTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: C.brownDark,
    textAlign: "right",
  },
  sectionHeadingSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.textMuted,
    textAlign: "right",
    marginTop: 1,
  },
  sectionIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.goldPale,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.goldBorder,
  },

  // بطاقات الشمائل الفردية
  shamaelCard: {
    backgroundColor: C.cardBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: C.brownDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  titleWithTag: {
    flex: 1,
    alignItems: "flex-end",
  },
  tagBadge: {
    backgroundColor: C.goldPale,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: C.goldBorder,
    marginBottom: 4,
    alignSelf: "flex-end",
  },
  tagText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: C.gold,
    textAlign: "right",
  },
  cardMainTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: C.brownDark,
    textAlign: "right",
    lineHeight: 20,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginRight: 8,
  },
  actionIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: C.goldPale,
    alignItems: "center",
    justifyContent: "center",
  },
  narratorRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    marginBottom: 10,
  },
  narratorText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.textSecondary,
    textAlign: "right",
  },
  hadithBox: { paddingVertical: 4, marginBottom: 12 },
  hadithText: {
    fontFamily: FONTS.quranRegular,
    fontSize: 13,
    color: C.brownDark,
    lineHeight: 24,
    textAlign: "right",
  },
  sourceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
  hadithSource: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.gold,
    textAlign: "right",
  },
  visualizationBox: { borderRightWidth: 2, borderRightColor: C.goldLight, paddingRight: 12, paddingVertical: 2 },
  visHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    marginBottom: 4,
  },
  visHeaderTitle: {
    fontFamily: FONTS.bold,
    fontSize: 11.5,
    color: C.gold,
    textAlign: "right",
  },
  visText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: C.textSecondary,
    lineHeight: 20,
    textAlign: "right",
  },

  // فقرة التحدي المعرفي
  quizSection: {
    marginTop: 6,
    marginBottom: 18,
  },
  quizHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  quizHeaderRight: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
  },
  quizIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.goldPale,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: C.goldBorder,
  },
  quizHeaderTitle: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: C.brownDark,
    textAlign: "right",
  },
  quizHeaderSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.textMuted,
    textAlign: "right",
  },
  quizPointsReward: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
    backgroundColor: C.goldPale,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.goldBorder,
  },
  quizPointsRewardText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: C.gold,
  },
  quizCard: {
    backgroundColor: C.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.goldBorder,
    shadowColor: C.brownDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    elevation: 2,
  },
  quizProgressRow: {
    flexDirection: "row-reverse",
    marginBottom: 6,
  },
  quizProgressText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.textMuted,
    textAlign: "right",
  },
  quizQuestion: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: C.brownDark,
    lineHeight: 22,
    textAlign: "right",
    marginBottom: 14,
  },
  optionsWrap: {
    gap: 8,
  },
  optionBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: C.cardSubtle,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: C.border,
    gap: 10,
  },
  optionBtnSelected: {
    borderColor: C.gold,
    backgroundColor: C.goldPale,
  },
  optionBtnCorrect: {
    borderColor: C.success,
    backgroundColor: C.successPale,
  },
  optionBtnWrong: {
    borderColor: COLORS.danger,
    backgroundColor: COLORS.roseTint,
  },
  optionNumCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: C.goldPale,
    alignItems: "center",
    justifyContent: "center",
  },
  optionNumText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: C.brownDark,
  },
  optionText: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: C.brownMid,
    textAlign: "right",
  },
  optionTextCorrect: {
    fontFamily: FONTS.bold,
    color: C.success,
  },
  optionTextWrong: {
    fontFamily: FONTS.bold,
    color: COLORS.danger,
  },
  explanationBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  explanationTitle: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: C.gold,
    textAlign: "right",
    marginBottom: 4,
  },
  explanationText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.textSecondary,
    lineHeight: 18,
    textAlign: "right",
  },
  nextQuizBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.brownDark,
    borderRadius: 12,
    paddingVertical: 10,
    marginTop: 12,
    gap: 6,
  },
  nextQuizBtnText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.surface,
  },
  completedCard: {
    backgroundColor: C.cardBg,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.gold,
    gap: 8,
  },
  completedTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: C.brownDark,
    marginTop: 6,
  },
  completedSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: C.textSecondary,
    textAlign: "center",
  },
  completedScore: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: C.gold,
    marginTop: 4,
  },

  // الختام القرآني
  quranCard: {
    backgroundColor: C.goldPale,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.goldBorder,
    marginBottom: 10,
  },
  quranAya: {
    fontFamily: FONTS.quranBold,
    fontSize: 17,
    color: C.brownDark,
    textAlign: "center",
    lineHeight: 30,
  },
  quranSurah: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.gold,
    marginTop: 4,
  },
  salawatRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: C.goldBorder,
    width: "100%",
  },
  salawatText: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: C.brownLight,
    textAlign: "center",
  },
});
