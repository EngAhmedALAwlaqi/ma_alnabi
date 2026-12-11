import React, { memo, useState } from "react";
import {
  Animated,
  FlatList,
  Pressable,
  SafeAreaView,
  StatusBar,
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
import { OpacityPressable } from "../components/ui";

import { EVENING_ADHKAR, MORNING_ADHKAR, type DhikrItem } from "../data/adhkar";
import { ReadingText } from "../utils/readingScale";

/* الأذكار من «حصن المسلم» (الباب ٢٧) نصاً وعدداً وفضلاً وتخريجاً، في src/data/adhkar.ts */

type TabType = "morning" | "evening";

interface TabConfig {
  key: TabType;
  label: string;
  subLabel: string;
  icon: "sunny" | "moon";
  color: string;
}

const TABS: TabConfig[] = [
  {
    key: "morning",
    label: "أذكار الصباح",
    subLabel: "من الفجر حتى الشروق أو الضحى",
    icon: "sunny",
    color: COLORS.goldDark,
  },
  {
    key: "evening",
    label: "أذكار المساء",
    subLabel: "من العصر حتى غروب الشمس أو الليل",
    icon: "moon",
    color: COLORS.brandSoft,
  },
];

const DATA_MAP: Record<TabType, DhikrItem[]> = {
  morning: MORNING_ADHKAR,
  evening: EVENING_ADHKAR,
};

/* ══════════════════════════════════════════════
   الشاشة الرئيسية
══════════════════════════════════════════════ */

/* بطاقة الذكر: النص كاملاً دائماً، والضغط على البطاقة نفسها يسجّل القراءة (أو يعدّ مرة إذا الذكر يتكرر).
   الفضل والتخريج خلف زر اللمبة في الزاوية العلوية اليسرى */
interface AdhkarItemProps {
  item: DhikrItem;
  index: number;
  current: number;
  onCount: (id: number, maxCount: number) => void;
}

const AdhkarItem = memo(function AdhkarItem({ item, index, current, onCount }: AdhkarItemProps) {
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [showBenefit, setShowBenefit] = useState(false);
  const done = current >= item.count;
  const handlePress = () => {
    if (done) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 70, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 90, useNativeDriver: true }),
    ]).start();
    onCount(item.id, item.count);
  };
  const toggleBenefit = () => {
    Haptics.selectionAsync().catch(() => {});
    setShowBenefit((v) => !v);
  };
  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`${item.text}${done ? "، مكتمل" : ""}`}
        accessibilityHint={done ? undefined : item.count === 1 ? "اضغط بعد القراءة لتسجيلها" : "اضغط مع كل مرة تقرؤه"}
        style={[styles.card, done && styles.cardDone]}
      >
        {/* رقم الذكر */}
        <View style={[styles.numBadge, done && styles.numBadgeDone]}>
          {done ? (
            <Ionicons name="checkmark" size={14} color={COLORS.onBrand} />
          ) : (
            <Text style={styles.numText}>{toArabicNumerals(index + 1)}</Text>
          )}
        </View>

        <View style={styles.cardBody}>
          {/* نص الذكر كاملاً بلا اختصار */}
          <ReadingText style={[styles.dhikrText, done && styles.dhikrTextDone]}>{item.text}</ReadingText>
          {item.note ? <Text style={styles.noteText}>{item.note}</Text> : null}

          {showBenefit ? (
            <View style={styles.detailsBox}>
              {item.benefit ? (
                <>
                  <Text style={styles.detailTitle}>فضل الذكر</Text>
                  <Text style={styles.detailText}>{item.benefit}</Text>
                </>
              ) : null}
              <Text style={[styles.detailTitle, item.benefit ? styles.detailTitleGap : null]}>التخريج</Text>
              <Text style={styles.takhrijText}>{item.takhrij}</Text>
            </View>
          ) : null}

          {/* العدّاد يميناً تحت الإبهام، والمصدر يساراً */}
          <View style={styles.cardFooter}>
            <View style={[styles.countBtn, done && styles.countBtnDone]}>
              {done ? (
                <View style={styles.countBtnInner}>
                  <Ionicons name="checkmark-circle" size={14} color={COLORS.onBrand} />
                  <Text style={styles.countBtnTextDone}>مكتمل</Text>
                </View>
              ) : (
                <Text style={styles.countBtnText}>
                  {item.count === 1 ? "اضغط بعد القراءة" : `${toArabicNumerals(current)} من ${toArabicNumerals(item.count)}`}
                </Text>
              )}
            </View>
            <Text style={styles.sourceMini} numberOfLines={2}>{item.source}</Text>
          </View>
        </View>

        {/* زر فضل الذكر (أعلى اليسار) */}
        <Pressable
          onPress={toggleBenefit}
          accessibilityRole="button"
          accessibilityState={{ expanded: showBenefit }}
          accessibilityLabel={showBenefit ? "إخفاء الفضل والتخريج" : "الفضل والتخريج"}
          hitSlop={8}
          style={[styles.bulbBtn, showBenefit && styles.bulbBtnOn]}
        >
          <Ionicons name={showBenefit ? "bulb" : "bulb-outline"} size={16} color={COLORS.goldInk} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
});

export default function AdhkarScreen() {
  const hour = new Date().getHours();
  // الصباح من الفجر (الساعة ٤ فجراً حتى ٤ عصراً)، والمساء من بعد العصر
  const defaultTab: TabType = hour >= 4 && hour < 16 ? "morning" : "evening";
  const [activeTab, setActiveTab] = useState<TabType>(defaultTab);
  const [counts, setCounts] = useState<Record<string, number>>({});

  const adhkar = DATA_MAP[activeTab];
  const activeTabConfig = TABS.find((t) => t.key === activeTab)!;

  const getKey = (id: number) => `${activeTab}_${id}`;

  const handleCount = (id: number, maxCount: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const key = getKey(id);
    const current = counts[key] ?? 0;
    if (current < maxCount) {
      setCounts((prev) => ({ ...prev, [key]: current + 1 }));
    }
  };

  const getCount = (id: number) => counts[getKey(id)] ?? 0;
  const isCompleted = (id: number, max: number) => getCount(id) >= max;
  const completedCount = adhkar.filter((a) => isCompleted(a.id, a.count)).length;

  const handleTabSwitch = (tab: TabType) => {
    Haptics.selectionAsync().catch(() => {});
    setActiveTab(tab);
  };

  const handleResetCurrentTab = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    setCounts((prev) => {
      const updated = { ...prev };
      adhkar.forEach((item) => {
        delete updated[getKey(item.id)];
      });
      return updated;
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* ══ الهيدر ══ */}
      <View style={styles.header}>
        <OpacityPressable accessibilityRole="button" onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-forward" size={22} color={COLORS.brandMid} />
        </OpacityPressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>الأذكار اليومية</Text>
          <Text style={styles.headerSub}>
            {toArabicNumerals(completedCount)} من {toArabicNumerals(adhkar.length)} مكتمل
          </Text>
        </View>

        <OpacityPressable accessibilityRole="button"
          onPress={handleResetCurrentTab}
          style={styles.resetBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="refresh" size={18} color={COLORS.textMid} />
        </OpacityPressable>
      </View>

      {/* ══ التبويبان: أذكار الصباح والمساء فقط ══ */}
      <View style={styles.tabsContainer}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <OpacityPressable accessibilityRole="button"
              key={tab.key}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => handleTabSwitch(tab.key)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={tab.icon}
                size={16}
                color={isActive ? COLORS.onBrand : tab.color}
              />
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </OpacityPressable>
          );
        })}
      </View>

      {/* ══ شريط التقدم الفاخر ══ */}
      <View style={styles.progressCard}>
        <View style={styles.progressRow}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(completedCount / adhkar.length) * 100}%`,
                  backgroundColor: activeTabConfig.color,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {toArabicNumerals(Math.round((completedCount / adhkar.length) * 100))}٪
          </Text>
        </View>
        <Text style={styles.timingHintText}>{activeTabConfig.subLabel}</Text>
      </View>

      {/* ══ قائمة الأذكار الكاملة ══ */}
      <FlatList
        data={adhkar}
        keyExtractor={(item) => `${activeTab}_${item.id}`}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <AdhkarItem
            item={item}
            index={index}
            current={getCount(item.id)}
            onCount={handleCount}
          />
        )}
      />
    </SafeAreaView>
  );
}

/* ══════════════════════════════════════════════
   الأنماط
══════════════════════════════════════════════ */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },

  /* الهيدر */
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: {
    color: COLORS.brandDeep,
    fontSize: 20,
    fontFamily: FONTS.extraBold,
    textAlign: "center",
  },
  headerSub: {
    color: COLORS.textMid,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    marginTop: 2,
  },

  /* التبويبان */
  tabsContainer: {
    flexDirection: "row-reverse",
    backgroundColor: COLORS.borderSoft,
    borderRadius: 16,
    marginHorizontal: 16,
    padding: 4,
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  tabActive: {
    backgroundColor: COLORS.heroFill,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    color: COLORS.textMid,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  tabTextActive: {
    color: COLORS.onBrand,
  },

  /* شريط التقدم الفاخر */
  progressCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  progressRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  progressBar: {
    flex: 1,
    flexDirection: "row-reverse", // يمتلئ من اليمين إلى اليسار
    height: 6,
    backgroundColor: COLORS.beige,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    color: COLORS.brandDeep,
    fontSize: 12,
    fontFamily: FONTS.bold,
    minWidth: 32,
    textAlign: "left",
  },
  timingHintText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontFamily: FONTS.regular,
    textAlign: "right",
    marginTop: 4,
  },

  /* قائمة الأذكار */
  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 12,
  },
  card: {
    flexDirection: "row-reverse",
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  cardDone: {
    backgroundColor: COLORS.surfaceWarm,
    borderColor: COLORS.gold,
  },
  numBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  numBadgeDone: {
    backgroundColor: COLORS.gold,
  },
  numText: {
    color: COLORS.textMid,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  cardBody: {
    flex: 1,
  },
  dhikrText: {
    color: COLORS.brandDeep,
    fontSize: 15,
    fontFamily: FONTS.regular,
    lineHeight: 28,
    // ضبط السطر من الطرفين حتى لا يبقى فراغ في يسار الأسطر
    textAlign: "justify",
    writingDirection: "rtl",
  },
  dhikrTextDone: {
    color: COLORS.textMid,
  },

  /* زر فضل الذكر وصندوقه */
  bulbBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.goldTint,
    alignItems: "center",
    justifyContent: "center",
  },
  bulbBtnOn: { backgroundColor: COLORS.goldTintStrong },
  detailsBox: { marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: COLORS.goldTint, gap: 4 },
  detailTitle: { color: COLORS.goldDeep, fontSize: 12.5, fontFamily: FONTS.bold, textAlign: "right" },
  detailTitleGap: { marginTop: 8 },
  takhrijText: { color: COLORS.textMuted, fontSize: 11.5, fontFamily: FONTS.regular, lineHeight: 18, textAlign: "right" },
  noteText: { marginTop: 6, color: COLORS.textMuted, fontSize: 12.5, fontFamily: FONTS.regular, lineHeight: 20, textAlign: "right" },
  detailText: {
    flex: 1,
    color: COLORS.brandSoft,
    fontSize: 12.5,
    fontFamily: FONTS.regular,
    lineHeight: 19,
    textAlign: "right",
  },

  /* الفوتر وزر العد */
  cardFooter: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 12,
  },
  sourceMini: {
    flex: 1,
    textAlign: "left",
    color: COLORS.textMuted,
    fontSize: 11,
    fontFamily: FONTS.regular,
  },
  countBtn: {
    backgroundColor: COLORS.cream,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 18,
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 22,
  },
  countBtnDone: {
    backgroundColor: COLORS.successFill,
    borderColor: COLORS.success,
  },
  countBtnInner: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
  },
  countBtnText: {
    color: COLORS.goldDeep,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  countBtnTextDone: {
    color: COLORS.onBrand,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
});
