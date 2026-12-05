import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Animated,
  Dimensions,
  Modal,
  Platform,
} from "react-native";
import type { ScrollViewInstance } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { FONTS } from "../constants/fonts";
import { BATTLES_DATA, BattleItem } from "../data/battlesData";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { BattlesMap } from "../components/BattlesMap";
import { COLORS } from "../constants/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const MAP_CONTAINER_WIDTH = Math.max(280, Math.min(SCREEN_WIDTH - 32, 420));
const MAP_CONTAINER_HEIGHT = Math.round(MAP_CONTAINER_WIDTH * 1.45);

// ─── ألوان التطبيق التراثية الراقية المتناغمة بالكامل ───────────────────────────
const PALETTE = {
  bg: COLORS.background,
  cardBg: COLORS.surface,
  cardBorder: COLORS.border,
  gold: COLORS.gold,
  goldLight: COLORS.goldLight,
  goldPale: COLORS.goldTint,
  goldBorder: COLORS.border,
  brownDeep: COLORS.brandDeep,
  brown: COLORS.textPrimary,
  brownMid: COLORS.brandMid,
  brownLight: COLORS.textMid,
  textDark: COLORS.brandDeep,
  textMid: COLORS.textMid,
  textLight: COLORS.textMuted,
  badgeBg: COLORS.beige,
  // ألوان الخريطة المتناسقة مع التطبيق (بدل الأزرق الفاقع القديم)
  mapLand: COLORS.beige,
  mapLandWarm: COLORS.borderSoft,
  mapContour1: COLORS.border,
  mapContour2: COLORS.textOnDarkMuted,
  mapContour3: COLORS.textOnDarkMuted,
  mapSea: COLORS.brandMid, // بحر ناعم وداكن يتماشى مع ألوان الأطلس الإسلامي التراثي
  mapSeaWave: COLORS.brandMid,
  mapSeaCoast: COLORS.border,
  mapRoute: COLORS.gold,
  mapRouteGlow: COLORS.goldLight,
};

export default function BattlesScreen() {
  const [selectedBattle, setSelectedBattle] = useState<BattleItem>(BATTLES_DATA[0]);
  const [storyModalVisible, setStoryModalVisible] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [earnedPoints, setEarnedPoints] = useState(0);

  // أنيميشن عند تغيير الغزوة
  const [cardFadeAnim] = useState(() => new Animated.Value(1));
  const [pinPulseAnim] = useState(() => new Animated.Value(1));

  // الخط الزمني: نقيس موضع كل محطة فعلياً بعد الرسم (الترتيب من اليمين لليسار)
  // ونحفظ القياسات في ref لا في state حتى لا يُعاد الرسم أثناء التمرير
  const timelineScrollRef = useRef<ScrollViewInstance>(null);
  const stationLayouts = useRef<Record<number, { x: number; width: number }>>({});
  const timelineViewportWidth = useRef(0);
  const timelineContentWidth = useRef(0);
  const timelineInitialized = useRef(false);

  /** يمرّر الشريط بحيث تكون المحطة المختارة في المنتصف */
  const centerTimelineStation = (index: number, animated: boolean) => {
    const station = stationLayouts.current[index];
    const viewport = timelineViewportWidth.current;
    if (!station || !viewport) return;
    const maxX = Math.max(0, timelineContentWidth.current - viewport);
    const target = station.x + station.width / 2 - viewport / 2;
    timelineScrollRef.current?.scrollTo({ x: Math.min(Math.max(target, 0), maxX), animated });
  };

  /** عند أول رسم: نبدأ من الغزوة المختارة (أول الخط على اليمين) بدل طرفه الأيسر */
  const initTimelineIfReady = () => {
    if (timelineInitialized.current) return;
    const ready =
      timelineViewportWidth.current > 0 &&
      timelineContentWidth.current > 0 &&
      Object.keys(stationLayouts.current).length === BATTLES_DATA.length;
    if (!ready) return;
    timelineInitialized.current = true;
    centerTimelineStation(Math.max(0, BATTLES_DATA.findIndex((b) => b.id === selectedBattle.id)), false);
  };

  const triggerBattleChangeAnimation = () => {
    cardFadeAnim.setValue(0.7);
    Animated.timing(cardFadeAnim, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();

    pinPulseAnim.setValue(0.7);
    Animated.spring(pinPulseAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  const handleSelectBattle = (battle: BattleItem, index?: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setSelectedBattle(battle);
    triggerBattleChangeAnimation();
    setSelectedQuizOption(null);
    setIsAnswerSubmitted(false);

    // تمرير الخط الزمني إلى المحطة المختارة (من الخريطة أو من الشريط نفسه)
    const stationIndex = typeof index === "number" ? index : BATTLES_DATA.findIndex((b) => b.id === battle.id);
    if (stationIndex >= 0) centerTimelineStation(stationIndex, true);
  };


  const handleAnswerQuiz = (index: number) => {
    if (isAnswerSubmitted) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setSelectedQuizOption(index);
    setIsAnswerSubmitted(true);
    if (index === selectedBattle.quiz.correctIndex) {
      setEarnedPoints((prev) => prev + 15);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }
  };


  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <StatusBar style="dark" />

      {/* ─── الشريط العلوي للشاشة ────────────────────────────────────────── */}
      <View style={styles.headerBar}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="رجوع"
        >
          <Ionicons name="chevron-forward" size={24} color={PALETTE.brown} />
        </Pressable>

        <View style={styles.headerTitles}>
          <Text style={styles.screenTitle}>الغزوات</Text>
          <Text style={styles.screenSubtitle}>
            اختر موقعًا على الخريطة، أو تنقّل بين محطات الخط الزمني.
          </Text>
        </View>

        {earnedPoints > 0 ? (
          <View style={styles.earnedPointsBadge}>
            <Ionicons name="sparkles" size={12} color={PALETTE.gold} />
            <Text style={styles.earnedPointsText}>+{toArabicNumerals(earnedPoints)}</Text>
          </View>
        ) : (
          <View style={styles.headerPlaceholder} />
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── حاوية الخريطة التفاعلية الفاخرة ──────────────────────────────── */}
        <View style={styles.mapOuterWrapper}>
          <View style={[styles.mapCard, { height: MAP_CONTAINER_HEIGHT }]}>
            <BattlesMap
              battles={BATTLES_DATA}
              selectedId={selectedBattle.id}
              onSelect={handleSelectBattle}
              showRoute
              width={MAP_CONTAINER_WIDTH}
              height={MAP_CONTAINER_HEIGHT}
            />

            {/* ─── الشارات العائمة على الخريطة ────────────────────────────── */}

            {/* ١. البطاقة العلوية اليمنى (أطلس الحجاز) */}
            <View style={styles.atlasBadge}>
              <View style={styles.atlasBadgeText}>
                <Text style={styles.atlasTitle}>أطلس الحجاز</Text>
                <Text style={styles.atlasSubtitle}>من بدر إلى تبوك، ٢ إلى ٩ هـ</Text>
              </View>
              <View style={styles.atlasIconBox}>
                <Ionicons name="book-outline" size={17} color={PALETTE.gold} />
              </View>
            </View>

            {/* ٤. إحداثيات ومسافة الغزوة المحددة (أسفل يمين) */}
            <View style={styles.coordsBadge}>
              <Text style={styles.coordsText}>{selectedBattle.coordinates}</Text>
              <Text style={styles.distanceText}>{selectedBattle.distanceFromMadinah}</Text>
            </View>
          </View>
        </View>

        {/* ─── قسم الخط الزمني الهجري ────────────────────────────────────── */}
        <View style={styles.timelineSection}>
          <View style={styles.timelineHeaderRow}>
            <Text style={styles.timelineTitle}>الخط الزمني الهجري</Text>
            <Text style={styles.timelineYearsRange}>من ٢ هـ إلى ٩ هـ</Text>
          </View>

          <ScrollView
            ref={timelineScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.timelineScrollList}
            onLayout={(e) => {
              timelineViewportWidth.current = e.nativeEvent.layout.width;
              initTimelineIfReady();
            }}
            onContentSizeChange={(w) => {
              timelineContentWidth.current = w;
              initTimelineIfReady();
            }}
          >
            {/* الخط الأفقي الواصل بين المحطات */}
            <View style={styles.timelineConnectingLine} />

            {BATTLES_DATA.map((battle, index) => {
              const isSelected = selectedBattle.id === battle.id;
              return (
                <Pressable
                  key={battle.id}
                  style={styles.timelineStation}
                  onLayout={(e) => {
                    const { x, width } = e.nativeEvent.layout;
                    stationLayouts.current[index] = { x, width };
                    initTimelineIfReady();
                  }}
                  onPress={() => handleSelectBattle(battle, index)}
                  accessibilityRole="button"
                  accessibilityLabel={`${battle.yearHijri}، ${battle.name}`}
                >
                  <View
                    style={[
                      styles.timelineCircle,
                      isSelected && styles.timelineCircleActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.timelineYearText,
                        isSelected && styles.timelineYearTextActive,
                      ]}
                    >
                      {battle.yearHijri}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.timelineBattleName,
                      isSelected && styles.timelineBattleNameActive,
                    ]}
                    numberOfLines={1}
                  >
                    {battle.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* ─── بطاقة تفاصيل الغزوة المحددة ──────────────────────────────── */}
        <Animated.View style={[styles.battleCard, { opacity: cardFadeAnim }]}>
          {/* الصف العلوي: العنوان والتاريخ والموقع */}
          <View style={styles.cardHeaderRow}>
            {/* يمين: اسم الغزوة والموقع */}
            <View style={styles.cardTitleCol}>
              <Text style={styles.cardMainTitle}>{selectedBattle.fullName}</Text>
              <View style={styles.cardLocationRow}>
                <Ionicons name="location-outline" size={15} color={PALETTE.gold} />
                <Text style={styles.cardLocationText}>{selectedBattle.location}</Text>
              </View>
            </View>

            {/* يسار: شارة التاريخ الهجري الدائرية الفاخرة */}
            <View style={styles.dateCircleBadge}>
              <Text style={styles.dateCircleYear}>{selectedBattle.yearHijri}</Text>
              <Text style={styles.dateCircleDay}>{selectedBattle.dateStr}</Text>
            </View>
          </View>

          {/* نص ملخص الغزوة وسياقها التاريخي */}
          <Text style={styles.battleSummaryText}>{selectedBattle.summary}</Text>

          {/* حكمة ودرس الغزوة في وسم ذهبي أنيق */}
          <View style={styles.insightBox}>
            <Ionicons name="bulb-outline" size={19} color={PALETTE.gold} style={styles.insightIcon} />
            <Text style={styles.insightText}>{selectedBattle.insight}</Text>
          </View>

          {/* مقارنة القوات السريعة */}
          <View style={styles.forcesRow}>
            <View style={styles.forceCol}>
              <Text style={styles.forceLabel}>جيش المسلمين</Text>
              <Text style={styles.forceValue}>{selectedBattle.forces.muslims}</Text>
            </View>
            <View style={styles.forceDivider} />
            <View style={styles.forceCol}>
              <Text style={styles.forceLabel}>{selectedBattle.forces.enemyName}</Text>
              <Text style={styles.forceValue}>{selectedBattle.forces.enemy}</Text>
            </View>
          </View>

          {/* زر التحدي والقصة الكاملة للحصول على نقاط */}
          <Pressable
            style={styles.storyActionButton}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
              setStoryModalVisible(true);
            }}
            accessibilityRole="button"
            accessibilityLabel={`القصة والتحدي لغزوة ${selectedBattle.name}`}
          >
            <Ionicons name="book" size={18} color={COLORS.surface} />
            <Text style={styles.storyActionText}>القصة والتحدي (+١٥ نقطة)</Text>
          </Pressable>
        </Animated.View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* ─── نافذة القصة والتحدي التفاعلية (Modal) ────────────────────────── */}
      <Modal
        visible={storyModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setStoryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* شريط الإغلاق العلوي */}
            <View style={styles.modalHeader}>
              <Pressable accessibilityRole="button"
                style={styles.modalCloseBtn}
                onPress={() => setStoryModalVisible(false)}
              >
                <Ionicons name="close" size={20} color={PALETTE.brown} />
              </Pressable>
              <Text style={styles.modalHeaderTitle}>{selectedBattle.fullName}</Text>
              <View style={styles.pointsPill}>
                <Ionicons name="star" size={13} color={PALETTE.gold} />
                <Text style={styles.pointsPillText}>+١٥ نقطة</Text>
              </View>
            </View>

            <ScrollView
              style={styles.modalScrollView}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* الآية القرآنية المرتبطة بالغزوة إن وُجدت */}
              {selectedBattle.quranVerse && (
                <View style={styles.quranVerseCard}>
                  <Text style={styles.quranAyahText}>
                    ﴿ {selectedBattle.quranVerse.text} ﴾
                  </Text>
                  <Text style={styles.quranSurahRef}>
                    {selectedBattle.quranVerse.surah}
                  </Text>
                </View>
              )}

              {/* سرد أبرز المحطات والوقائع */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>أبرز أحداث ومجريات الغزوة</Text>
                {selectedBattle.keyEvents.map((evt, i) => (
                  <View key={i} style={styles.eventBulletRow}>
                    <View style={styles.bulletDot} />
                    <Text style={styles.eventBulletText}>{evt}</Text>
                  </View>
                ))}
              </View>

              {/* نتيجة المعركة المباركة */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>نتيجة المعركة</Text>
                <View style={styles.resultBox}>
                  <Ionicons name="shield-checkmark-outline" size={20} color={PALETTE.gold} />
                  <Text style={styles.resultText}>{selectedBattle.forces.result}</Text>
                </View>
              </View>

              {/* تحدي المعرفة (سؤال وتحدي لكسب ١٥ نقطة) */}
              <View style={styles.quizBox}>
                <View style={styles.quizHeaderRow}>
                  <Ionicons name="trophy-outline" size={20} color={PALETTE.gold} />
                  <Text style={styles.quizHeaderTitle}>تحدي المعرفة السريع</Text>
                </View>

                <Text style={styles.quizQuestionText}>
                  {selectedBattle.quiz.question}
                </Text>

                <View style={styles.quizOptionsList}>
                  {selectedBattle.quiz.options.map((opt, oIdx) => {
                    const isSelected = selectedQuizOption === oIdx;
                    const isCorrect = oIdx === selectedBattle.quiz.correctIndex;

                    return (
                      <Pressable accessibilityRole="button"
                        key={oIdx}
                        style={[
                          styles.quizOptionBtn,
                          isSelected && !isAnswerSubmitted && styles.quizOptionBtnActive,
                          isAnswerSubmitted && isCorrect && styles.quizOptionBtnCorrect,
                          isAnswerSubmitted && isSelected && !isCorrect && styles.quizOptionBtnWrong,
                        ]}
                        onPress={() => handleAnswerQuiz(oIdx)}
                      >
                        <Text
                          style={[
                            styles.quizOptionText,
                            isAnswerSubmitted && isCorrect && styles.quizOptionTextCorrect,
                            isAnswerSubmitted && isSelected && !isCorrect && styles.quizOptionTextWrong,
                          ]}
                        >
                          {opt}
                        </Text>
                        {isAnswerSubmitted && isCorrect && (
                          <Ionicons name="checkmark-circle" size={19} color={COLORS.success} />
                        )}
                        {isAnswerSubmitted && isSelected && !isCorrect && (
                          <Ionicons name="close-circle" size={19} color={COLORS.danger} />
                        )}
                      </Pressable>
                    );
                  })}
                </View>

                {isAnswerSubmitted && (
                  <View style={styles.explanationBox}>
                    <Text style={styles.explanationTitle}>
                      {selectedQuizOption === selectedBattle.quiz.correctIndex
                        ? "ما شاء الله! إجابة صحيحة ومباركة (+١٥ نقطة)"
                        : "معلومة نافعة:"}
                    </Text>
                    <Text style={styles.explanationText}>
                      {selectedBattle.quiz.explanation}
                    </Text>
                  </View>
                )}
              </View>

              <Pressable accessibilityRole="button"
                style={styles.modalDoneButton}
                onPress={() => setStoryModalVisible(false)}
              >
                <Text style={styles.modalDoneButtonText}>إتمام والمتابعة</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── أنماط الشاشة المتطابقة مع التصميم وألوان التطبيق ─────────────────────────
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PALETTE.bg,
  },
  headerBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: PALETTE.cardBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitles: {
    flex: 1,
    alignItems: "flex-end",
    paddingRight: 10,
  },
  screenTitle: {
    fontSize: 24,
    fontFamily: FONTS.quranBold,
    color: PALETTE.brownDeep,
    marginBottom: 2,
    textAlign: "right",
  },
  screenSubtitle: {
    fontSize: 12.5,
    fontFamily: FONTS.regular,
    color: PALETTE.textMid,
    textAlign: "right",
  },
  headerPlaceholder: {
    width: 10,
  },
  earnedPointsBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: PALETTE.goldPale,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: PALETTE.goldBorder,
    gap: 4,
  },
  earnedPointsText: {
    fontSize: 11,
    fontFamily: FONTS.bold,
    color: PALETTE.gold,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },

  // حاوية الخريطة
  mapOuterWrapper: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  mapCard: {
    width: "100%",
    borderRadius: 28,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: PALETTE.cardBorder,
    backgroundColor: PALETTE.mapLand,
    position: "relative",
    ...Platform.select({
      ios: {
        shadowColor: COLORS.brandDeep,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
      },
      android: {
        elevation: 3,
      },
    }),
  },

  // الشارات العائمة
  atlasBadge: {
    position: "absolute",
    top: 14,
    right: 14,
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: PALETTE.goldBorder,
    gap: 8,
  },
  atlasBadgeText: {
    alignItems: "flex-end",
  },
  atlasTitle: {
    fontSize: 12.5,
    fontWeight: "bold",
    fontFamily: FONTS.bold,
    color: PALETTE.brownDeep,
    textAlign: "right",
  },
  atlasSubtitle: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: PALETTE.textMid,
    textAlign: "right",
  },
  atlasIconBox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: PALETTE.goldPale,
    alignItems: "center",
    justifyContent: "center",
  },



  coordsBadge: {
    position: "absolute",
    bottom: 14,
    left: 14,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: PALETTE.cardBorder,
    alignItems: "flex-end",
  },
  coordsText: {
    fontSize: 11,
    fontFamily: FONTS.bold,
    color: PALETTE.brownDeep,
  },
  distanceText: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: PALETTE.textLight,
    marginTop: 1,
  },

  // الخط الزمني الهجري
  timelineSection: {
    marginBottom: 16,
    paddingVertical: 4,
  },
  timelineHeaderRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  timelineTitle: {
    fontSize: 15,
    fontFamily: FONTS.bold,
    color: PALETTE.brownDeep,
  },
  timelineYearsRange: {
    fontSize: 12,
    fontFamily: FONTS.regular,
    color: PALETTE.textLight,
  },
  timelineScrollList: {
    paddingHorizontal: 16,
    flexDirection: "row-reverse",
    alignItems: "center",
    position: "relative",
  },
  timelineConnectingLine: {
    position: "absolute",
    top: 24,
    left: 24,
    right: 24,
    height: 1.5,
    backgroundColor: COLORS.border,
    zIndex: -1,
  },
  timelineStation: {
    alignItems: "center",
    width: 76,
    marginHorizontal: 3,
  },
  timelineCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: PALETTE.cardBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  timelineCircleActive: {
    backgroundColor: PALETTE.brown,
    borderColor: PALETTE.gold,
    borderWidth: 2,
    transform: [{ scale: 1.08 }],
    ...Platform.select({
      ios: {
        shadowColor: PALETTE.brown,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  timelineYearText: {
    fontSize: 13,
    fontFamily: FONTS.bold,
    color: PALETTE.brownMid,
  },
  timelineYearTextActive: {
    color: COLORS.surface,
  },
  timelineBattleName: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: PALETTE.textLight,
    textAlign: "center",
  },
  timelineBattleNameActive: {
    fontFamily: FONTS.bold,
    color: PALETTE.brownDeep,
  },

  // بطاقة تفاصيل الغزوة
  battleCard: {
    marginHorizontal: 16,
    backgroundColor: PALETTE.cardBg,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: PALETTE.cardBorder,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.brandDeep,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHeaderRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  cardTitleCol: {
    flex: 1,
    alignItems: "flex-end",
    paddingLeft: 12,
  },
  cardMainTitle: {
    fontSize: 20,
    fontFamily: FONTS.quranBold,
    color: PALETTE.brownDeep,
    marginBottom: 4,
    textAlign: "right",
  },
  cardLocationRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 4,
  },
  cardLocationText: {
    fontSize: 11.5,
    fontFamily: FONTS.regular,
    color: PALETTE.textMid,
  },
  dateCircleBadge: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: PALETTE.badgeBg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: PALETTE.goldBorder,
  },
  dateCircleYear: {
    fontSize: 16,
    fontFamily: FONTS.bold,
    color: PALETTE.brownDeep,
  },
  dateCircleDay: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: PALETTE.textMid,
    marginTop: -1,
  },
  battleSummaryText: {
    fontSize: 13.5,
    fontFamily: FONTS.regular,
    color: PALETTE.brownMid,
    lineHeight: 22,
    textAlign: "right",
    marginBottom: 14,
  },
  insightBox: { borderRightWidth: 2, borderRightColor: COLORS.goldLight, paddingRight: 12, paddingVertical: 2, marginTop: 12 },
  insightIcon: {
    marginRight: 2,
  },
  insightText: {
    flex: 1,
    fontSize: 12.5,
    fontFamily: FONTS.bold,
    color: PALETTE.brownDeep,
    lineHeight: 20,
    textAlign: "right",
  },
  forcesRow: {
    flexDirection: "row-reverse",
    backgroundColor: COLORS.goldTint,
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
  },
  forceCol: {
    flex: 1,
    alignItems: "center",
  },
  forceDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },
  forceLabel: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: PALETTE.textLight,
    marginBottom: 2,
  },
  forceValue: {
    fontSize: 11,
    fontFamily: FONTS.bold,
    color: PALETTE.brownMid,
    textAlign: "center",
  },
  storyActionButton: {
    backgroundColor: PALETTE.brown,
    borderRadius: 16,
    paddingVertical: 13,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  storyActionText: {
    color: COLORS.surface,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  bottomSpacer: {
    height: 24,
  },

  // أنماط نافذة القصة والتحدي (Modal)
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: PALETTE.bg,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: "88%",
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.cardBorder,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: PALETTE.cardBorder,
  },
  modalHeaderTitle: {
    fontSize: 17,
    fontFamily: FONTS.quranBold,
    color: PALETTE.brownDeep,
  },
  pointsPill: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: PALETTE.goldPale,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: PALETTE.goldBorder,
    gap: 4,
  },
  pointsPillText: {
    fontSize: 11,
    fontFamily: FONTS.bold,
    color: PALETTE.gold,
  },
  modalScrollView: {
    paddingHorizontal: 18,
  },
  modalScrollContent: {
    paddingTop: 16,
    paddingBottom: 20,
  },
  quranVerseCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: PALETTE.goldBorder,
    marginBottom: 16,
    alignItems: "center",
  },
  quranAyahText: {
    fontSize: 15,
    fontFamily: FONTS.quranRegular,
    color: PALETTE.brownDeep,
    textAlign: "center",
    lineHeight: 26,
    marginBottom: 6,
  },
  quranSurahRef: {
    fontSize: 11,
    fontFamily: FONTS.regular,
    color: PALETTE.gold,
  },
  modalSection: {
    marginBottom: 16,
  },
  modalSectionTitle: {
    fontSize: 14,
    fontFamily: FONTS.bold,
    color: PALETTE.brownDeep,
    textAlign: "right",
    marginBottom: 8,
  },
  eventBulletRow: {
    flexDirection: "row-reverse",
    alignItems: "flex-start",
    marginBottom: 8,
    gap: 8,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: PALETTE.gold,
    marginTop: 7,
  },
  eventBulletText: {
    flex: 1,
    fontSize: 12.5,
    fontFamily: FONTS.regular,
    color: PALETTE.brownMid,
    lineHeight: 20,
    textAlign: "right",
  },
  resultBox: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: PALETTE.cardBorder,
    gap: 8,
  },
  resultText: {
    flex: 1,
    fontSize: 12.5,
    fontFamily: FONTS.bold,
    color: PALETTE.brownDeep,
    lineHeight: 19,
    textAlign: "right",
  },

  // قسم التحدي داخل النافذة
  quizBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: PALETTE.goldBorder,
    marginBottom: 16,
  },
  quizHeaderRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  quizHeaderTitle: {
    fontSize: 14,
    fontFamily: FONTS.bold,
    color: PALETTE.brownDeep,
  },
  quizQuestionText: {
    fontSize: 13.5,
    fontFamily: FONTS.bold,
    color: PALETTE.brownMid,
    textAlign: "right",
    lineHeight: 22,
    marginBottom: 12,
  },
  quizOptionsList: {
    gap: 8,
    marginBottom: 10,
  },
  quizOptionBtn: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: PALETTE.cardBorder,
  },
  quizOptionBtnActive: {
    borderColor: PALETTE.gold,
    backgroundColor: PALETTE.goldPale,
  },
  quizOptionBtnCorrect: {
    backgroundColor: COLORS.successTint,
    borderColor: COLORS.success,
  },
  quizOptionBtnWrong: {
    backgroundColor: COLORS.roseTint,
    borderColor: COLORS.danger,
  },
  quizOptionText: {
    fontSize: 12.5,
    fontFamily: FONTS.regular,
    color: PALETTE.brownDeep,
    textAlign: "right",
  },
  quizOptionTextCorrect: {
    fontFamily: FONTS.bold,
    color: COLORS.success,
  },
  quizOptionTextWrong: {
    fontFamily: FONTS.bold,
    color: COLORS.danger,
  },
  explanationBox: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.borderSoft },
  explanationTitle: {
    fontSize: 12,
    fontFamily: FONTS.bold,
    color: PALETTE.gold,
    textAlign: "right",
    marginBottom: 3,
  },
  explanationText: {
    fontSize: 11.5,
    fontFamily: FONTS.regular,
    color: PALETTE.brownMid,
    textAlign: "right",
    lineHeight: 18,
  },
  modalDoneButton: {
    backgroundColor: PALETTE.brown,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modalDoneButtonText: {
    color: COLORS.surface,
    fontSize: 13.5,
    fontFamily: FONTS.bold,
  },
});
