import React, { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { COLORS } from "../constants/theme";
import { OpacityPressable } from "./ui";

// بيانات السنن الأربع بالترتيب المطلوب بدقة:
// ١. الورد اليومي  ٢. الأذكار  ٣. صلاة الضحى  ٤. صلاة الوتر
// الضحى: رياض الصالحين (١١٤٠) رواه مسلم · الوتر: رياض الصالحين (١١٣٤) متفق عليه
export interface DailySunnahData {
  id: number;
  title: string;
  subtitle: string;
  timeHint: string;
  iconName: keyof typeof Ionicons.glyphMap;
  route?: string;
}

const SUNNAH_ITEMS: DailySunnahData[] = [
  {
    id: 1,
    title: "الورد اليومي",
    subtitle: "تلاوة وتدبّر نصيبك من كتاب الله الكريم",
    timeHint: "طوال اليوم",
    iconName: "book",
  },
  {
    id: 2,
    title: "الأذكار",
    subtitle: "أذكار الصباح والمساء",
    timeHint: "صباحاً ومساءً",
    iconName: "sparkles",
    route: "/adhkar",
  },
  {
    id: 3,
    title: "صلاة الضحى",
    subtitle: "ركعتان تُجزئان عن صدقة مفاصل الجسد",
    timeHint: "من الشروق للظهر",
    iconName: "sunny",
  },
  {
    id: 4,
    title: "صلاة الوتر",
    subtitle: "«اجعلوا آخر صلاتكم بالليل وتراً» متفق عليه",
    timeHint: "بعد العشاء لقبل الفجر",
    iconName: "moon",
  },
];

interface GreetingSectionProps {
  dateHijri?: string;
  streakDays?: number;
  completedSunnah?: number[];
  onToggleSunnah?: (id: number) => void;
}

/** فتح/طي قائمة السنن يُحفظ على الجهاز حتى تبقى كما تركها المستخدم */
const COLLAPSE_KEY = "maa-alnabi:sunnah-collapsed";

export const GreetingSection: React.FC<GreetingSectionProps> = ({
  dateHijri = "١٧ جمادى الآخرة ١٤٤٨ هـ",
  streakDays = 6,
  completedSunnah = [],
  onToggleSunnah,
}) => {
  const localCompleted = completedSunnah;
  const [open, setOpen] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(COLLAPSE_KEY)
      .then((v) => {
        if (v === "1") setOpen(false);
      })
      .catch(() => {});
  }, []);

  const toggleOpen = () => {
    Haptics.selectionAsync().catch(() => {});
    setOpen((o) => {
      AsyncStorage.setItem(COLLAPSE_KEY, o ? "1" : "0").catch(() => {});
      return !o;
    });
  };

  const handleToggle = (id: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onToggleSunnah?.(id);
  };

  const doneCount = localCompleted.length;
  const isAllDone = doneCount === SUNNAH_ITEMS.length;

  return (
    <View style={styles.wrapper}>
      {/* ─── الشريط العلوي: التاريخ الهجري يمين وسلسلة الأيام يسار ─── */}
      <View style={styles.topMetaRow}>
        {/* التاريخ الهجري (أقصى اليمين) */}
        <View style={styles.dateBadge}>
          <Ionicons name="calendar-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.dateText}>{dateHijri}</Text>
        </View>

        {/* سلسلة الأيام المتتالية (أقصى اليسار) */}
        <View style={styles.streakBadge}>
          <Text style={styles.streakLabel}>أيام متتالية</Text>
          <Text style={styles.streakNum}>{toArabicNumerals(streakDays)}</Text>
          <Ionicons name="flame" size={15} color={COLORS.fire} accessibilityElementsHidden importantForAccessibility="no" />
        </View>
      </View>

      {/* ─── بطاقة السنن النبوية الرئيسية الشاملة ─── */}
      <View style={styles.mainCard}>
        {/* ترويسة البطاقة: العنوان يمين وشارة الإنجاز يسار */}
        <OpacityPressable
          style={styles.cardHeader}
          onPress={toggleOpen}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={open ? "طي سنن وطاعات اليوم" : "عرض سنن وطاعات اليوم"}
        >
          {/* عنوان القسم وتفاصيله (أقصى اليمين) */}
          <View style={styles.cardHeaderTitles}>
            <View style={styles.titleWithIcon}>
              <View style={styles.titleDot} />
              <Text style={styles.cardMainTitle}>سنن وطاعات اليوم</Text>
            </View>
            <Text style={styles.cardSubTitle}>سنن نبوية مباركة تحيي بها يومك</Text>
          </View>

          {/* شارة إحصائية الإنجاز وسهم الفتح والطي (أقصى اليسار) */}
          <View style={styles.headerSide}>
            <View style={styles.progressCounterPill}>
              <Text style={styles.progressCounterText}>
                {toArabicNumerals(doneCount)} من {toArabicNumerals(SUNNAH_ITEMS.length)} منجز
              </Text>
            </View>
            <View style={styles.chevronBtn}>
              <Ionicons name={open ? "chevron-up" : "chevron-down"} size={16} color={COLORS.goldDeep} />
            </View>
          </View>
        </OpacityPressable>

        {/* خط التقدم الذهبي */}
        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarThumb,
              { width: `${(doneCount / SUNNAH_ITEMS.length) * 100}%` },
            ]}
          />
        </View>

        {/* ─── قائمة السنن الأربع من اليمين لليسار تماماً ─── */}
        {open ? (
        <View style={styles.sunnahList}>
          {SUNNAH_ITEMS.map((item, index) => {
            const isDone = localCompleted.includes(item.id);
            const isLast = index === SUNNAH_ITEMS.length - 1;

            return (
              <View key={item.id}>
                <OpacityPressable
                  style={[
                    styles.sunnahRow,
                    isDone && styles.sunnahRowDone,
                  ]}
                  onPress={() => handleToggle(item.id)}
                  activeOpacity={0.78}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isDone }}
                >
                  {/* ١. الميدالية الأيقونية (أقصى اليمين أولاً) */}
                  <View
                    style={[
                      styles.iconMedallion,
                      isDone && styles.iconMedallionDone,
                    ]}
                  >
                    <Ionicons
                      name={item.iconName}
                      size={18}
                      color={isDone ? COLORS.surface : COLORS.goldDark}
                    />
                  </View>

                  {/* ٢. نصوص السنة والوصف والشارة (في الوسط ومحاذاة لليمين) */}
                  <View style={styles.textCol}>
                    <View style={styles.itemTitleRow}>
                      <Text
                        style={[
                          styles.itemTitle,
                          isDone && styles.itemTitleDone,
                        ]}
                      >
                        {item.title}
                      </Text>
                      <View style={styles.timeTag}>
                        <Text style={styles.timeTagText}>{item.timeHint}</Text>
                      </View>
                    </View>

                    <Text
                      style={[
                        styles.itemSubtitle,
                        isDone && styles.itemSubtitleDone,
                      ]}
                      numberOfLines={1}
                    >
                      {item.subtitle}
                    </Text>
                  </View>

                  {/* ٣. زر التحديد والخيارات (أقصى اليسار) */}
                  <View style={styles.actionCol}>
                    {!!item.route && !isDone && (
                      <OpacityPressable accessibilityRole="button"
                        style={styles.quickNavBtn}
                        onPress={() => router.push(item.route as any)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <Ionicons name="chevron-back" size={14} color={COLORS.textMuted} />
                      </OpacityPressable>
                    )}

                    <OpacityPressable accessibilityRole="button"
                      style={[
                        styles.checkRing,
                        isDone && styles.checkRingDone,
                      ]}
                      onPress={() => handleToggle(item.id)}
                      activeOpacity={0.8}
                    >
                      {isDone ? (
                        <Ionicons name="checkmark" size={14} color={COLORS.onBrand} />
                      ) : (
                        <View style={styles.checkRingInner} />
                      )}
                    </OpacityPressable>
                  </View>
                </OpacityPressable>

                {/* فاصل حريري رفيع بين العناصر */}
                {!isLast && <View style={styles.itemSeparator} />}
              </View>
            );
          })}
        </View>
        ) : null}

        {/* شارة إتمام جميع السنن عند إكمالها بالكامل */}
        {isAllDone && (
          <View style={styles.celebrationBanner}>
            <Ionicons name="sparkles" size={15} color={COLORS.goldDark} />
            <Text style={styles.celebrationText}>
              تقبل الله طاعتك! أتممت سنن يومك المبارك كاملاً
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 16,
  },

  /* الشريط العلوي */
  topMetaRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  dateBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  dateText: {
    color: COLORS.textMid,
    fontSize: 13,
    fontFamily: FONTS.bold,
  },
  streakBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 5,
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  streakEmoji: {
    fontSize: 13,
  },
  streakNum: {
    color: COLORS.goldDeep,
    fontSize: 13,
    fontFamily: FONTS.extraBold,
  },
  streakLabel: {
    color: COLORS.goldDeep,
    fontSize: 11,
    fontFamily: FONTS.semiBold,
  },

  /* البطاقة الرئيسية الشاملة */
  mainCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
    overflow: "hidden",
  },

  /* ترويسة البطاقة: من اليمين لليسار */
  cardHeader: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 12,
  },
  cardHeaderTitles: {
    alignItems: "flex-end",
  },
  titleWithIcon: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  cardMainTitle: {
    color: COLORS.brandDeep,
    fontSize: 17,
    fontFamily: FONTS.extraBold,
  },
  titleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.gold,
  },
  cardSubTitle: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    fontFamily: FONTS.regular,
    marginTop: 2,
    textAlign: "right",
  },
  headerSide: {
    flexDirection: "row-reverse", // السهم في أقصى اليسار
    alignItems: "center",
    gap: 8,
  },
  chevronBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  progressCounterPill: {
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  progressCounterText: {
    color: COLORS.goldDeep,
    fontSize: 11,
    fontFamily: FONTS.bold,
  },

  /* خط التقدم */
  progressBarTrack: {
    height: 3,
    backgroundColor: COLORS.beige,
    width: "100%",
    transform: [{ scaleX: -1 }], // يمتلئ من اليمين إلى اليسار
  },
  progressBarThumb: {
    height: "100%",
    backgroundColor: COLORS.gold,
    borderRadius: 1.5,
  },

  /* قائمة السنن من اليمين لليسار */
  sunnahList: {
    paddingVertical: 4,
  },
  sunnahRow: {
    flexDirection: "row-reverse", // يبدأ من اليمين لليسار تماماً
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    gap: 12,
  },
  sunnahRowDone: {
    backgroundColor: COLORS.surfaceWarm,
  },

  /* ١. الميدالية الأيقونية (أقصى اليمين) */
  iconMedallion: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  iconMedallionDone: {
    backgroundColor: COLORS.goldDark,
    borderColor: COLORS.goldDark,
  },

  /* ٢. نصوص السنة (وسط) محاذاة لليمين */
  textCol: {
    flex: 1,
    alignItems: "flex-end",
  },
  itemTitleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    marginBottom: 3,
  },
  itemTitle: {
    color: COLORS.brandDeep,
    fontSize: 15,
    fontFamily: FONTS.bold,
    textAlign: "right",
  },
  itemTitleDone: {
    color: COLORS.goldDeep,
  },
  timeTag: {
    backgroundColor: COLORS.beige,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  timeTagText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontFamily: FONTS.semiBold,
  },
  itemSubtitle: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    fontFamily: FONTS.regular,
    textAlign: "right",
  },
  itemSubtitleDone: {
    color: COLORS.textMuted,
  },

  /* ٣. زر التحديد (أقصى اليسار) */
  actionCol: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  checkRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.8,
    borderColor: COLORS.textOnDarkMuted,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  checkRingDone: {
    backgroundColor: COLORS.goldDark,
    borderColor: COLORS.goldDark,
  },
  checkRingInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "transparent",
  },
  quickNavBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  /* فاصل ناعم */
  itemSeparator: {
    height: 1,
    backgroundColor: COLORS.beige,
    marginHorizontal: 16,
  },

  /* شارة إتمام جميع السنن */
  celebrationBanner: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.cream,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    gap: 6,
  },
  celebrationText: {
    color: COLORS.goldDeep,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
});
